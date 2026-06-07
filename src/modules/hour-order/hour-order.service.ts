import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as dayjs from 'dayjs';
import { HourOrder } from './entities/hour-order.entity';
import { Student } from '../student/entities/student.entity';
import { HourPackage } from '../hour-package/entities/hour-package.entity';
import {
  CreateHourOrderDto,
  UpdateHourOrderDto,
  QueryHourOrderDto,
  PayOrderDto,
} from './dto/hour-order.dto';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { OrderStatus } from '../../common/enums/order-status.enum';
import { PaymentStatus } from '../../common/enums/payment-status.enum';
import { HourTransactionType } from '../../common/enums/hour-transaction-type.enum';
import { HourTransactionService } from '../hour-transaction/hour-transaction.service';
import { ArrearsEventService } from '../arrears-event/arrears-event.service';

@Injectable()
export class HourOrderService {
  constructor(
    @InjectRepository(HourOrder)
    private hourOrderRepository: Repository<HourOrder>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    @InjectRepository(HourPackage)
    private hourPackageRepository: Repository<HourPackage>,
    private dataSource: DataSource,
    private hourTransactionService: HourTransactionService,
    private arrearsEventService: ArrearsEventService,
  ) {}

  private generateOrderNo(): string {
    const timestamp = Date.now().toString();
    const random = Math.floor(100000 + Math.random() * 900000).toString();
    return `HO${timestamp}${random}`;
  }

  async createOrder(
    createDto: CreateHourOrderDto,
    operatorId?: string,
  ): Promise<HourOrder> {
    const student = await this.studentRepository.findOne({
      where: { id: createDto.studentId },
    });

    if (!student) {
      throw new NotFoundException('学员不存在');
    }

    let packageName: string | undefined;
    let hours = createDto.hours;
    let bonusHours = createDto.bonusHours || 0;

    if (createDto.packageId) {
      const hourPackage = await this.hourPackageRepository.findOne({
        where: { id: createDto.packageId },
      });

      if (!hourPackage) {
        throw new NotFoundException('课时包不存在');
      }

      packageName = hourPackage.name;
      hours = Number(hourPackage.hours);
      bonusHours = Number(hourPackage.bonusHours);
    }

    const totalHours = Number(hours) + Number(bonusHours);
    const orderNo = this.generateOrderNo();

    const order = this.hourOrderRepository.create({
      ...createDto,
      orderNo,
      hours,
      bonusHours,
      totalHours,
      packageName,
      operatorId,
      status: OrderStatus.PENDING,
      paymentStatus: PaymentStatus.UNPAID,
    });

    return this.hourOrderRepository.save(order);
  }

  async payOrder(
    id: string,
    payDto: PayOrderDto,
    operatorId?: string,
  ): Promise<HourOrder> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(HourOrder, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!order) {
        throw new NotFoundException('订单不存在');
      }

      if (order.status === OrderStatus.PAID) {
        throw new BadRequestException('订单已支付，请勿重复操作');
      }

      if (order.status === OrderStatus.CANCELLED) {
        throw new BadRequestException('订单已取消，无法支付');
      }

      if (order.status === OrderStatus.REFUNDED) {
        throw new BadRequestException('订单已退款，无法支付');
      }

      if (order.status !== OrderStatus.PENDING) {
        throw new BadRequestException('订单状态不正确，无法支付');
      }

      const paidAt = payDto.paidAt ? new Date(payDto.paidAt) : new Date();

      await queryRunner.manager.update(
        HourOrder,
        { id },
        {
          status: OrderStatus.PAID,
          paymentStatus: PaymentStatus.PAID,
          paidAt,
          paymentMethod: payDto.paymentMethod,
          transactionId: payDto.transactionId,
          operatorId,
        },
      );

      const student = await queryRunner.manager.findOne(Student, {
        where: { id: order.studentId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!student) {
        throw new NotFoundException('学员不存在');
      }

      const newTotalHours = Number(student.totalHours) + Number(order.totalHours);
      const newRemainingHours = Number(student.remainingHours) + Number(order.totalHours);

      await queryRunner.manager.update(
        Student,
        { id: order.studentId },
        {
          totalHours: newTotalHours,
          remainingHours: newRemainingHours,
        },
      );

      const transaction = await this.hourTransactionService.create(
        {
          studentId: order.studentId,
          type: HourTransactionType.RECHARGE,
          hours: Number(order.totalHours),
          reason: `订单${order.orderNo}充值`,
          operatorId,
        },
        queryRunner,
      );

      await queryRunner.manager.update(
        HourOrder,
        { id },
        { hourTransactionId: transaction.id },
      );

      await this.arrearsEventService.resolveStudentArrears(
        order.studentId,
        order.id,
        operatorId,
        `订单${order.orderNo}支付成功，自动解决欠费`,
      );

      await queryRunner.commitTransaction();

      return this.findOne(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async cancelOrder(id: string, operatorId?: string): Promise<HourOrder> {
    const order = await this.hourOrderRepository.findOne({ where: { id } });

    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('只有待支付的订单可以取消');
    }

    await this.hourOrderRepository.update(
      { id },
      {
        status: OrderStatus.CANCELLED,
        operatorId,
      },
    );

    return this.findOne(id);
  }

  async refundOrder(id: string, operatorId?: string): Promise<HourOrder> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(HourOrder, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!order) {
        throw new NotFoundException('订单不存在');
      }

      if (order.status !== OrderStatus.PAID) {
        throw new BadRequestException('只有已支付的订单可以退款');
      }

      const student = await queryRunner.manager.findOne(Student, {
        where: { id: order.studentId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!student) {
        throw new NotFoundException('学员不存在');
      }

      if (Number(student.remainingHours) < Number(order.totalHours)) {
        throw new BadRequestException('学员剩余课时不足，无法退款');
      }

      const newTotalHours = Number(student.totalHours) - Number(order.totalHours);
      const newRemainingHours = Number(student.remainingHours) - Number(order.totalHours);

      await queryRunner.manager.update(
        Student,
        { id: order.studentId },
        {
          totalHours: newTotalHours,
          remainingHours: newRemainingHours,
        },
      );

      await this.hourTransactionService.create(
        {
          studentId: order.studentId,
          type: HourTransactionType.MANUAL_ADJUST,
          hours: -Number(order.totalHours),
          reason: `订单${order.orderNo}退款`,
          operatorId,
        },
        queryRunner,
      );

      await queryRunner.manager.update(
        HourOrder,
        { id },
        {
          status: OrderStatus.REFUNDED,
          paymentStatus: PaymentStatus.REFUNDED,
          operatorId,
        },
      );

      await queryRunner.commitTransaction();

      return this.findOne(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(
    query: QueryHourOrderDto,
  ): Promise<PaginatedResponseDto<HourOrder>> {
    const { page, pageSize, studentId, status, paymentStatus, startDate, endDate } = query;

    const queryBuilder = this.hourOrderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.student', 'student')
      .leftJoinAndSelect('order.hourPackage', 'hourPackage')
      .leftJoinAndSelect('order.operator', 'operator');

    if (studentId) {
      queryBuilder.andWhere('order.studentId = :studentId', { studentId });
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (paymentStatus) {
      queryBuilder.andWhere('order.paymentStatus = :paymentStatus', { paymentStatus });
    }

    if (startDate) {
      const start = dayjs(startDate).startOf('day').toDate();
      queryBuilder.andWhere('order.createdAt >= :start', { start });
    }

    if (endDate) {
      const end = dayjs(endDate).endOf('day').toDate();
      queryBuilder.andWhere('order.createdAt <= :end', { end });
    }

    queryBuilder.orderBy('order.createdAt', 'DESC');

    const [data, total] = await queryBuilder
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(id: string): Promise<HourOrder> {
    const order = await this.hourOrderRepository.findOne({
      where: { id },
      relations: ['student', 'hourPackage', 'operator'],
    });

    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    return order;
  }

  async update(
    id: string,
    updateDto: UpdateHourOrderDto,
    operatorId?: string,
  ): Promise<HourOrder> {
    const order = await this.hourOrderRepository.findOne({ where: { id } });

    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('只有待支付的订单可以修改');
    }

    let { totalHours } = order;
    if (updateDto.hours !== undefined || updateDto.bonusHours !== undefined) {
      const hours = updateDto.hours !== undefined ? Number(updateDto.hours) : Number(order.hours);
      const bonusHours = updateDto.bonusHours !== undefined ? Number(updateDto.bonusHours) : Number(order.bonusHours);
      totalHours = hours + bonusHours;
    }

    await this.hourOrderRepository.update(
      { id },
      {
        ...updateDto,
        totalHours,
        operatorId,
      },
    );

    return this.findOne(id);
  }
}

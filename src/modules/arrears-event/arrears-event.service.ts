import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { ArrearsEvent } from './entities/arrears-event.entity';
import { ArrearsEventStatus } from '../../common/enums/arrears-event-status.enum';
import { ArrearsEventType } from '../../common/enums/arrears-event-type.enum';
import {
  CreateArrearsEventDto,
  UpdateArrearsEventDto,
  QueryArrearsEventDto,
  ArrearsStatsDto,
} from './dto/arrears-event.dto';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { StudentService } from '../student/student.service';
import { NotificationService } from '../notification/notification.service';
import { NotificationType } from '../../common/enums/notification-type.enum';

@Injectable()
export class ArrearsEventService {
  constructor(
    @InjectRepository(ArrearsEvent)
    private arrearsEventRepository: Repository<ArrearsEvent>,
    @Inject(forwardRef(() => StudentService))
    private studentService: StudentService,
    @Inject(forwardRef(() => NotificationService))
    private notificationService: NotificationService,
  ) {}

  async createEvent(createDto: CreateArrearsEventDto): Promise<ArrearsEvent> {
    const student = await this.studentService.findOne(createDto.studentId);
    if (!student) {
      throw new NotFoundException('学员不存在');
    }

    const event = this.arrearsEventRepository.create({
      ...createDto,
      status: ArrearsEventStatus.PENDING,
    });

    const savedEvent = await this.arrearsEventRepository.save(event);

    if (createDto.type === ArrearsEventType.LOW_BALANCE) {
      try {
        await this.notificationService.createNotification({
          studentId: createDto.studentId,
          type: NotificationType.PAYMENT_REMINDER,
          title: '余额不足提醒',
          content: `您的剩余课时不足${createDto.requiredHours || 0}课时，当前余额${createDto.currentBalance || 0}课时，请及时充值。`,
          channel: 'system',
        });
      } catch (e) {
        // 通知发送失败不影响事件创建
      }
    }

    return savedEvent;
  }

  async findAll(query: QueryArrearsEventDto): Promise<PaginatedResponseDto<ArrearsEvent>> {
    const { page, pageSize, studentId, status, type, startDate, endDate } = query;

    const queryBuilder = this.arrearsEventRepository
      .createQueryBuilder('event')
      .leftJoinAndSelect('event.student', 'student')
      .leftJoinAndSelect('event.handledBy', 'handledBy')
      .select([
        'event.id',
        'event.studentId',
        'event.type',
        'event.status',
        'event.arrearsAmount',
        'event.requiredHours',
        'event.currentBalance',
        'event.deficitHours',
        'event.notificationId',
        'event.bookingId',
        'event.scheduleId',
        'event.handledById',
        'event.handledAt',
        'event.handleRemark',
        'event.relatedOrderId',
        'event.description',
        'event.createdAt',
        'event.updatedAt',
        'student.id',
        'student.name',
        'student.phone',
        'handledBy.id',
        'handledBy.name',
      ]);

    if (studentId) {
      queryBuilder.andWhere('event.studentId = :studentId', { studentId });
    }

    if (status) {
      queryBuilder.andWhere('event.status = :status', { status });
    }

    if (type) {
      queryBuilder.andWhere('event.type = :type', { type });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('event.createdAt BETWEEN :startDate AND :endDate', {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      });
    } else if (startDate) {
      queryBuilder.andWhere('event.createdAt >= :startDate', { startDate: new Date(startDate) });
    } else if (endDate) {
      queryBuilder.andWhere('event.createdAt <= :endDate', { endDate: new Date(endDate) });
    }

    queryBuilder.orderBy('event.createdAt', 'DESC');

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

  async findOne(id: string): Promise<ArrearsEvent> {
    const event = await this.arrearsEventRepository.findOne({
      where: { id },
      relations: ['student', 'handledBy'],
    });

    if (!event) {
      throw new NotFoundException('欠费事件不存在');
    }

    return event;
  }

  async updateStatus(id: string, updateDto: UpdateArrearsEventDto): Promise<ArrearsEvent> {
    const event = await this.arrearsEventRepository.findOne({ where: { id } });

    if (!event) {
      throw new NotFoundException('欠费事件不存在');
    }

    const validTransitions = {
      [ArrearsEventStatus.PENDING]: [ArrearsEventStatus.CONTACTED, ArrearsEventStatus.RESOLVED],
      [ArrearsEventStatus.CONTACTED]: [ArrearsEventStatus.RESOLVED],
      [ArrearsEventStatus.RESOLVED]: [],
    };

    if (updateDto.status && !validTransitions[event.status].includes(updateDto.status)) {
      throw new BadRequestException(
        `无法从${event.status}状态转换为${updateDto.status}状态`,
      );
    }

    const updateData: any = {
      ...updateDto,
    };

    if (updateDto.status === ArrearsEventStatus.CONTACTED || updateDto.status === ArrearsEventStatus.RESOLVED) {
      updateData.handledAt = new Date();
    }

    await this.arrearsEventRepository.update(id, updateData);
    return this.findOne(id);
  }

  async resolveStudentArrears(
    studentId: string,
    relatedOrderId: string,
    handledById?: string,
    remark?: string,
  ): Promise<void> {
    await this.arrearsEventRepository.update(
      {
        studentId,
        status: ArrearsEventStatus.PENDING,
      },
      {
        status: ArrearsEventStatus.RESOLVED,
        relatedOrderId,
        handledById,
        handledAt: new Date(),
        handleRemark: remark || '充值后自动解决欠费问题',
      },
    );
  }

  async getStats(): Promise<ArrearsStatsDto> {
    const totalCount = await this.arrearsEventRepository.count();
    const pendingCount = await this.arrearsEventRepository.count({
      where: { status: ArrearsEventStatus.PENDING },
    });
    const contactedCount = await this.arrearsEventRepository.count({
      where: { status: ArrearsEventStatus.CONTACTED },
    });
    const resolvedCount = await this.arrearsEventRepository.count({
      where: { status: ArrearsEventStatus.RESOLVED },
    });

    const result = await this.arrearsEventRepository
      .createQueryBuilder('event')
      .select('SUM(event.arrearsAmount)', 'total')
      .where('event.status = :status', { status: ArrearsEventStatus.PENDING })
      .getRawOne();

    const totalArrearsAmount = Number(result?.total || 0);

    return {
      totalCount,
      pendingCount,
      contactedCount,
      resolvedCount,
      totalArrearsAmount,
    };
  }

  async checkLowBalance(studentId: string, requiredHours: number, threshold: number = 5): Promise<ArrearsEvent | null> {
    const student = await this.studentService.findOne(studentId);
    if (!student) {
      throw new NotFoundException('学员不存在');
    }

    const currentBalance = Number(student.remainingHours);

    if (currentBalance < threshold || currentBalance < requiredHours) {
      const existingPending = await this.arrearsEventRepository.findOne({
        where: {
          studentId,
          type: ArrearsEventType.LOW_BALANCE,
          status: ArrearsEventStatus.PENDING,
        },
      });

      if (!existingPending) {
        return this.createEvent({
          studentId,
          type: ArrearsEventType.LOW_BALANCE,
          requiredHours,
          currentBalance,
          deficitHours: Math.max(0, requiredHours - currentBalance),
          description: `学员余额不足，当前${currentBalance}课时，需要${requiredHours}课时`,
        });
      }
    }

    return null;
  }

  async checkAndCreateEvent(
    studentId: string,
    type: ArrearsEventType,
    data: {
      arrearsAmount?: number;
      requiredHours?: number;
      currentBalance?: number;
      deficitHours?: number;
      notificationId?: string;
      bookingId?: string;
      scheduleId?: string;
      description?: string;
    },
  ): Promise<ArrearsEvent | null> {
    const student = await this.studentService.findOne(studentId);
    if (!student) {
      throw new NotFoundException('学员不存在');
    }

    const existingPending = await this.arrearsEventRepository.findOne({
      where: {
        studentId,
        type,
        status: ArrearsEventStatus.PENDING,
        bookingId: data.bookingId || undefined,
        scheduleId: data.scheduleId || undefined,
      },
    });

    if (existingPending) {
      return null;
    }

    return this.createEvent({
      studentId,
      type,
      ...data,
    });
  }

  async findByStudentId(studentId: string): Promise<ArrearsEvent[]> {
    return this.arrearsEventRepository.find({
      where: { studentId },
      order: { createdAt: 'DESC' },
    });
  }
}

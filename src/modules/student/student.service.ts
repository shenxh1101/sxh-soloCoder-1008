import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import { Student } from './entities/student.entity';
import { CreateStudentDto, UpdateStudentDto, QueryStudentDto, RechargeHoursDto, PurchasePackageDto } from './dto/student.dto';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { HourTransactionService } from '../hour-transaction/hour-transaction.service';
import { HourTransactionType } from '../../common/enums/hour-transaction-type.enum';
import { HourOrderService } from '../hour-order/hour-order.service';
import { HourOrder } from '../hour-order/entities/hour-order.entity';
import { HourPackage } from '../hour-package/entities/hour-package.entity';

@Injectable()
export class StudentService {
  constructor(
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    @InjectRepository(HourPackage)
    private hourPackageRepository: Repository<HourPackage>,
    private hourTransactionService: HourTransactionService,
    @Inject(forwardRef(() => HourOrderService))
    private hourOrderService: HourOrderService,
  ) {}

  async create(createStudentDto: CreateStudentDto): Promise<Student> {
    const existingStudent = await this.studentRepository.findOne({
      where: { phone: createStudentDto.phone },
    });

    if (existingStudent) {
      throw new BadRequestException('该手机号已被注册');
    }

    const tags = createStudentDto.tags ? createStudentDto.tags.join(',') : null;
    const totalHours = createStudentDto.totalHours || 0;

    const student = this.studentRepository.create({
      ...createStudentDto,
      tags,
      totalHours,
      remainingHours: totalHours,
    });

    return this.studentRepository.save(student);
  }

  async findAll(query: QueryStudentDto): Promise<PaginatedResponseDto<Student>> {
    const { page, pageSize, name, phone, tag, source, campus, isActive } = query;
    
    const queryBuilder = this.studentRepository.createQueryBuilder('student');

    if (name) {
      queryBuilder.andWhere('student.name LIKE :name', { name: `%${name}%` });
    }

    if (phone) {
      queryBuilder.andWhere('student.phone LIKE :phone', { phone: `%${phone}%` });
    }

    if (tag) {
      queryBuilder.andWhere('student.tags LIKE :tag', { tag: `%${tag}%` });
    }

    if (source) {
      queryBuilder.andWhere('student.source = :source', { source });
    }

    if (campus) {
      queryBuilder.andWhere('student.campus = :campus', { campus });
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('student.isActive = :isActive', { isActive });
    } else {
      queryBuilder.andWhere('student.isActive = :isActive', { isActive: true });
    }

    queryBuilder.orderBy('student.createdAt', 'DESC');

    const [data, total] = await queryBuilder
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    const result = data.map(student => ({
      ...student,
      tags: student.tags ? student.tags.split(',').filter(Boolean) : [],
    }));

    return {
      data: result as any,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(id: string): Promise<Student> {
    const student = await this.studentRepository.findOne({ where: { id } });
    
    if (!student) {
      throw new NotFoundException('学员不存在');
    }

    return {
      ...student,
      tags: student.tags ? student.tags.split(',').filter(Boolean) : [],
    } as any;
  }

  async update(id: string, updateStudentDto: UpdateStudentDto): Promise<Student> {
    const student = await this.studentRepository.findOne({ where: { id } });
    
    if (!student) {
      throw new NotFoundException('学员不存在');
    }

    if (updateStudentDto.phone && updateStudentDto.phone !== student.phone) {
      const existingStudent = await this.studentRepository.findOne({
        where: { phone: updateStudentDto.phone },
      });
      
      if (existingStudent) {
        throw new BadRequestException('该手机号已被使用');
      }
    }

    let tags = student.tags;
    if (updateStudentDto.tags !== undefined) {
      tags = updateStudentDto.tags ? updateStudentDto.tags.join(',') : null;
    }

    let remainingHours = student.remainingHours;
    if (updateStudentDto.totalHours !== undefined && updateStudentDto.totalHours !== student.totalHours) {
      const diff = updateStudentDto.totalHours - student.totalHours;
      remainingHours = student.remainingHours + diff;
    }

    await this.studentRepository.update(id, {
      ...updateStudentDto,
      tags,
      remainingHours,
    });

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const student = await this.studentRepository.findOne({ where: { id } });
    
    if (!student) {
      throw new NotFoundException('学员不存在');
    }

    await this.studentRepository.update(id, { isActive: false });
  }

  async activate(id: string): Promise<Student> {
    const student = await this.studentRepository.findOne({ where: { id } });
    
    if (!student) {
      throw new NotFoundException('学员不存在');
    }

    await this.studentRepository.update(id, { isActive: true });
    return this.findOne(id);
  }

  async rechargeHours(id: string, rechargeDto: RechargeHoursDto): Promise<Student> {
    const student = await this.studentRepository.findOne({ where: { id } });
    
    if (!student) {
      throw new NotFoundException('学员不存在');
    }

    const newTotalHours = Number(student.totalHours) + rechargeDto.hours;
    const newRemainingHours = Number(student.remainingHours) + rechargeDto.hours;

    await this.studentRepository.update(id, {
      totalHours: newTotalHours,
      remainingHours: newRemainingHours,
    });

    await this.hourTransactionService.create({
      studentId: id,
      type: HourTransactionType.RECHARGE,
      hours: rechargeDto.hours,
      reason: rechargeDto.remark || '课时充值',
    });

    return this.findOne(id);
  }

  async purchasePackage(
    id: string,
    purchaseDto: PurchasePackageDto,
    operatorId?: string,
  ): Promise<HourOrder> {
    const student = await this.studentRepository.findOne({ where: { id } });

    if (!student) {
      throw new NotFoundException('学员不存在');
    }

    const hourPackage = await this.hourPackageRepository.findOne({
      where: { id: purchaseDto.packageId, isActive: true },
    });

    if (!hourPackage) {
      throw new NotFoundException('课时包不存在或未启用');
    }

    const amount = purchaseDto.amount ?? Number(hourPackage.price);
    const discountAmount = purchaseDto.discountAmount ?? 0;
    const paidAmount = amount - discountAmount;

    const order = await this.hourOrderService.createOrder(
      {
        studentId: id,
        packageId: purchaseDto.packageId,
        hours: Number(hourPackage.hours),
        bonusHours: Number(hourPackage.bonusHours),
        amount,
        discountAmount,
        paidAmount,
        remark: purchaseDto.remark,
      },
      operatorId,
    );

    return this.hourOrderService.payOrder(
      order.id,
      {
        paymentMethod: purchaseDto.paymentMethod || 'cash',
        transactionId: purchaseDto.transactionId,
      },
      operatorId,
    );
  }

  async consumeHours(id: string, hours: number): Promise<Student> {
    const student = await this.studentRepository.findOne({ where: { id } });
    
    if (!student) {
      throw new NotFoundException('学员不存在');
    }

    if (Number(student.remainingHours) < hours) {
      throw new BadRequestException('剩余课时不足');
    }

    await this.studentRepository.update(id, {
      consumedHours: Number(student.consumedHours) + hours,
      remainingHours: Number(student.remainingHours) - hours,
    });

    return this.findOne(id);
  }

  async getStudentsWithArrears(campus?: string): Promise<Student[]> {
    const queryBuilder = this.studentRepository.createQueryBuilder('student')
      .where('student.arrearsAmount > 0')
      .andWhere('student.isActive = :isActive', { isActive: true });

    if (campus) {
      queryBuilder.andWhere('student.campus = :campus', { campus });
    }

    return queryBuilder.getMany();
  }

  async getStudentTags(): Promise<string[]> {
    const students = await this.studentRepository
      .createQueryBuilder('student')
      .select('student.tags')
      .where('student.tags IS NOT NULL')
      .andWhere('student.tags != :empty', { empty: '' })
      .getMany();

    const tagSet = new Set<string>();
    students.forEach(student => {
      if (student.tags) {
        student.tags.split(',').filter(Boolean).forEach(tag => tagSet.add(tag.trim()));
      }
    });

    return Array.from(tagSet).sort();
  }
}

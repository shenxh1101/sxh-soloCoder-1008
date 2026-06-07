import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import * as dayjs from 'dayjs';
import { HourTransaction } from './entities/hour-transaction.entity';
import { Student } from '../student/entities/student.entity';
import {
  QueryHourTransactionDto,
  CreateHourTransactionDto,
  HourTransactionStatsDto,
} from './dto/hour-transaction.dto';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { HourTransactionType } from '../../common/enums/hour-transaction-type.enum';

@Injectable()
export class HourTransactionService {
  constructor(
    @InjectRepository(HourTransaction)
    private transactionRepository: Repository<HourTransaction>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
  ) {}

  async create(
    createDto: CreateHourTransactionDto,
    queryRunner?: any,
  ): Promise<HourTransaction> {
    const manager = queryRunner ? queryRunner.manager : this.studentRepository;
    const student = await manager.findOne(Student, {
      where: { id: createDto.studentId },
    });

    if (!student) {
      throw new Error('学员不存在');
    }

    const balanceBefore = Number(student.remainingHours);
    const balanceAfter = Number((balanceBefore + Number(createDto.hours)).toFixed(1));

    const transaction = this.transactionRepository.create({
      ...createDto,
      classTime: createDto.classTime ? new Date(createDto.classTime) : undefined,
      balanceBefore,
      balanceAfter,
    });

    if (queryRunner) {
      return queryRunner.manager.save(HourTransaction, transaction);
    }
    return this.transactionRepository.save(transaction);
  }

  async findAll(
    query: QueryHourTransactionDto,
  ): Promise<PaginatedResponseDto<HourTransaction>> {
    const { page, pageSize, studentId, type, startDate, endDate } = query;

    const queryBuilder = this.transactionRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.student', 'student')
      .leftJoinAndSelect('transaction.booking', 'booking')
      .leftJoinAndSelect('transaction.operator', 'operator');

    if (studentId) {
      queryBuilder.andWhere('transaction.studentId = :studentId', { studentId });
    }

    if (type) {
      queryBuilder.andWhere('transaction.type = :type', { type });
    }

    if (startDate) {
      const start = dayjs(startDate).startOf('day').toDate();
      queryBuilder.andWhere('transaction.createdAt >= :start', { start });
    }

    if (endDate) {
      const end = dayjs(endDate).endOf('day').toDate();
      queryBuilder.andWhere('transaction.createdAt <= :end', { end });
    }

    queryBuilder.orderBy('transaction.createdAt', 'ASC');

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

  async getStats(query: QueryHourTransactionDto): Promise<HourTransactionStatsDto> {
    const { studentId, startDate, endDate } = query;

    const where: any = {};

    if (studentId) {
      where.studentId = studentId;
    }

    if (startDate && endDate) {
      const start = dayjs(startDate).startOf('day').toDate();
      const end = dayjs(endDate).endOf('day').toDate();
      where.createdAt = Between(start, end);
    }

    const transactions = await this.transactionRepository.find({ where });

    let totalRecharged = 0;
    let totalConsumed = 0;
    let totalRefunded = 0;

    for (const t of transactions) {
      const hours = Number(t.hours);
      if (t.type === HourTransactionType.RECHARGE || t.type === HourTransactionType.MANUAL_ADJUST) {
        if (hours > 0) {
          totalRecharged += hours;
        } else {
          totalConsumed += Math.abs(hours);
        }
      } else if (t.type === HourTransactionType.BOOKING_CONSUME || t.type === HourTransactionType.RESCHEDULE_DEDUCT) {
        totalConsumed += Math.abs(hours);
      } else {
        totalRefunded += hours;
      }
    }

    return {
      totalRecharged: Number(totalRecharged.toFixed(1)),
      totalConsumed: Number(totalConsumed.toFixed(1)),
      totalRefunded: Number(totalRefunded.toFixed(1)),
      netConsumed: Number((totalConsumed - totalRefunded).toFixed(1)),
      transactionCount: transactions.length,
    };
  }

  async findOne(id: string): Promise<HourTransaction> {
    return this.transactionRepository.findOne({
      where: { id },
      relations: ['student', 'booking', 'operator'],
    });
  }

  async getStudentTransactions(
    studentId: string,
    query: QueryHourTransactionDto,
  ): Promise<PaginatedResponseDto<HourTransaction>> {
    return this.findAll({ ...query, studentId });
  }

  async recalculateBalances(studentId: string): Promise<HourTransaction[]> {
    const transactions = await this.transactionRepository.find({
      where: { studentId },
      order: { createdAt: 'ASC' },
    });

    if (transactions.length === 0) {
      return [];
    }

    let currentBalance = 0;

    for (const transaction of transactions) {
      const hours = Number(transaction.hours);
      transaction.balanceBefore = Number(currentBalance.toFixed(1));
      currentBalance = currentBalance + hours;
      transaction.balanceAfter = Number(currentBalance.toFixed(1));
    }

    await this.transactionRepository.save(transactions);

    await this.studentRepository.update(studentId, {
      remainingHours: Number(currentBalance.toFixed(1)),
    });

    return transactions;
  }
}

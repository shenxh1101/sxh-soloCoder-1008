import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import * as dayjs from 'dayjs';
import { ScheduleClass } from './entities/schedule.entity';
import { Booking } from './entities/booking.entity';
import { Course } from '../course/entities/course.entity';
import { Student } from '../student/entities/student.entity';
import {
  CreateScheduleDto,
  UpdateScheduleDto,
  QueryScheduleDto,
  SlotInfoDto,
  CreateBookingDto,
  CancelBookingDto,
  LeaveBookingDto,
  RescheduleBookingDto,
  QueryBookingDto,
  CheckInDto,
  MarkAbsentDto,
  WaitlistBookingDto,
} from './dto/schedule.dto';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { BookingStatus } from '../../common/enums/booking-status.enum';
import { StudentService } from '../student/student.service';
import { NotificationService } from '../notification/notification.service';
import { NotificationType } from '../../common/enums/notification-type.enum';
import { HourTransactionService } from '../hour-transaction/hour-transaction.service';
import { HourTransactionType } from '../../common/enums/hour-transaction-type.enum';
import { ArrearsEventService } from '../arrears-event/arrears-event.service';
import { ArrearsEventType } from '../../common/enums/arrears-event-type.enum';

@Injectable()
export class ScheduleService {
  constructor(
    @InjectRepository(ScheduleClass)
    private scheduleRepository: Repository<ScheduleClass>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    private dataSource: DataSource,
    private studentService: StudentService,
    @Inject(forwardRef(() => NotificationService))
    private notificationService: NotificationService,
    private hourTransactionService: HourTransactionService,
    @Inject(forwardRef(() => ArrearsEventService))
    private arrearsEventService: ArrearsEventService,
  ) {}

  async create(createScheduleDto: CreateScheduleDto): Promise<ScheduleClass> {
    const course = await this.courseRepository.findOne({
      where: { id: createScheduleDto.courseId, isActive: true },
    });

    if (!course) {
      throw new NotFoundException('课程不存在或未启用');
    }

    const startTime = dayjs(createScheduleDto.startTime);
    const endTime = dayjs(createScheduleDto.endTime);

    if (startTime.isAfter(endTime)) {
      throw new BadRequestException('开始时间不能晚于结束时间');
    }

    const existingSchedule = await this.scheduleRepository
      .createQueryBuilder('schedule')
      .where('schedule.teacherId = :teacherId', { teacherId: createScheduleDto.teacherId })
      .andWhere('schedule.isCancelled = :isCancelled', { isCancelled: false })
      .andWhere(
        '((schedule.startTime < :endTime AND schedule.endTime > :startTime))',
        {
          startTime: createScheduleDto.startTime,
          endTime: createScheduleDto.endTime,
        },
      )
      .getOne();

    if (existingSchedule) {
      throw new BadRequestException('该老师在该时间段已有排课');
    }

    const schedule = this.scheduleRepository.create({
      ...createScheduleDto,
      capacity: createScheduleDto.capacity || course.capacity,
      campus: createScheduleDto.campus || course.campus,
      classroom: createScheduleDto.classroom || course.classroom,
    });

    return this.scheduleRepository.save(schedule);
  }

  async findAll(query: QueryScheduleDto): Promise<PaginatedResponseDto<ScheduleClass>> {
    const { page, pageSize, courseId, teacherId, campus, startDate, endDate, isCancelled, isCompleted } = query;
    
    const queryBuilder = this.scheduleRepository.createQueryBuilder('schedule')
      .leftJoinAndSelect('schedule.course', 'course')
      .leftJoinAndSelect('schedule.teacher', 'teacher')
      .select([
        'schedule.id',
        'schedule.courseId',
        'schedule.teacherId',
        'schedule.startTime',
        'schedule.endTime',
        'schedule.capacity',
        'schedule.bookedCount',
        'schedule.waitlistCount',
        'schedule.classroom',
        'schedule.campus',
        'schedule.remark',
        'schedule.isCancelled',
        'schedule.isCompleted',
        'schedule.createdAt',
        'schedule.updatedAt',
        'course.id',
        'course.name',
        'course.type',
        'course.duration',
        'teacher.id',
        'teacher.name',
      ]);

    if (courseId) {
      queryBuilder.andWhere('schedule.courseId = :courseId', { courseId });
    }

    if (teacherId) {
      queryBuilder.andWhere('schedule.teacherId = :teacherId', { teacherId });
    }

    if (campus) {
      queryBuilder.andWhere('schedule.campus = :campus', { campus });
    }

    if (startDate) {
      queryBuilder.andWhere('DATE(schedule.startTime) >= DATE(:startDate)', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('DATE(schedule.startTime) <= DATE(:endDate)', { endDate });
    }

    if (isCancelled !== undefined) {
      queryBuilder.andWhere('schedule.isCancelled = :isCancelled', { isCancelled });
    }

    if (isCompleted !== undefined) {
      queryBuilder.andWhere('schedule.isCompleted = :isCompleted', { isCompleted });
    }

    queryBuilder.orderBy('schedule.startTime', 'ASC');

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

  async findOne(id: string): Promise<ScheduleClass> {
    const schedule = await this.scheduleRepository.findOne({
      where: { id },
      relations: ['course', 'teacher'],
    });
    
    if (!schedule) {
      throw new NotFoundException('排课不存在');
    }

    return schedule;
  }

  async update(id: string, updateScheduleDto: UpdateScheduleDto): Promise<ScheduleClass> {
    const schedule = await this.scheduleRepository.findOne({ where: { id } });
    
    if (!schedule) {
      throw new NotFoundException('排课不存在');
    }

    if (schedule.isCancelled) {
      throw new BadRequestException('已取消的排课无法修改');
    }

    if (updateScheduleDto.startTime || updateScheduleDto.endTime) {
      const startTime = updateScheduleDto.startTime || schedule.startTime;
      const endTime = updateScheduleDto.endTime || schedule.endTime;

      if (dayjs(startTime).isAfter(dayjs(endTime))) {
        throw new BadRequestException('开始时间不能晚于结束时间');
      }

      const existingSchedule = await this.scheduleRepository
        .createQueryBuilder('s')
        .where('s.teacherId = :teacherId', { teacherId: schedule.teacherId })
        .andWhere('s.id != :id', { id })
        .andWhere('s.isCancelled = :isCancelled', { isCancelled: false })
        .andWhere(
          '((s.startTime < :endTime AND s.endTime > :startTime))',
          { startTime, endTime },
        )
        .getOne();

      if (existingSchedule) {
        throw new BadRequestException('该老师在该时间段已有排课');
      }
    }

    await this.scheduleRepository.update(id, updateScheduleDto);
    return this.findOne(id);
  }

  async cancel(id: string): Promise<void> {
    const schedule = await this.findOne(id);
    
    if (schedule.isCancelled) {
      throw new BadRequestException('该排课已取消');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.update(ScheduleClass, id, { isCancelled: true });

      const confirmedBookings = await queryRunner.manager.find(Booking, {
        where: {
          scheduleId: id,
          status: In([BookingStatus.CONFIRMED, BookingStatus.WAITLIST]),
        },
        relations: ['student'],
      });

      for (const booking of confirmedBookings) {
        await queryRunner.manager.update(Booking, booking.id, {
          status: BookingStatus.CANCELLED,
          cancelReason: '课程已取消',
        });

        if (booking.status === BookingStatus.CONFIRMED) {
          await queryRunner.manager
            .createQueryBuilder()
            .update(Student)
            .set({
              remainingHours: () => `remainingHours + ${booking.consumedHours}`,
              consumedHours: () => `consumedHours - ${booking.consumedHours}`,
            })
            .where('id = :id', { id: booking.studentId })
            .execute();

          await this.hourTransactionService.create(
            {
              studentId: booking.studentId,
              bookingId: booking.id,
              type: HourTransactionType.SCHEDULE_CANCEL_REFUND,
              hours: Number(booking.consumedHours),
              reason: '课程取消，课时退还',
              courseName: schedule.course?.name,
              classTime: schedule.startTime.toISOString(),
            },
            queryRunner,
          );
        }

        await this.notificationService.createNotification({
          studentId: booking.studentId,
          type: NotificationType.COURSE_CANCELLED,
          title: '课程取消通知',
          content: `您预约的课程"${schedule.course.name}"已取消，时间：${dayjs(schedule.startTime).format('YYYY-MM-DD HH:mm')}，课时已退还`,
          scheduleId: schedule.id,
        });
      }

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getAvailableSlots(query: QueryScheduleDto): Promise<SlotInfoDto[]> {
    const { courseId, teacherId, campus, startDate, endDate } = query;
    
    const now = dayjs();

    const queryBuilder = this.scheduleRepository.createQueryBuilder('schedule')
      .leftJoinAndSelect('schedule.course', 'course')
      .leftJoinAndSelect('schedule.teacher', 'teacher')
      .where('schedule.isCancelled = :isCancelled', { isCancelled: false })
      .andWhere('schedule.isCompleted = :isCompleted', { isCompleted: false })
      .andWhere('schedule.startTime > :now', { now: now.toDate() });

    if (courseId) {
      queryBuilder.andWhere('schedule.courseId = :courseId', { courseId });
    }

    if (teacherId) {
      queryBuilder.andWhere('schedule.teacherId = :teacherId', { teacherId });
    }

    if (campus) {
      queryBuilder.andWhere('schedule.campus = :campus', { campus });
    }

    if (startDate) {
      queryBuilder.andWhere('DATE(schedule.startTime) >= DATE(:startDate)', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('DATE(schedule.startTime) <= DATE(:endDate)', { endDate });
    }

    queryBuilder.orderBy('schedule.startTime', 'ASC');

    const schedules = await queryBuilder.getMany();

    return schedules.map(schedule => {
      const availableSlots = schedule.capacity - schedule.bookedCount;
      const course = schedule.course;
      const minAdvanceHours = course?.minAdvanceHours || 24;
      const canBook = availableSlots > 0 && 
        dayjs(schedule.startTime).diff(now, 'hour') >= minAdvanceHours;
      const canWaitlist = availableSlots <= 0 && 
        dayjs(schedule.startTime).diff(now, 'hour') >= minAdvanceHours;

      return {
        id: schedule.id,
        courseId: schedule.courseId,
        courseName: course?.name || '',
        teacherName: schedule.teacher?.name || '',
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        capacity: schedule.capacity,
        bookedCount: schedule.bookedCount,
        availableSlots,
        waitlistCount: schedule.waitlistCount,
        classroom: schedule.classroom,
        campus: schedule.campus,
        canBook,
        canWaitlist,
      };
    });
  }

  async createBooking(createBookingDto: CreateBookingDto): Promise<Booking> {
    const { studentId, scheduleId, consumedHours } = createBookingDto;

    const student = await this.studentRepository.findOne({
      where: { id: studentId, isActive: true },
    });

    if (!student) {
      throw new NotFoundException('学员不存在或未启用');
    }

    const schedule = await this.scheduleRepository.findOne({
      where: { id: scheduleId, isCancelled: false, isCompleted: false },
      relations: ['course'],
    });

    if (!schedule) {
      throw new NotFoundException('排课不存在或已结束');
    }

    const now = dayjs();
    const minAdvanceHours = schedule.course?.minAdvanceHours || 24;
    if (dayjs(schedule.startTime).diff(now, 'hour') < minAdvanceHours) {
      throw new BadRequestException(`需提前${minAdvanceHours}小时预约`);
    }

    const existingBooking = await this.bookingRepository.findOne({
      where: {
        studentId,
        scheduleId,
        status: In([BookingStatus.CONFIRMED, BookingStatus.WAITLIST]),
      },
    });

    if (existingBooking) {
      throw new BadRequestException('该学员已预约此课程');
    }

    const availableSlots = schedule.capacity - schedule.bookedCount;
    const hours = consumedHours || (schedule.course?.duration / 60) || 1;

    if (Number(student.remainingHours) < hours) {
      try {
        await this.arrearsEventService.checkAndCreateEvent(
          studentId,
          ArrearsEventType.BOOKING_FAILED,
          {
            requiredHours: hours,
            currentBalance: Number(student.remainingHours),
            deficitHours: hours - Number(student.remainingHours),
            scheduleId,
            description: `预约失败：余额${student.remainingHours}课时，需要${hours}课时`,
          },
        );
      } catch (e) {
        // 创建欠费事件失败不影响预约失败逻辑
      }
      throw new BadRequestException('学员剩余课时不足');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let status = BookingStatus.CONFIRMED;
      let waitlistPosition = null;

      if (availableSlots <= 0) {
        const waitlistCount = await queryRunner.manager.count(Booking, {
          where: { scheduleId, status: BookingStatus.WAITLIST },
        });
        status = BookingStatus.WAITLIST;
        waitlistPosition = waitlistCount + 1;

        await queryRunner.manager.increment(ScheduleClass, { id: scheduleId }, 'waitlistCount', 1);
      } else {
        await queryRunner.manager.increment(ScheduleClass, { id: scheduleId }, 'bookedCount', 1);

        await queryRunner.manager
          .createQueryBuilder()
          .update(Student)
          .set({
            remainingHours: () => `remainingHours - ${hours}`,
            consumedHours: () => `consumedHours + ${hours}`,
          })
          .where('id = :id', { id: studentId })
          .execute();
      }

      const booking = queryRunner.manager.create(Booking, {
        studentId,
        scheduleId,
        status,
        waitlistPosition,
        consumedHours: hours,
      });

      const savedBooking = await queryRunner.manager.save(booking);

      if (status === BookingStatus.CONFIRMED) {
        await this.hourTransactionService.create(
          {
            studentId,
            bookingId: savedBooking.id,
            type: HourTransactionType.BOOKING_CONSUME,
            hours: -hours,
            reason: `预约课程：${schedule.course?.name || ''}`,
            courseName: schedule.course?.name,
            classTime: schedule.startTime.toISOString(),
          },
          queryRunner,
        );
      }

      await queryRunner.commitTransaction();

      return savedBooking;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async addToWaitlist(waitlistDto: WaitlistBookingDto): Promise<Booking> {
    const { studentId, scheduleId } = waitlistDto;

    const student = await this.studentRepository.findOne({
      where: { id: studentId, isActive: true },
    });

    if (!student) {
      throw new NotFoundException('学员不存在或未启用');
    }

    const schedule = await this.scheduleRepository.findOne({
      where: { id: scheduleId, isCancelled: false, isCompleted: false },
      relations: ['course'],
    });

    if (!schedule) {
      throw new NotFoundException('排课不存在或已结束');
    }

    const existingBooking = await this.bookingRepository.findOne({
      where: {
        studentId,
        scheduleId,
        status: In([BookingStatus.CONFIRMED, BookingStatus.WAITLIST]),
      },
    });

    if (existingBooking) {
      throw new BadRequestException('该学员已预约或已在候补列表中');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const waitlistCount = await queryRunner.manager.count(Booking, {
        where: { scheduleId, status: BookingStatus.WAITLIST },
      });

      const booking = queryRunner.manager.create(Booking, {
        studentId,
        scheduleId,
        status: BookingStatus.WAITLIST,
        waitlistPosition: waitlistCount + 1,
        consumedHours: schedule.course?.duration / 60 || 1,
      });

      await queryRunner.manager.increment(ScheduleClass, { id: scheduleId }, 'waitlistCount', 1);

      const savedBooking = await queryRunner.manager.save(booking);
      await queryRunner.commitTransaction();

      return savedBooking;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async cancelBooking(bookingId: string, cancelDto: CancelBookingDto): Promise<void> {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: ['schedule', 'schedule.course'],
    });

    if (!booking) {
      throw new NotFoundException('预约不存在');
    }

    if (booking.status !== BookingStatus.CONFIRMED && booking.status !== BookingStatus.WAITLIST) {
      throw new BadRequestException('该预约状态无法取消');
    }

    const schedule = booking.schedule;
    const cancelAdvanceHours = schedule.course?.cancelAdvanceHours || 12;
    const now = dayjs();

    if (dayjs(schedule.startTime).diff(now, 'hour') < cancelAdvanceHours) {
      throw new BadRequestException(`需提前${cancelAdvanceHours}小时取消`);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.update(Booking, bookingId, {
        status: BookingStatus.CANCELLED,
        cancelReason: cancelDto.cancelReason,
      });

      if (booking.status === BookingStatus.CONFIRMED) {
        await queryRunner.manager.decrement(ScheduleClass, { id: schedule.id }, 'bookedCount', 1);

        await queryRunner.manager
          .createQueryBuilder()
          .update(Student)
          .set({
            remainingHours: () => `remainingHours + ${booking.consumedHours}`,
            consumedHours: () => `consumedHours - ${booking.consumedHours}`,
          })
          .where('id = :id', { id: booking.studentId })
          .execute();

        await this.hourTransactionService.create(
          {
            studentId: booking.studentId,
            bookingId: booking.id,
            type: HourTransactionType.BOOKING_CANCEL_REFUND,
            hours: Number(booking.consumedHours),
            reason: cancelDto.cancelReason || '取消预约',
            courseName: schedule.course?.name,
            classTime: schedule.startTime.toISOString(),
          },
          queryRunner,
        );

        await this.promoteWaitlist(schedule.id, queryRunner);
      } else {
        await queryRunner.manager.decrement(ScheduleClass, { id: schedule.id }, 'waitlistCount', 1);

        await this.rearrangeWaitlistPositions(schedule.id, booking.waitlistPosition, queryRunner);
      }

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async leaveBooking(bookingId: string, leaveDto: LeaveBookingDto): Promise<void> {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId, status: BookingStatus.CONFIRMED },
      relations: ['schedule'],
    });

    if (!booking) {
      throw new NotFoundException('预约不存在或状态不允许请假');
    }

    const schedule = booking.schedule;
    const now = dayjs();

    if (dayjs(schedule.startTime).diff(now, 'hour') < 0) {
      throw new BadRequestException('课程已开始，无法请假');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.update(Booking, bookingId, {
        status: BookingStatus.LEAVE,
        leaveReason: leaveDto.leaveReason,
      });

      await queryRunner.manager.decrement(ScheduleClass, { id: schedule.id }, 'bookedCount', 1);

      await queryRunner.manager
        .createQueryBuilder()
        .update(Student)
        .set({
          remainingHours: () => `remainingHours + ${booking.consumedHours}`,
          consumedHours: () => `consumedHours - ${booking.consumedHours}`,
        })
        .where('id = :id', { id: booking.studentId })
        .execute();

      await this.hourTransactionService.create(
        {
          studentId: booking.studentId,
          bookingId: booking.id,
          type: HourTransactionType.LEAVE_REFUND,
          hours: Number(booking.consumedHours),
          reason: leaveDto.leaveReason || '请假',
          courseName: schedule.course?.name,
          classTime: schedule.startTime.toISOString(),
        },
        queryRunner,
      );

      await this.promoteWaitlist(schedule.id, queryRunner);

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async rescheduleBooking(bookingId: string, rescheduleDto: RescheduleBookingDto): Promise<Booking> {
    const { targetScheduleId, rescheduleReason } = rescheduleDto;

    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId, status: BookingStatus.CONFIRMED },
      relations: ['schedule', 'schedule.course'],
    });

    if (!booking) {
      throw new NotFoundException('预约不存在或状态不允许调课');
    }

    const originalSchedule = booking.schedule;
    const targetSchedule = await this.scheduleRepository.findOne({
      where: { id: targetScheduleId, isCancelled: false, isCompleted: false },
      relations: ['course'],
    });

    if (!targetSchedule) {
      throw new NotFoundException('目标排课不存在或已结束');
    }

    if (targetSchedule.courseId !== originalSchedule.courseId) {
      throw new BadRequestException('只能调至同一课程的其他排课');
    }

    const now = dayjs();
    const minAdvanceHours = originalSchedule.course?.minAdvanceHours || 24;
    if (dayjs(originalSchedule.startTime).diff(now, 'hour') < minAdvanceHours) {
      throw new BadRequestException(`需提前${minAdvanceHours}小时调课`);
    }

    if (dayjs(targetSchedule.startTime).diff(now, 'hour') < minAdvanceHours) {
      throw new BadRequestException('目标排课预约时间已过');
    }

    const targetAvailableSlots = targetSchedule.capacity - targetSchedule.bookedCount;
    if (targetAvailableSlots <= 0) {
      throw new BadRequestException('目标排课已满员');
    }

    const existingBooking = await this.bookingRepository.findOne({
      where: {
        studentId: booking.studentId,
        scheduleId: targetScheduleId,
        status: In([BookingStatus.CONFIRMED, BookingStatus.WAITLIST]),
      },
    });

    if (existingBooking) {
      throw new BadRequestException('该学员已预约目标排课');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.update(Booking, bookingId, {
        status: BookingStatus.CANCELLED,
        cancelReason: '调课',
        originalScheduleId: originalSchedule.id,
        rescheduleReason,
      });

      await queryRunner.manager.decrement(ScheduleClass, { id: originalSchedule.id }, 'bookedCount', 1);

      await queryRunner.manager.increment(ScheduleClass, { id: targetScheduleId }, 'bookedCount', 1);

      const newBooking = queryRunner.manager.create(Booking, {
        studentId: booking.studentId,
        scheduleId: targetScheduleId,
        status: BookingStatus.CONFIRMED,
        consumedHours: booking.consumedHours,
        originalScheduleId: originalSchedule.id,
        rescheduleReason,
      });

      const savedBooking = await queryRunner.manager.save(newBooking);

      await this.hourTransactionService.create(
        {
          studentId: booking.studentId,
          bookingId: booking.id,
          type: HourTransactionType.RESCHEDULE_REFUND,
          hours: Number(booking.consumedHours),
          reason: `调课退还：${rescheduleReason || '调课'}`,
          courseName: originalSchedule.course?.name,
          classTime: originalSchedule.startTime.toISOString(),
        },
        queryRunner,
      );

      await this.hourTransactionService.create(
        {
          studentId: booking.studentId,
          bookingId: savedBooking.id,
          type: HourTransactionType.RESCHEDULE_DEDUCT,
          hours: -Number(booking.consumedHours),
          reason: `调课扣除：${rescheduleReason || '调课'}`,
          courseName: targetSchedule.course?.name,
          classTime: targetSchedule.startTime.toISOString(),
        },
        queryRunner,
      );

      await this.promoteWaitlist(originalSchedule.id, queryRunner);

      await this.notificationService.createNotification({
        studentId: booking.studentId,
        type: NotificationType.COURSE_RESCHEDULED,
        title: '调课成功通知',
        content: `您的课程已调至${dayjs(targetSchedule.startTime).format('YYYY-MM-DD HH:mm')}`,
        scheduleId: targetScheduleId,
      });

      await queryRunner.commitTransaction();

      return savedBooking;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAllBookings(query: QueryBookingDto): Promise<PaginatedResponseDto<Booking>> {
    const { page, pageSize, studentId, scheduleId, courseId, status, startDate, endDate, campus } = query;
    
    const queryBuilder = this.bookingRepository.createQueryBuilder('booking')
      .leftJoinAndSelect('booking.student', 'student')
      .leftJoinAndSelect('booking.schedule', 'schedule')
      .leftJoinAndSelect('schedule.course', 'course')
      .select([
        'booking.id',
        'booking.studentId',
        'booking.scheduleId',
        'booking.status',
        'booking.waitlistPosition',
        'booking.consumedHours',
        'booking.leaveReason',
        'booking.cancelReason',
        'booking.checkInTime',
        'booking.afterClassNote',
        'booking.createdAt',
        'booking.updatedAt',
        'student.id',
        'student.name',
        'student.phone',
        'schedule.id',
        'schedule.startTime',
        'schedule.endTime',
        'schedule.classroom',
        'schedule.campus',
        'course.id',
        'course.name',
      ]);

    if (studentId) {
      queryBuilder.andWhere('booking.studentId = :studentId', { studentId });
    }

    if (scheduleId) {
      queryBuilder.andWhere('booking.scheduleId = :scheduleId', { scheduleId });
    }

    if (courseId) {
      queryBuilder.andWhere('schedule.courseId = :courseId', { courseId });
    }

    if (status) {
      queryBuilder.andWhere('booking.status = :status', { status });
    }

    if (startDate) {
      queryBuilder.andWhere('DATE(schedule.startTime) >= DATE(:startDate)', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('DATE(schedule.startTime) <= DATE(:endDate)', { endDate });
    }

    if (campus) {
      queryBuilder.andWhere('schedule.campus = :campus', { campus });
    }

    queryBuilder.orderBy('booking.createdAt', 'DESC');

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

  async findBookingById(id: string): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: ['student', 'schedule', 'schedule.course', 'schedule.teacher'],
    });
    
    if (!booking) {
      throw new NotFoundException('预约不存在');
    }

    return booking;
  }

  async checkIn(checkInDto: CheckInDto): Promise<void> {
    const { bookingIds } = checkInDto;

    const bookings = await this.bookingRepository.find({
      where: { id: In(bookingIds), status: BookingStatus.CONFIRMED },
    });

    if (bookings.length !== bookingIds.length) {
      throw new BadRequestException('部分预约不存在或状态不允许签到');
    }

    await this.bookingRepository.update(
      { id: In(bookingIds) },
      { 
        status: BookingStatus.ATTENDED,
        checkInTime: new Date(),
      },
    );
  }

  async markAbsent(markAbsentDto: MarkAbsentDto): Promise<void> {
    const { bookingIds } = markAbsentDto;

    const bookings = await this.bookingRepository.find({
      where: { id: In(bookingIds), status: BookingStatus.CONFIRMED },
    });

    if (bookings.length !== bookingIds.length) {
      throw new BadRequestException('部分预约不存在或状态不允许标记缺勤');
    }

    await this.bookingRepository.update(
      { id: In(bookingIds) },
      { status: BookingStatus.ABSENT },
    );
  }

  private async promoteWaitlist(scheduleId: string, queryRunner: any): Promise<void> {
    const waitlistBookings = await queryRunner.manager.find(Booking, {
      where: { scheduleId, status: BookingStatus.WAITLIST },
      order: { waitlistPosition: 'ASC' },
    });

    for (const waitlistBooking of waitlistBookings) {
      const student = await queryRunner.manager.findOne(Student, {
        where: { id: waitlistBooking.studentId },
      });

      if (!student) {
        continue;
      }

      if (Number(student.remainingHours) >= waitlistBooking.consumedHours) {
        await queryRunner.manager.update(Booking, waitlistBooking.id, {
          status: BookingStatus.CONFIRMED,
          waitlistPosition: null,
        });

        await queryRunner.manager.increment(ScheduleClass, { id: scheduleId }, 'bookedCount', 1);
        await queryRunner.manager.decrement(ScheduleClass, { id: scheduleId }, 'waitlistCount', 1);

        await queryRunner.manager
          .createQueryBuilder()
          .update(Student)
          .set({
            remainingHours: () => `remainingHours - ${waitlistBooking.consumedHours}`,
            consumedHours: () => `consumedHours + ${waitlistBooking.consumedHours}`,
          })
          .where('id = :id', { id: waitlistBooking.studentId })
          .execute();

        await this.hourTransactionService.create(
          {
            studentId: waitlistBooking.studentId,
            bookingId: waitlistBooking.id,
            type: HourTransactionType.BOOKING_CONSUME,
            hours: -Number(waitlistBooking.consumedHours),
            reason: '候补转正，扣除课时',
          },
          queryRunner,
        );

        await this.rearrangeWaitlistPositions(scheduleId, waitlistBooking.waitlistPosition, queryRunner);

        await this.notificationService.createNotification({
          studentId: waitlistBooking.studentId,
          type: NotificationType.WAITLIST_PROMOTED,
          title: '候补转正通知',
          content: '恭喜，您已从候补转为正式预约！',
          scheduleId,
        });

        break;
      } else {
        await this.notificationService.createNotification({
          studentId: waitlistBooking.studentId,
          type: NotificationType.PAYMENT_REMINDER,
          title: '课时不足提醒',
          content: `您的候补课程因课时不足无法转正，请及时充值。当前剩余${student.remainingHours}课时，需要${waitlistBooking.consumedHours}课时。`,
          scheduleId,
        });

        try {
          await this.arrearsEventService.checkAndCreateEvent(
            waitlistBooking.studentId,
            ArrearsEventType.WAITLIST_PROMOTE_FAILED,
            {
              requiredHours: waitlistBooking.consumedHours,
              currentBalance: Number(student.remainingHours),
              deficitHours: waitlistBooking.consumedHours - Number(student.remainingHours),
              scheduleId,
              bookingId: waitlistBooking.id,
              description: `候补转正失败：余额${student.remainingHours}课时，需要${waitlistBooking.consumedHours}课时`,
            },
          );
        } catch (e) {
          // 创建欠费事件失败不影响候补处理逻辑
        }
      }
    }
  }

  private async rearrangeWaitlistPositions(scheduleId: string, cancelledPosition: number, queryRunner: any): Promise<void> {
    const remainingWaitlist = await queryRunner.manager.find(Booking, {
      where: { scheduleId, status: BookingStatus.WAITLIST },
      order: { waitlistPosition: 'ASC' },
    });

    for (let i = 0; i < remainingWaitlist.length; i++) {
      const booking = remainingWaitlist[i];
      if (booking.waitlistPosition > cancelledPosition) {
        await queryRunner.manager.update(Booking, booking.id, {
          waitlistPosition: booking.waitlistPosition - 1,
        });
      }
    }
  }

  async getBookingsBySchedule(scheduleId: string): Promise<Booking[]> {
    return this.bookingRepository.find({
      where: { scheduleId },
      relations: ['student'],
      order: { createdAt: 'ASC' },
    });
  }
}

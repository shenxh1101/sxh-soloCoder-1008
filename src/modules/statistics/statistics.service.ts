import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import * as dayjs from 'dayjs';
import { Booking } from '../schedule/entities/booking.entity';
import { ScheduleClass } from '../schedule/entities/schedule.entity';
import { Student } from '../student/entities/student.entity';
import { Course } from '../course/entities/course.entity';
import { User } from '../auth/entities/user.entity';
import {
  StatisticsFilterDto,
  AttendanceStatsDto,
  TeacherHoursStatsDto,
  ClassOccupancyStatsDto,
  StudentHoursStatsDto,
  OverallStatsDto,
  TrendStatsDto,
  ArrearsStatsDto,
} from './dto/statistics.dto';
import { BookingStatus } from '../../common/enums/booking-status.enum';
import { ArrearsEventService } from '../arrears-event/arrears-event.service';
import { ArrearsEventStatus } from '../../common/enums/arrears-event-status.enum';
import { ArrearsEvent } from '../arrears-event/entities/arrears-event.entity';

@Injectable()
export class StatisticsService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(ScheduleClass)
    private scheduleRepository: Repository<ScheduleClass>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(ArrearsEvent)
    private arrearsEventRepository: Repository<ArrearsEvent>,
    @Inject(forwardRef(() => ArrearsEventService))
    private arrearsEventService: ArrearsEventService,
  ) {}

  private buildDateRange(filter: StatisticsFilterDto): { start: Date; end: Date } {
    const now = dayjs();
    let start = filter.startDate ? dayjs(filter.startDate).startOf('day') : now.subtract(30, 'day').startOf('day');
    let end = filter.endDate ? dayjs(filter.endDate).endOf('day') : now.endOf('day');
    
    return {
      start: start.toDate(), end: end.toDate() };
  }

  private buildScheduleQueryBuilder(alias: string, filter: StatisticsFilterDto) {
    const { start, end } = this.buildDateRange(filter);
    const queryBuilder = this.scheduleRepository
      .createQueryBuilder(alias)
      .where(`${alias}.startTime BETWEEN :start AND :end`, { start, end })
      .andWhere(`${alias}.isCancelled = :isCancelled`, { isCancelled: false });

    if (filter.campus) {
      queryBuilder.andWhere(`${alias}.campus = :campus`, { campus: filter.campus });
    }

    if (filter.courseId) {
      queryBuilder.andWhere(`${alias}.courseId = :courseId`, { courseId: filter.courseId });
    }

    if (filter.teacherId) {
      queryBuilder.andWhere(`${alias}.teacherId = :teacherId`, { teacherId: filter.teacherId });
    }

    return queryBuilder;
  }

  async getAttendanceStats(filter: StatisticsFilterDto): Promise<AttendanceStatsDto> {
    const { start, end } = this.buildDateRange(filter);

    const queryBuilder = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.schedule', 'schedule')
      .where('schedule.startTime BETWEEN :start AND :end', { start, end })
      .andWhere('schedule.isCancelled = :isCancelled', { isCancelled: false });

    if (filter.campus) {
      queryBuilder.andWhere('schedule.campus = :campus', { campus: filter.campus });
    }

    if (filter.courseId) {
      queryBuilder.andWhere('schedule.courseId = :courseId', { courseId: filter.courseId });
    }

    if (filter.teacherId) {
      queryBuilder.andWhere('schedule.teacherId = :teacherId', { teacherId: filter.teacherId });
    }

    if (filter.studentId) {
      queryBuilder.andWhere('booking.studentId = :studentId', { studentId: filter.studentId });
    }

    const allBookings = await queryBuilder.getMany();

    const validBookings = allBookings.filter(b => 
      [BookingStatus.CONFIRMED, BookingStatus.ATTENDED, BookingStatus.ABSENT, BookingStatus.LEAVE, BookingStatus.CANCELLED].includes(b.status as any)
    );

    const totalBookings = validBookings.length;
    const attendedCount = validBookings.filter(b => b.status === BookingStatus.ATTENDED).length;
    const absentCount = validBookings.filter(b => b.status === BookingStatus.ABSENT).length;
    const leaveCount = validBookings.filter(b => b.status === BookingStatus.LEAVE).length;
    const cancelledCount = validBookings.filter(b => b.status === BookingStatus.CANCELLED).length;
    const confirmedCount = validBookings.filter(b => b.status === BookingStatus.CONFIRMED).length;
    const effectiveTotal = attendedCount + absentCount + leaveCount;

    return {
      totalBookings,
      attendedCount,
      absentCount,
      leaveCount,
      cancelledCount,
      confirmedCount,
      attendanceRate: effectiveTotal > 0 ? Number(((attendedCount / effectiveTotal) * 100).toFixed(2)) : 0,
      leaveRate: effectiveTotal > 0 ? Number(((leaveCount / effectiveTotal) * 100).toFixed(2)) : 0,
      absentRate: effectiveTotal > 0 ? Number(((absentCount / effectiveTotal) * 100).toFixed(2)) : 0,
    };
  }

  async getTeacherHoursStats(filter: StatisticsFilterDto): Promise<TeacherHoursStatsDto[]> {
    const { start, end } = this.buildDateRange(filter);

    const queryBuilder = this.scheduleRepository
      .createQueryBuilder('schedule')
      .leftJoinAndSelect('schedule.teacher', 'teacher')
      .leftJoinAndSelect('schedule.course', 'course')
      .where('schedule.startTime BETWEEN :start AND :end', { start, end })
      .andWhere('schedule.isCancelled = :isCancelled', { isCancelled: false })
      .andWhere('schedule.isCompleted = :isCompleted', { isCompleted: true });

    if (filter.campus) {
      queryBuilder.andWhere('schedule.campus = :campus', { campus: filter.campus });
    }

    if (filter.courseId) {
      queryBuilder.andWhere('schedule.courseId = :courseId', { courseId: filter.courseId });
    }

    if (filter.teacherId) {
      queryBuilder.andWhere('schedule.teacherId = :teacherId', { teacherId: filter.teacherId });
    }

    const schedules = await queryBuilder.getMany();

    const teacherMap = new Map<string, { teacherId: string; teacherName: string; classCount: number; totalHours: number; campus: string }>();

    for (const schedule of schedules) {
      const teacherId = schedule.teacherId;
      const durationHours = (schedule.endTime.getTime() - schedule.startTime.getTime()) / (1000 * 60 * 60);

      if (!teacherMap.has(teacherId)) {
        teacherMap.set(teacherId, {
          teacherId,
          teacherName: schedule.teacher?.name || '未知',
          classCount: 0,
          totalHours: 0,
          campus: schedule.campus || '未知',
        });
      }

      const stats = teacherMap.get(teacherId)!;
      stats.classCount += 1;
      stats.totalHours += durationHours;
    }

    return Array.from(teacherMap.values()).sort((a, b) => b.totalHours - a.totalHours);
  }

  async getClassOccupancyStats(filter: StatisticsFilterDto): Promise<ClassOccupancyStatsDto[]> {
    const queryBuilder = this.buildScheduleQueryBuilder('schedule', filter)
      .leftJoinAndSelect('schedule.course', 'course')
      .leftJoinAndSelect('schedule.teacher', 'teacher');

    const schedules = await queryBuilder.getMany();

    return schedules
      .filter(s => s.capacity > 0)
      .map(schedule => {
        const occupancyRate = (schedule.bookedCount / schedule.capacity) * 100;
        return {
          scheduleId: schedule.id,
          courseName: schedule.course?.name || '未知课程',
          classTime: schedule.startTime,
          capacity: schedule.capacity,
          bookedCount: schedule.bookedCount,
          occupancyRate: Number(occupancyRate.toFixed(2)),
          teacherName: schedule.teacher?.name || '未知',
          campus: schedule.campus || '未知',
          isFull: schedule.bookedCount >= schedule.capacity,
        };
      })
      .sort((a, b) => b.occupancyRate - a.occupancyRate);
  }

  async getStudentHoursStats(filter: StatisticsFilterDto): Promise<StudentHoursStatsDto[]> {
    const { start, end } = this.buildDateRange(filter);

    const queryBuilder = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.student', 'student')
      .leftJoinAndSelect('booking.schedule', 'schedule')
      .where('booking.status = :status', {
        status: BookingStatus.ATTENDED,
      })
      .andWhere('schedule.startTime BETWEEN :start AND :end', { start, end })
      .andWhere('schedule.isCancelled = :isCancelled', { isCancelled: false });

    if (filter.campus) {
      queryBuilder.andWhere('schedule.campus = :campus', { campus: filter.campus });
    }

    if (filter.courseId) {
      queryBuilder.andWhere('schedule.courseId = :courseId', { courseId: filter.courseId });
    }

    if (filter.teacherId) {
      queryBuilder.andWhere('schedule.teacherId = :teacherId', { teacherId: filter.teacherId });
    }

    if (filter.studentId) {
      queryBuilder.andWhere('booking.studentId = :studentId', { studentId: filter.studentId });
    }

    const bookings = await queryBuilder.getMany();

    const studentMap = new Map<string, {
      studentId: string; studentName: string; consumedHours: number; classCount: number; remainingHours: number; campus: string }>();

    for (const booking of bookings) {
      const studentId = booking.studentId;

      if (!studentMap.has(studentId)) {
        studentMap.set(studentId, {
          studentId,
          studentName: booking.student?.name || '未知',
          consumedHours: 0,
          classCount: 0,
          remainingHours: Number(booking.student?.remainingHours || 0),
          campus: booking.student?.campus || '未知',
        });
      }

      const stats = studentMap.get(studentId)!;
      stats.classCount += 1;
      stats.consumedHours += Number(booking.consumedHours || 0);
    }

    return Array.from(studentMap.values()).sort((a, b) => b.consumedHours - a.consumedHours);
  }

  async getOverallStats(filter: StatisticsFilterDto): Promise<OverallStatsDto> {
    const [attendance, teacherHours, classOccupancy, studentHours, arrears] = await Promise.all([
      this.getAttendanceStats(filter),
      this.getTeacherHoursStats(filter),
      this.getClassOccupancyStats(filter),
      this.getStudentHoursStats(filter),
      this.getArrearsStats(filter),
    ]);

    const { start, end } = this.buildDateRange(filter);

    return {
      attendance,
      teacherHours,
      classOccupancy,
      studentHours,
      arrears,
      period: {
        startDate: dayjs(start).format('YYYY-MM-DD'),
        endDate: dayjs(end).format('YYYY-MM-DD'),
        campus: filter.campus || '全部',
        courseId: filter.courseId || '全部',
      },
    } as any;
  }

  async getTrendStats(filter: StatisticsFilterDto): Promise<TrendStatsDto[]> {
    const { start, end } = this.buildDateRange(filter);
    const days = dayjs(end).diff(dayjs(start), 'day') + 1;
    const results: TrendStatsDto[] = [];

    for (let i = 0; i < Math.min(days, 30); i++) {
      const currentDate = dayjs(start).add(i, 'day');
      const dayStart = currentDate.startOf('day').toDate();
      const dayEnd = currentDate.endOf('day').toDate();

      const dayFilter: StatisticsFilterDto = {
        ...filter,
        startDate: currentDate.format('YYYY-MM-DD'),
        endDate: currentDate.format('YYYY-MM-DD'),
      };

      const attendance = await this.getAttendanceStats(dayFilter);

      const newStudents = await this.studentRepository.count({
        where: {
          createdAt: Between(dayStart, dayEnd),
          ...(filter.campus ? { campus: filter.campus } : {}),
        },
      });

      results.push({
        date: currentDate.format('YYYY-MM-DD'),
        attendanceRate: attendance.attendanceRate,
        leaveRate: attendance.leaveRate,
        bookingCount: attendance.totalBookings,
        newStudentCount: newStudents,
      });
    }

    return results;
  }

  async getArrearsStats(filter: StatisticsFilterDto): Promise<ArrearsStatsDto> {
    const { start, end } = this.buildDateRange(filter);

    const baseQuery = this.arrearsEventRepository
      .createQueryBuilder('event')
      .leftJoinAndSelect('event.student', 'student');

    if (filter.campus) {
      baseQuery.andWhere('student.campus = :campus', { campus: filter.campus });
    }

    if (filter.startDate && filter.endDate) {
      baseQuery.andWhere('event.createdAt BETWEEN :start AND :end', { start, end });
    }

    const totalCount = await baseQuery.getCount();

    const pendingQuery = baseQuery.andWhere('event.status = :status', { status: ArrearsEventStatus.PENDING });
    const pendingCount = await pendingQuery.getCount();

    const contactedQuery = baseQuery.andWhere('event.status = :status', { status: ArrearsEventStatus.CONTACTED });
    const contactedCount = await contactedQuery.getCount();

    const resolvedQuery = baseQuery.andWhere('event.status = :status', { status: ArrearsEventStatus.RESOLVED });
    const resolvedCount = await resolvedQuery.getCount();

    const arrearsAmountResult = await this.arrearsEventRepository
      .createQueryBuilder('event')
      .leftJoinAndSelect('event.student', 'student')
      .select('SUM(event.arrearsAmount)', 'total')
      .where('event.status = :status', { status: ArrearsEventStatus.PENDING });

    if (filter.campus) {
      arrearsAmountResult.andWhere('student.campus = :campus', { campus: filter.campus });
    }

    if (filter.startDate && filter.endDate) {
      arrearsAmountResult.andWhere('event.createdAt BETWEEN :start AND :end', { start, end });
    }

    const amountResult = await arrearsAmountResult.getRawOne();
    const totalArrearsAmount = Number(amountResult?.total || 0);

    const studentCountResult = await this.arrearsEventRepository
      .createQueryBuilder('event')
      .leftJoinAndSelect('event.student', 'student')
      .select('COUNT(DISTINCT event.studentId)', 'count')
      .where('event.status = :status', { status: ArrearsEventStatus.PENDING });

    if (filter.campus) {
      studentCountResult.andWhere('student.campus = :campus', { campus: filter.campus });
    }

    if (filter.startDate && filter.endDate) {
      studentCountResult.andWhere('event.createdAt BETWEEN :start AND :end', { start, end });
    }

    const countResult = await studentCountResult.getRawOne();
    const arrearsStudentCount = Number(countResult?.count || 0);

    return {
      totalCount,
      pendingCount,
      contactedCount,
      resolvedCount,
      totalArrearsAmount,
      arrearsStudentCount,
    };
  }
}

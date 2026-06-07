import { Injectable, NotFoundException, Inject, forwardRef, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, MoreThan, Between } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import * as dayjs from 'dayjs';
import { Notification } from './entities/notification.entity';
import { Student } from '../student/entities/student.entity';
import { ScheduleClass } from '../schedule/entities/schedule.entity';
import { Booking } from '../schedule/entities/booking.entity';
import { Campus } from '../campus/entities/campus.entity';
import {
  CreateNotificationDto,
  QueryNotificationDto,
  NotificationStatsDto,
} from './dto/notification.dto';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { NotificationType } from '../../common/enums/notification-type.enum';
import { BookingStatus } from '../../common/enums/booking-status.enum';
import { ScheduleService } from '../schedule/schedule.service';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    @InjectRepository(ScheduleClass)
    private scheduleRepository: Repository<ScheduleClass>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Campus)
    private campusRepository: Repository<Campus>,
    @Inject(forwardRef(() => ScheduleService))
    private scheduleService: ScheduleService,
  ) {}

  async createNotification(createDto: CreateNotificationDto): Promise<Notification> {
    const student = await this.studentRepository.findOne({
      where: { id: createDto.studentId },
    });

    if (!student) {
      throw new NotFoundException('学员不存在');
    }

    const notification = this.notificationRepository.create({
      ...createDto,
      sendStatus: 'sent',
      sentAt: new Date(),
    });

    const saved = await this.notificationRepository.save(notification);
    
    this.logger.log(`通知已发送: 学员ID=${createDto.studentId}, 类型=${createDto.type}, 标题=${createDto.title}`);
    
    return saved;
  }

  async findAll(query: QueryNotificationDto): Promise<PaginatedResponseDto<Notification>> {
    const { page, pageSize, studentId, type, isRead } = query;
    
    const queryBuilder = this.notificationRepository.createQueryBuilder('notification')
      .leftJoinAndSelect('notification.student', 'student')
      .leftJoinAndSelect('notification.schedule', 'schedule')
      .leftJoinAndSelect('schedule.course', 'course')
      .select([
        'notification.id',
        'notification.studentId',
        'notification.scheduleId',
        'notification.type',
        'notification.title',
        'notification.content',
        'notification.isRead',
        'notification.readAt',
        'notification.channel',
        'notification.sendStatus',
        'notification.sentAt',
        'notification.createdAt',
        'student.id',
        'student.name',
        'student.phone',
        'schedule.id',
        'schedule.startTime',
        'schedule.endTime',
        'course.id',
        'course.name',
      ]);

    if (studentId) {
      queryBuilder.andWhere('notification.studentId = :studentId', { studentId });
    }

    if (type) {
      queryBuilder.andWhere('notification.type = :type', { type });
    }

    if (isRead !== undefined) {
      queryBuilder.andWhere('notification.isRead = :isRead', { isRead });
    }

    queryBuilder.orderBy('notification.createdAt', 'DESC');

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

  async findOne(id: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id },
      relations: ['student', 'schedule', 'schedule.course'],
    });
    
    if (!notification) {
      throw new NotFoundException('通知不存在');
    }

    if (!notification.isRead) {
      await this.markAsRead([id]);
    }

    return notification;
  }

  async markAsRead(ids: string[]): Promise<void> {
    await this.notificationRepository.update(
      { id: In(ids) },
      { 
        isRead: true, 
        readAt: new Date(),
      },
    );
  }

  async markAllAsRead(studentId?: string): Promise<void> {
    const where: any = { isRead: false };
    if (studentId) {
      where.studentId = studentId;
    }
    
    await this.notificationRepository.update(
      where,
      { 
        isRead: true, 
        readAt: new Date(),
      },
    );
  }

  async getStats(studentId?: string): Promise<NotificationStatsDto> {
    const where: any = {};
    if (studentId) {
      where.studentId = studentId;
    }

    const total = await this.notificationRepository.count({ where });
    const readCount = await this.notificationRepository.count({ 
      where: { ...where, isRead: true },
    });

    const typeStats = {};
    const typeResults = await this.notificationRepository
      .createQueryBuilder('notification')
      .select('notification.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .where(studentId ? 'notification.studentId = :studentId' : '1=1', { studentId })
      .groupBy('notification.type')
      .getRawMany();

    typeResults.forEach(r => {
      typeStats[r.type] = parseInt(r.count);
    });

    return {
      total,
      readCount,
      unreadCount: total - readCount,
      typeStats,
    };
  }

  @Cron(CronExpression.EVERY_HOUR)
  async sendClassReminders() {
    this.logger.log('开始发送上课提醒...');
    
    const now = dayjs();
    
    const bookings = await this.bookingRepository.find({
      where: {
        status: BookingStatus.CONFIRMED,
      },
      relations: ['student', 'schedule', 'schedule.course'],
    });

    let sentCount = 0;
    for (const booking of bookings) {
      const startTime = dayjs(booking.schedule.startTime);
      
      let reminderAdvanceHours = booking.schedule.course?.reminderAdvanceHours;
      if (reminderAdvanceHours === undefined || reminderAdvanceHours === null) {
        const campusName = booking.schedule.campus;
        if (campusName) {
          const campus = await this.campusRepository.findOne({
            where: { name: campusName },
          });
          if (campus && campus.defaultReminderAdvanceHours !== undefined) {
            reminderAdvanceHours = campus.defaultReminderAdvanceHours;
          }
        }
      }
      if (reminderAdvanceHours === undefined || reminderAdvanceHours === null) {
        reminderAdvanceHours = 24;
      }
      
      const reminderWindowStart = startTime.subtract(reminderAdvanceHours, 'hour');
      const reminderWindowEnd = startTime;

      if (now.isAfter(reminderWindowStart) && now.isBefore(reminderWindowEnd)) {
        const existingNotification = await this.notificationRepository.findOne({
          where: {
            studentId: booking.studentId,
            scheduleId: booking.scheduleId,
            type: NotificationType.CLASS_REMINDER,
          },
        });

        if (!existingNotification) {
          const courseName = booking.schedule.course?.name || '课程';
          const startTimeStr = startTime.format('YYYY-MM-DD HH:mm');
          const classroom = booking.schedule.classroom || '待定';

          await this.createNotification({
            studentId: booking.studentId,
            type: NotificationType.CLASS_REMINDER,
            title: '上课提醒',
            content: `您预约的"${courseName}"将于${startTimeStr}在${classroom}上课，请准时参加！`,
            scheduleId: booking.scheduleId,
            channel: 'system',
          });
          sentCount++;
        }
      }
    }

    this.logger.log(`上课提醒发送完成，共发送${sentCount}条`);
  }

  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  async sendPaymentReminders() {
    this.logger.log('开始发送欠费提醒...');
    
    const studentsWithArrears = await this.studentRepository.find({
      where: {
        isActive: true,
      },
    });

    const arrearsStudents = studentsWithArrears.filter(s => Number(s.arrearsAmount) > 0);

    for (const student of arrearsStudents) {
      const lastNotification = await this.notificationRepository.findOne({
        where: {
          studentId: student.id,
          type: NotificationType.PAYMENT_REMINDER,
        },
        order: { createdAt: 'DESC' },
      });

      const shouldSend = !lastNotification || 
        dayjs(lastNotification.createdAt).add(7, 'day').isBefore(dayjs());

      if (shouldSend) {
        await this.createNotification({
          studentId: student.id,
          type: NotificationType.PAYMENT_REMINDER,
          title: '欠费提醒',
          content: `您当前欠费${student.arrearsAmount}元，请及时缴费，以免影响课程预约。`,
          channel: 'system',
        });
      }
    }

    this.logger.log(`欠费提醒发送完成，共发送${arrearsStudents.length}条`);
  }

  @Cron(CronExpression.EVERY_HOUR)
  async sendFeedbackInvitations() {
    this.logger.log('开始发送课后反馈邀请...');
    
    const now = dayjs();
    const feedbackWindowStart = now.subtract(4, 'hour');
    
    const schedules = await this.scheduleRepository.find({
      where: {
        isCompleted: true,
        isCancelled: false,
      },
      relations: ['course'],
    });

    const recentlyCompleted = schedules.filter(schedule => {
      const endTime = dayjs(schedule.endTime);
      return endTime.isAfter(feedbackWindowStart) && endTime.isBefore(now);
    });

    for (const schedule of recentlyCompleted) {
      const bookings = await this.bookingRepository.find({
        where: {
          scheduleId: schedule.id,
          status: In([BookingStatus.ATTENDED, BookingStatus.CONFIRMED]),
        },
      });

      for (const booking of bookings) {
        const existingNotification = await this.notificationRepository.findOne({
          where: {
            studentId: booking.studentId,
            scheduleId: schedule.id,
            type: NotificationType.FEEDBACK_INVITATION,
          },
        });

        if (!existingNotification) {
          const courseName = schedule.course?.name || '课程';
          
          await this.createNotification({
            studentId: booking.studentId,
            type: NotificationType.FEEDBACK_INVITATION,
            title: '课后反馈邀请',
            content: `感谢您参加"${courseName}"，请花1分钟时间为课程提供反馈，帮助我们改进服务！`,
            scheduleId: schedule.id,
            channel: 'system',
          });
        }
      }
    }

    this.logger.log(`课后反馈邀请发送完成，共处理${recentlyCompleted.length}个课程`);
  }

  async sendWaitlistPromotedNotification(studentId: string, scheduleId: string) {
    const schedule = await this.scheduleRepository.findOne({
      where: { id: scheduleId },
      relations: ['course'],
    });

    if (schedule) {
      const courseName = schedule.course?.name || '课程';
      const startTime = dayjs(schedule.startTime).format('YYYY-MM-DD HH:mm');
      
      await this.createNotification({
        studentId,
        type: NotificationType.WAITLIST_PROMOTED,
        title: '候补转正通知',
        content: `恭喜！您候补的"${courseName}"(${startTime})已有空位，已为您转为正式预约。`,
        scheduleId,
        channel: 'system',
      });
    }
  }

  async sendManualClassReminder(scheduleId: string, studentId?: string) {
    const schedule = await this.scheduleRepository.findOne({
      where: { id: scheduleId },
      relations: ['course'],
    });

    if (!schedule) {
      throw new NotFoundException('排课不存在');
    }

    const whereConditions: any = {
      scheduleId,
      status: BookingStatus.CONFIRMED,
    };
    if (studentId) {
      whereConditions.studentId = studentId;
    }

    const bookings = await this.bookingRepository.find({
      where: whereConditions,
      relations: ['student'],
    });

    if (bookings.length === 0) {
      if (studentId) {
        throw new NotFoundException('该学员未预约此课程或预约状态非已确认');
      } else {
        throw new NotFoundException('该排课暂无已确认的预约');
      }
    }

    let sentCount = 0;
    for (const booking of bookings) {
      const existingNotification = await this.notificationRepository.findOne({
        where: {
          studentId: booking.studentId,
          scheduleId,
          type: NotificationType.CLASS_REMINDER,
        },
      });

      if (!existingNotification) {
        const courseName = schedule.course?.name || '课程';
        const startTime = dayjs(schedule.startTime).format('YYYY-MM-DD HH:mm');
        const classroom = schedule.classroom || '待定';

        await this.createNotification({
          studentId: booking.studentId,
          type: NotificationType.CLASS_REMINDER,
          title: '上课提醒',
          content: `您预约的"${courseName}"将于${startTime}在${classroom}上课，请准时参加！`,
          scheduleId,
          channel: 'system',
        });
        sentCount++;
      }
    }

    this.logger.log(`手动上课提醒发送完成，排课ID=${scheduleId}，共发送${sentCount}条`);
    return { sentCount, totalBookings: bookings.length };
  }
}

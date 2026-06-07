import { Controller, Get, Post, Body, Put, Param, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationService } from './notification.service';
import {
  CreateNotificationDto,
  QueryNotificationDto,
  MarkAsReadDto,
  NotificationStatsDto,
  SendManualClassReminderDto,
  SendManualClassReminderResultDto,
} from './dto/notification.dto';
import { Notification } from './entities/notification.entity';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../auth/entities/user.entity';

@ApiTags('通知管理')
@Controller('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  @ApiOperation({ summary: '手动发送通知' })
  @ApiResponse({ status: 201, type: Notification })
  @Roles(Role.ADMIN, Role.STAFF)
  async create(@Body() createDto: CreateNotificationDto): Promise<Notification> {
    return this.notificationService.createNotification(createDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询通知列表' })
  @ApiResponse({ status: 200 })
  async findAll(@Query() query: QueryNotificationDto): Promise<PaginatedResponseDto<Notification>> {
    return this.notificationService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ summary: '获取通知统计' })
  @ApiResponse({ status: 200, type: NotificationStatsDto })
  async getStats(
    @Query('studentId') studentId?: string,
  ): Promise<NotificationStatsDto> {
    return this.notificationService.getStats(studentId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取通知详情' })
  @ApiResponse({ status: 200, type: Notification })
  async findOne(@Param('id') id: string): Promise<Notification> {
    return this.notificationService.findOne(id);
  }

  @Post('read')
  @ApiOperation({ summary: '批量标记已读' })
  @HttpCode(HttpStatus.OK)
  async markAsRead(@Body() markAsReadDto: MarkAsReadDto): Promise<void> {
    return this.notificationService.markAsRead(markAsReadDto.ids);
  }

  @Post('read-all')
  @ApiOperation({ summary: '标记全部已读' })
  @HttpCode(HttpStatus.OK)
  async markAllAsRead(
    @Query('studentId') studentId?: string,
  ): Promise<void> {
    return this.notificationService.markAllAsRead(studentId);
  }

  @Post('trigger/class-reminder')
  @ApiOperation({ summary: '手动触发上课提醒任务' })
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async triggerClassReminder(): Promise<void> {
    return this.notificationService.sendClassReminders();
  }

  @Post('trigger/payment-reminder')
  @ApiOperation({ summary: '手动触发欠费提醒任务' })
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async triggerPaymentReminder(): Promise<void> {
    return this.notificationService.sendPaymentReminders();
  }

  @Post('trigger/feedback-invitation')
  @ApiOperation({ summary: '手动触发课后反馈邀请任务' })
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async triggerFeedbackInvitation(): Promise<void> {
    return this.notificationService.sendFeedbackInvitations();
  }

  @Post('send-class-reminder')
  @ApiOperation({ summary: '手动发送单节课上课提醒' })
  @ApiResponse({ status: 200, type: SendManualClassReminderResultDto })
  @Roles(Role.ADMIN, Role.STAFF)
  @HttpCode(HttpStatus.OK)
  async sendManualClassReminder(
    @Body() dto: SendManualClassReminderDto,
  ): Promise<SendManualClassReminderResultDto> {
    return this.notificationService.sendManualClassReminder(dto.scheduleId, dto.studentId);
  }
}

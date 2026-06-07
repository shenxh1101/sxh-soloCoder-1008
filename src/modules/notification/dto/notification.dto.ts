import { IsString, IsNotEmpty, IsEnum, IsOptional, IsUUID, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NotificationType } from '../../../common/enums/notification-type.enum';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class CreateNotificationDto {
  @ApiProperty({ description: '学员ID' })
  @IsUUID()
  @IsNotEmpty()
  studentId: string;

  @ApiProperty({ description: '通知类型', enum: NotificationType })
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiProperty({ description: '通知标题' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: '通知内容' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({ description: '排课ID' })
  @IsOptional()
  @IsUUID()
  scheduleId?: string;

  @ApiPropertyOptional({ description: '发送渠道' })
  @IsOptional()
  channel?: string;
}

export class QueryNotificationDto extends PaginationDto {
  @ApiPropertyOptional({ description: '学员ID' })
  @IsOptional()
  studentId?: string;

  @ApiPropertyOptional({ description: '通知类型', enum: NotificationType })
  @IsOptional()
  @IsEnum(NotificationType)
  type?: NotificationType;

  @ApiPropertyOptional({ description: '是否已读' })
  @IsOptional()
  @Type(() => Boolean)
  isRead?: boolean;
}

export class MarkAsReadDto {
  @ApiProperty({ description: '通知ID数组' })
  @IsArray()
  @IsUUID('4', { each: true })
  ids: string[];
}

export class NotificationStatsDto {
  @ApiProperty({ description: '总通知数' })
  total: number;

  @ApiProperty({ description: '已读数' })
  readCount: number;

  @ApiProperty({ description: '未读数' })
  unreadCount: number;

  @ApiProperty({ description: '各类通知数量' })
  typeStats: Record<string, number>;
}

export class SendManualClassReminderDto {
  @ApiProperty({ description: '排课ID' })
  @IsUUID()
  @IsNotEmpty()
  scheduleId: string;

  @ApiPropertyOptional({ description: '学员ID，可选，不传则发送给所有已确认预约的学员' })
  @IsOptional()
  @IsUUID()
  studentId?: string;
}

export class SendManualClassReminderResultDto {
  @ApiProperty({ description: '实际发送的提醒数量' })
  sentCount: number;

  @ApiProperty({ description: '符合条件的预约总数' })
  totalBookings: number;
}

import { IsString, IsNotEmpty, IsOptional, IsNumber, IsEnum, IsUUID, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { ArrearsEventStatus } from '../../../common/enums/arrears-event-status.enum';
import { ArrearsEventType } from '../../../common/enums/arrears-event-type.enum';

export class CreateArrearsEventDto {
  @ApiProperty({ description: '学员ID' })
  @IsUUID()
  @IsNotEmpty()
  studentId: string;

  @ApiProperty({ description: '事件类型', enum: ArrearsEventType })
  @IsEnum(ArrearsEventType)
  @IsNotEmpty()
  type: ArrearsEventType;

  @ApiPropertyOptional({ description: '欠费金额（元）' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  arrearsAmount?: number;

  @ApiPropertyOptional({ description: '所需课时' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  requiredHours?: number;

  @ApiPropertyOptional({ description: '当前剩余课时' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  currentBalance?: number;

  @ApiPropertyOptional({ description: '差额课时' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  deficitHours?: number;

  @ApiPropertyOptional({ description: '关联的通知ID' })
  @IsOptional()
  @IsUUID()
  notificationId?: string;

  @ApiPropertyOptional({ description: '关联的预约ID' })
  @IsOptional()
  @IsUUID()
  bookingId?: string;

  @ApiPropertyOptional({ description: '关联的排课ID' })
  @IsOptional()
  @IsUUID()
  scheduleId?: string;

  @ApiPropertyOptional({ description: '事件描述' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateArrearsEventDto {
  @ApiPropertyOptional({ description: '事件状态', enum: ArrearsEventStatus })
  @IsOptional()
  @IsEnum(ArrearsEventStatus)
  status?: ArrearsEventStatus;

  @ApiPropertyOptional({ description: '处理备注' })
  @IsOptional()
  @IsString()
  handleRemark?: string;

  @ApiPropertyOptional({ description: '处理人ID' })
  @IsOptional()
  @IsUUID()
  handledById?: string;
}

export class QueryArrearsEventDto extends PaginationDto {
  @ApiPropertyOptional({ description: '学员ID' })
  @IsOptional()
  @IsUUID()
  studentId?: string;

  @ApiPropertyOptional({ description: '事件状态', enum: ArrearsEventStatus })
  @IsOptional()
  @IsEnum(ArrearsEventStatus)
  status?: ArrearsEventStatus;

  @ApiPropertyOptional({ description: '事件类型', enum: ArrearsEventType })
  @IsOptional()
  @IsEnum(ArrearsEventType)
  type?: ArrearsEventType;

  @ApiPropertyOptional({ description: '开始日期' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: '结束日期' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class ArrearsStatsDto {
  @ApiProperty({ description: '总欠费事件数' })
  totalCount: number;

  @ApiProperty({ description: '待处理数' })
  pendingCount: number;

  @ApiProperty({ description: '已联系数' })
  contactedCount: number;

  @ApiProperty({ description: '已解决数' })
  resolvedCount: number;

  @ApiProperty({ description: '待跟进金额合计' })
  totalArrearsAmount: number;
}

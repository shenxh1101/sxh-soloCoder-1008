import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, IsDate, IsEnum, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { BookingStatus } from '../../../common/enums/booking-status.enum';

export class CreateScheduleDto {
  @ApiProperty({ description: '课程ID' })
  @IsString()
  @IsNotEmpty()
  courseId: string;

  @ApiProperty({ description: '任课老师ID' })
  @IsString()
  @IsNotEmpty()
  teacherId: string;

  @ApiProperty({ description: '上课开始时间' })
  @Type(() => Date)
  @IsDate()
  startTime: Date;

  @ApiProperty({ description: '上课结束时间' })
  @Type(() => Date)
  @IsDate()
  endTime: Date;

  @ApiPropertyOptional({ description: '班级容量，不填则使用课程默认容量' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  capacity?: number;

  @ApiPropertyOptional({ description: '教室' })
  @IsOptional()
  classroom?: string;

  @ApiPropertyOptional({ description: '所属校区' })
  @IsOptional()
  campus?: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  remark?: string;
}

export class UpdateScheduleDto {
  @ApiPropertyOptional({ description: '上课开始时间' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startTime?: Date;

  @ApiPropertyOptional({ description: '上课结束时间' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endTime?: Date;

  @ApiPropertyOptional({ description: '班级容量' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  capacity?: number;

  @ApiPropertyOptional({ description: '教室' })
  @IsOptional()
  classroom?: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  remark?: string;

  @ApiPropertyOptional({ description: '是否已完成' })
  @IsOptional()
  isCompleted?: boolean;
}

export class QueryScheduleDto extends PaginationDto {
  @ApiPropertyOptional({ description: '课程ID' })
  @IsOptional()
  courseId?: string;

  @ApiPropertyOptional({ description: '任课老师ID' })
  @IsOptional()
  teacherId?: string;

  @ApiPropertyOptional({ description: '所属校区' })
  @IsOptional()
  campus?: string;

  @ApiPropertyOptional({ description: '开始日期' })
  @IsOptional()
  @Type(() => Date)
  startDate?: Date;

  @ApiPropertyOptional({ description: '结束日期' })
  @IsOptional()
  @Type(() => Date)
  endDate?: Date;

  @ApiPropertyOptional({ description: '是否已取消' })
  @IsOptional()
  isCancelled?: boolean;

  @ApiPropertyOptional({ description: '是否已完成' })
  @IsOptional()
  isCompleted?: boolean;
}

export class SlotInfoDto {
  @ApiProperty({ description: '排课ID' })
  id: string;

  @ApiProperty({ description: '课程ID' })
  courseId: string;

  @ApiProperty({ description: '课程名称' })
  courseName: string;

  @ApiProperty({ description: '任课老师' })
  teacherName: string;

  @ApiProperty({ description: '开始时间' })
  startTime: Date;

  @ApiProperty({ description: '结束时间' })
  endTime: Date;

  @ApiProperty({ description: '总容量' })
  capacity: number;

  @ApiProperty({ description: '已预约数' })
  bookedCount: number;

  @ApiProperty({ description: '空位数' })
  availableSlots: number;

  @ApiProperty({ description: '候补数' })
  waitlistCount: number;

  @ApiProperty({ description: '教室' })
  classroom: string;

  @ApiProperty({ description: '校区' })
  campus: string;

  @ApiProperty({ description: '是否可预约' })
  canBook: boolean;

  @ApiProperty({ description: '是否可候补' })
  canWaitlist: boolean;
}

export class CreateBookingDto {
  @ApiProperty({ description: '学员ID' })
  @IsString()
  @IsNotEmpty()
  studentId: string;

  @ApiProperty({ description: '排课ID' })
  @IsString()
  @IsNotEmpty()
  scheduleId: string;

  @ApiPropertyOptional({ description: '消耗课时，默认1' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.5)
  consumedHours?: number;
}

export class WaitlistBookingDto {
  @ApiProperty({ description: '学员ID' })
  @IsString()
  @IsNotEmpty()
  studentId: string;

  @ApiProperty({ description: '排课ID' })
  @IsString()
  @IsNotEmpty()
  scheduleId: string;
}

export class CancelBookingDto {
  @ApiPropertyOptional({ description: '取消原因' })
  @IsOptional()
  cancelReason?: string;
}

export class LeaveBookingDto {
  @ApiProperty({ description: '请假原因' })
  @IsString()
  @IsNotEmpty()
  leaveReason: string;
}

export class RescheduleBookingDto {
  @ApiProperty({ description: '目标排课ID' })
  @IsString()
  @IsNotEmpty()
  targetScheduleId: string;

  @ApiPropertyOptional({ description: '调课原因' })
  @IsOptional()
  rescheduleReason?: string;
}

export class QueryBookingDto extends PaginationDto {
  @ApiPropertyOptional({ description: '学员ID' })
  @IsOptional()
  studentId?: string;

  @ApiPropertyOptional({ description: '排课ID' })
  @IsOptional()
  scheduleId?: string;

  @ApiPropertyOptional({ description: '课程ID' })
  @IsOptional()
  courseId?: string;

  @ApiPropertyOptional({ description: '预约状态', enum: BookingStatus })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @ApiPropertyOptional({ description: '开始日期' })
  @IsOptional()
  @Type(() => Date)
  startDate?: Date;

  @ApiPropertyOptional({ description: '结束日期' })
  @IsOptional()
  @Type(() => Date)
  endDate?: Date;

  @ApiPropertyOptional({ description: '所属校区' })
  @IsOptional()
  campus?: string;
}

export class CheckInDto {
  @ApiProperty({ description: '预约ID数组' })
  @IsArray()
  bookingIds: string[];
}

export class MarkAbsentDto {
  @ApiProperty({ description: '预约ID数组' })
  @IsArray()
  bookingIds: string[];
}

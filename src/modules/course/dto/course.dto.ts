import { IsString, IsNotEmpty, IsEnum, IsOptional, IsNumber, Min, IsArray, IsObject } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CourseType } from '../../../common/enums/course-type.enum';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class AvailableTimeDto {
  @ApiProperty({ description: '星期几 (1-7, 1=周一)' })
  dayOfWeek: number;

  @ApiProperty({ description: '开始时间 HH:mm' })
  startTime: string;

  @ApiProperty({ description: '结束时间 HH:mm' })
  endTime: string;
}

export class CreateCourseDto {
  @ApiProperty({ description: '课程名称' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: '课程简介' })
  @IsOptional()
  description?: string;

  @ApiProperty({ description: '班型', enum: CourseType })
  @IsEnum(CourseType)
  type: CourseType;

  @ApiPropertyOptional({ description: '单课时长(分钟)', default: 60 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(15)
  duration?: number;

  @ApiProperty({ description: '班级容量' })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  capacity: number;

  @ApiPropertyOptional({ description: '课时单价(元)', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiPropertyOptional({ description: '所属校区' })
  @IsOptional()
  campus?: string;

  @ApiPropertyOptional({ description: '教室' })
  @IsOptional()
  classroom?: string;

  @ApiProperty({ description: '任课老师ID' })
  @IsString()
  @IsNotEmpty()
  teacherId: string;

  @ApiPropertyOptional({ description: '助教老师ID' })
  @IsOptional()
  assistantId?: string;

  @ApiPropertyOptional({ description: '可预约时间配置', type: [AvailableTimeDto] })
  @IsOptional()
  @IsArray()
  availableTimes?: AvailableTimeDto[];

  @ApiPropertyOptional({ description: '最多提前预约天数', default: 7 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  maxAdvanceDays?: number;

  @ApiPropertyOptional({ description: '最少提前预约小时', default: 24 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minAdvanceHours?: number;

  @ApiPropertyOptional({ description: '取消预约提前小时', default: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  cancelAdvanceHours?: number;

  @ApiPropertyOptional({ description: '上课提醒提前小时', default: 24 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  reminderAdvanceHours?: number;

  @ApiPropertyOptional({ description: '课程标签', type: [String] })
  @IsOptional()
  @IsArray()
  tags?: string[];
}

export class UpdateCourseDto {
  @ApiPropertyOptional({ description: '课程名称' })
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: '课程简介' })
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: '班型', enum: CourseType })
  @IsOptional()
  @IsEnum(CourseType)
  type?: CourseType;

  @ApiPropertyOptional({ description: '单课时长(分钟)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(15)
  duration?: number;

  @ApiPropertyOptional({ description: '班级容量' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  capacity?: number;

  @ApiPropertyOptional({ description: '课时单价(元)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiPropertyOptional({ description: '所属校区' })
  @IsOptional()
  campus?: string;

  @ApiPropertyOptional({ description: '教室' })
  @IsOptional()
  classroom?: string;

  @ApiPropertyOptional({ description: '任课老师ID' })
  @IsOptional()
  teacherId?: string;

  @ApiPropertyOptional({ description: '助教老师ID' })
  @IsOptional()
  assistantId?: string;

  @ApiPropertyOptional({ description: '可预约时间配置', type: [AvailableTimeDto] })
  @IsOptional()
  @IsArray()
  availableTimes?: AvailableTimeDto[];

  @ApiPropertyOptional({ description: '最多提前预约天数' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  maxAdvanceDays?: number;

  @ApiPropertyOptional({ description: '最少提前预约小时' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minAdvanceHours?: number;

  @ApiPropertyOptional({ description: '取消预约提前小时' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  cancelAdvanceHours?: number;

  @ApiPropertyOptional({ description: '上课提醒提前小时' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  reminderAdvanceHours?: number;

  @ApiPropertyOptional({ description: '课程标签', type: [String] })
  @IsOptional()
  @IsArray()
  tags?: string[];

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  isActive?: boolean;
}

export class QueryCourseDto extends PaginationDto {
  @ApiPropertyOptional({ description: '课程名称' })
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: '班型', enum: CourseType })
  @IsOptional()
  @IsEnum(CourseType)
  type?: CourseType;

  @ApiPropertyOptional({ description: '任课老师ID' })
  @IsOptional()
  teacherId?: string;

  @ApiPropertyOptional({ description: '所属校区' })
  @IsOptional()
  campus?: string;

  @ApiPropertyOptional({ description: '标签' })
  @IsOptional()
  tag?: string;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  isActive?: boolean;
}

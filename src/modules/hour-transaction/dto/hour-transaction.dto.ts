import { IsOptional, IsEnum, IsUUID, IsNumber, IsString, IsDateString, Min } from 'class-validator';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { HourTransactionType } from '../../../common/enums/hour-transaction-type.enum';
import { PaginatedResponseDto } from '../../../common/dto/pagination.dto';

export class QueryHourTransactionDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @IsNumber()
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页条数', default: 10 })
  @IsOptional()
  @IsNumber()
  pageSize?: number = 10;

  @ApiPropertyOptional({ description: '学员ID' })
  @IsOptional()
  @IsUUID()
  studentId?: string;

  @ApiPropertyOptional({ description: '变动类型' })
  @IsOptional()
  @IsEnum(HourTransactionType)
  type?: HourTransactionType;

  @ApiPropertyOptional({ description: '开始日期 YYYY-MM-DD' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: '结束日期 YYYY-MM-DD' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class CreateHourTransactionDto {
  @ApiProperty({ description: '学员ID' })
  @IsUUID()
  studentId: string;

  @ApiProperty({ description: '预约ID', required: false })
  @IsOptional()
  @IsUUID()
  bookingId?: string;

  @ApiProperty({ description: '变动类型', enum: HourTransactionType })
  @IsEnum(HourTransactionType)
  type: HourTransactionType;

  @ApiProperty({ description: '变动课时数（正数增加，负数减少）' })
  @IsNumber()
  hours: number;

  @ApiProperty({ description: '变动原因', required: false })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiProperty({ description: '操作人ID', required: false })
  @IsOptional()
  @IsUUID()
  operatorId?: string;

  @ApiProperty({ description: '课程名称（冗余）', required: false })
  @IsOptional()
  @IsString()
  courseName?: string;

  @ApiProperty({ description: '上课时间（冗余）', required: false })
  @IsOptional()
  @IsDateString()
  classTime?: string;
}

export class HourTransactionStatsDto {
  @ApiPropertyOptional({ description: '总充值课时' })
  totalRecharged: number;

  @ApiPropertyOptional({ description: '总消耗课时' })
  totalConsumed: number;

  @ApiPropertyOptional({ description: '总退还课时' })
  totalRefunded: number;

  @ApiPropertyOptional({ description: '净消耗课时' })
  netConsumed: number;

  @ApiPropertyOptional({ description: '变动记录数' })
  transactionCount: number;
}

export type PaginatedHourTransactionDto = PaginatedResponseDto<any>;

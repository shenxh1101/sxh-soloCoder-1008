import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class CreateCampusDto {
  @ApiProperty({ description: '校区名称' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: '校区地址' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: '联系电话' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: '上课默认提醒提前小时', default: 24 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  defaultReminderAdvanceHours?: number;

  @ApiPropertyOptional({ description: '低余额阈值（课时）', default: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  lowBalanceThreshold?: number;

  @ApiPropertyOptional({ description: '是否启用', default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class UpdateCampusDto {
  @ApiPropertyOptional({ description: '校区名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '校区地址' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: '联系电话' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: '上课默认提醒提前小时' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  defaultReminderAdvanceHours?: number;

  @ApiPropertyOptional({ description: '低余额阈值（课时）' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  lowBalanceThreshold?: number;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class QueryCampusDto extends PaginationDto {
  @ApiPropertyOptional({ description: '校区名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

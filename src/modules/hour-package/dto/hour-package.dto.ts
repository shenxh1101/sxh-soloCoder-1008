import { IsOptional, IsString, IsNumber, IsUUID, IsBoolean, Min, IsNotEmpty } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class CreateHourPackageDto {
  @ApiProperty({ description: '课时包名称' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: '购买课时数' })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  hours: number;

  @ApiProperty({ description: '赠送课时数', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  bonusHours?: number = 0;

  @ApiProperty({ description: '售价（元）' })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  price: number;

  @ApiPropertyOptional({ description: '所属校区ID' })
  @IsOptional()
  @IsUUID()
  campusId?: string;

  @ApiPropertyOptional({ description: '是否为通用包（全校区可用）', default: false })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isUniversal?: boolean = false;

  @ApiPropertyOptional({ description: '是否启用', default: true })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isActive?: boolean = true;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class UpdateHourPackageDto {
  @ApiPropertyOptional({ description: '课时包名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '购买课时数' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  hours?: number;

  @ApiPropertyOptional({ description: '赠送课时数' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  bonusHours?: number;

  @ApiPropertyOptional({ description: '售价（元）' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  price?: number;

  @ApiPropertyOptional({ description: '所属校区ID' })
  @IsOptional()
  @IsUUID()
  campusId?: string;

  @ApiPropertyOptional({ description: '是否为通用包（全校区可用）' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isUniversal?: boolean;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isActive?: boolean;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class QueryHourPackageDto extends PaginationDto {
  @ApiPropertyOptional({ description: '课时包名称（模糊查询）' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '校区ID' })
  @IsOptional()
  @IsUUID()
  campusId?: string;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isActive?: boolean;

  @ApiPropertyOptional({ description: '是否为通用包' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isUniversal?: boolean;
}

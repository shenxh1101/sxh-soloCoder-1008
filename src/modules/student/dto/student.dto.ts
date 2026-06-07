import { IsString, IsNotEmpty, IsEnum, IsOptional, IsEmail, Matches, IsNumber, Min, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RegistrationSource } from '../../../common/enums/source.enum';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class CreateStudentDto {
  @ApiProperty({ description: '学员姓名' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: '性别', enum: ['male', 'female', 'other'] })
  @IsOptional()
  @IsEnum(['male', 'female', 'other'])
  gender?: string;

  @ApiPropertyOptional({ description: '出生日期' })
  @IsOptional()
  birthday?: Date;

  @ApiProperty({ description: '手机号' })
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  phone: string;

  @ApiPropertyOptional({ description: '备用手机号' })
  @IsOptional()
  backupPhone?: string;

  @ApiPropertyOptional({ description: '微信' })
  @IsOptional()
  wechat?: string;

  @ApiPropertyOptional({ description: '邮箱' })
  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string;

  @ApiPropertyOptional({ description: '紧急联系人' })
  @IsOptional()
  emergencyContact?: string;

  @ApiPropertyOptional({ description: '紧急联系电话' })
  @IsOptional()
  emergencyPhone?: string;

  @ApiPropertyOptional({ description: '标签数组', type: [String] })
  @IsOptional()
  @IsArray()
  tags?: string[];

  @ApiProperty({ description: '报名来源', enum: RegistrationSource })
  @IsEnum(RegistrationSource)
  source: RegistrationSource;

  @ApiPropertyOptional({ description: '所属校区' })
  @IsOptional()
  campus?: string;

  @ApiPropertyOptional({ description: '地址' })
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  remark?: string;

  @ApiPropertyOptional({ description: '总课时', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  totalHours?: number;
}

export class UpdateStudentDto {
  @ApiPropertyOptional({ description: '学员姓名' })
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: '性别', enum: ['male', 'female', 'other'] })
  @IsOptional()
  @IsEnum(['male', 'female', 'other'])
  gender?: string;

  @ApiPropertyOptional({ description: '出生日期' })
  @IsOptional()
  birthday?: Date;

  @ApiPropertyOptional({ description: '手机号' })
  @IsOptional()
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  phone?: string;

  @ApiPropertyOptional({ description: '备用手机号' })
  @IsOptional()
  backupPhone?: string;

  @ApiPropertyOptional({ description: '微信' })
  @IsOptional()
  wechat?: string;

  @ApiPropertyOptional({ description: '邮箱' })
  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string;

  @ApiPropertyOptional({ description: '紧急联系人' })
  @IsOptional()
  emergencyContact?: string;

  @ApiPropertyOptional({ description: '紧急联系电话' })
  @IsOptional()
  emergencyPhone?: string;

  @ApiPropertyOptional({ description: '标签数组', type: [String] })
  @IsOptional()
  @IsArray()
  tags?: string[];

  @ApiPropertyOptional({ description: '报名来源', enum: RegistrationSource })
  @IsOptional()
  @IsEnum(RegistrationSource)
  source?: RegistrationSource;

  @ApiPropertyOptional({ description: '所属校区' })
  @IsOptional()
  campus?: string;

  @ApiPropertyOptional({ description: '地址' })
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  remark?: string;

  @ApiPropertyOptional({ description: '总课时' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  totalHours?: number;

  @ApiPropertyOptional({ description: '欠费金额' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  arrearsAmount?: number;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  isActive?: boolean;
}

export class QueryStudentDto extends PaginationDto {
  @ApiPropertyOptional({ description: '学员姓名' })
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: '手机号' })
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ description: '标签' })
  @IsOptional()
  tag?: string;

  @ApiPropertyOptional({ description: '报名来源', enum: RegistrationSource })
  @IsOptional()
  @IsEnum(RegistrationSource)
  source?: RegistrationSource;

  @ApiPropertyOptional({ description: '所属校区' })
  @IsOptional()
  campus?: string;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  isActive?: boolean;
}

export class RechargeHoursDto {
  @ApiProperty({ description: '充值课时' })
  @Type(() => Number)
  @IsNumber()
  @Min(0.5)
  hours: number;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  remark?: string;
}

export class PurchasePackageDto {
  @ApiProperty({ description: '课时包ID' })
  @IsString()
  @IsNotEmpty()
  packageId: string;

  @ApiPropertyOptional({ description: '订单金额（元），不传则使用课时包价格' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount?: number;

  @ApiPropertyOptional({ description: '优惠金额（元）', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discountAmount?: number;

  @ApiPropertyOptional({ description: '支付方式', default: 'cash' })
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @ApiPropertyOptional({ description: '支付流水号' })
  @IsOptional()
  @IsString()
  transactionId?: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

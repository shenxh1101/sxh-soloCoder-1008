import { IsOptional, IsEnum, IsUUID, IsNumber, IsString, IsDateString, Min, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '../../../common/enums/order-status.enum';
import { PaymentStatus } from '../../../common/enums/payment-status.enum';
import { PaginationDto, PaginatedResponseDto } from '../../../common/dto/pagination.dto';

export class CreateHourOrderDto {
  @ApiProperty({ description: '学员ID' })
  @IsUUID()
  @IsNotEmpty()
  studentId: string;

  @ApiProperty({ description: '课时包ID', required: false })
  @IsOptional()
  @IsUUID()
  packageId?: string;

  @ApiProperty({ description: '购买课时数' })
  @IsNumber()
  @Min(0)
  hours: number;

  @ApiProperty({ description: '赠送课时数', required: false, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  bonusHours?: number;

  @ApiProperty({ description: '订单金额（元）' })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiProperty({ description: '优惠金额（元）', required: false, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountAmount?: number;

  @ApiProperty({ description: '实付金额（元）' })
  @IsNumber()
  @Min(0)
  paidAmount: number;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class UpdateHourOrderDto {
  @ApiProperty({ description: '购买课时数', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  hours?: number;

  @ApiProperty({ description: '赠送课时数', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  bonusHours?: number;

  @ApiProperty({ description: '订单金额（元）', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @ApiProperty({ description: '优惠金额（元）', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountAmount?: number;

  @ApiProperty({ description: '实付金额（元）', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  paidAmount?: number;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class QueryHourOrderDto extends PaginationDto {
  @ApiPropertyOptional({ description: '学员ID' })
  @IsOptional()
  @IsUUID()
  studentId?: string;

  @ApiPropertyOptional({ description: '订单状态', enum: OrderStatus })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiPropertyOptional({ description: '支付状态', enum: PaymentStatus })
  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;

  @ApiPropertyOptional({ description: '开始日期 YYYY-MM-DD' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: '结束日期 YYYY-MM-DD' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class PayOrderDto {
  @ApiProperty({ description: '支付方式' })
  @IsString()
  @IsNotEmpty()
  paymentMethod: string;

  @ApiProperty({ description: '支付流水号', required: false })
  @IsOptional()
  @IsString()
  transactionId?: string;

  @ApiProperty({ description: '支付时间', required: false })
  @IsOptional()
  @IsDateString()
  paidAt?: string;
}

export type PaginatedHourOrderDto = PaginatedResponseDto<any>;

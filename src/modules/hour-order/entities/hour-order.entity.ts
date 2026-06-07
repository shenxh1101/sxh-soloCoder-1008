import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '../../../common/enums/order-status.enum';
import { PaymentStatus } from '../../../common/enums/payment-status.enum';
import { Student } from '../../student/entities/student.entity';
import { HourPackage } from '../../hour-package/entities/hour-package.entity';
import { User } from '../../auth/entities/user.entity';

@Entity('hour_orders')
@Index(['studentId', 'createdAt'])
@Index(['orderNo'], { unique: true })
@Index(['status', 'createdAt'])
export class HourOrder {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '订单号' })
  @Column({ length: 50, unique: true })
  orderNo: string;

  @ApiProperty({ description: '学员ID' })
  @Column({ type: 'uuid' })
  studentId: string;

  @ApiProperty({ description: '学员', type: () => Student })
  @ManyToOne(() => Student)
  @JoinColumn({ name: 'studentId' })
  student: Student;

  @ApiProperty({ description: '课时包ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  packageId?: string;

  @ApiProperty({ description: '课时包', type: () => HourPackage, required: false })
  @ManyToOne(() => HourPackage, { nullable: true })
  @JoinColumn({ name: 'packageId' })
  hourPackage?: HourPackage;

  @ApiProperty({ description: '课时包名称（冗余）', required: false })
  @Column({ length: 100, nullable: true })
  packageName?: string;

  @ApiProperty({ description: '购买课时数' })
  @Column({ type: 'decimal', precision: 10, scale: 1 })
  hours: number;

  @ApiProperty({ description: '赠送课时数', default: 0 })
  @Column({ type: 'decimal', precision: 10, scale: 1, default: 0 })
  bonusHours: number;

  @ApiProperty({ description: '总课时数' })
  @Column({ type: 'decimal', precision: 10, scale: 1 })
  totalHours: number;

  @ApiProperty({ description: '订单金额（元）' })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @ApiProperty({ description: '优惠金额（元）', default: 0 })
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discountAmount: number;

  @ApiProperty({ description: '实付金额（元）' })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  paidAmount: number;

  @ApiProperty({ description: '订单状态', enum: OrderStatus })
  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  status: OrderStatus;

  @ApiProperty({ description: '支付状态', enum: PaymentStatus })
  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.UNPAID,
  })
  paymentStatus: PaymentStatus;

  @ApiProperty({ description: '支付时间', required: false })
  @Column({ type: 'datetime', nullable: true })
  paidAt?: Date;

  @ApiProperty({ description: '支付方式', required: false })
  @Column({ length: 50, nullable: true })
  paymentMethod?: string;

  @ApiProperty({ description: '支付流水号', required: false })
  @Column({ length: 100, nullable: true })
  transactionId?: string;

  @ApiProperty({ description: '操作人ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  operatorId?: string;

  @ApiProperty({ description: '操作人', type: () => User, required: false })
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'operatorId' })
  operator?: User;

  @ApiProperty({ description: '关联的课时变动记录ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  hourTransactionId?: string;

  @ApiProperty({ description: '备注', required: false })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;
}

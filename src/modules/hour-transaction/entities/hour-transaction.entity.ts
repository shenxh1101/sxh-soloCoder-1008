import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { HourTransactionType } from '../../../common/enums/hour-transaction-type.enum';
import { Student } from '../../student/entities/student.entity';
import { Booking } from '../../schedule/entities/booking.entity';
import { User } from '../../auth/entities/user.entity';

@Entity('hour_transactions')
@Index(['studentId', 'createdAt'])
@Index(['type', 'createdAt'])
export class HourTransaction {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '学员ID' })
  @Column({ type: 'uuid' })
  studentId: string;

  @ApiProperty({ description: '学员', type: () => Student })
  @ManyToOne(() => Student)
  @JoinColumn({ name: 'studentId' })
  student: Student;

  @ApiProperty({ description: '预约ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  bookingId?: string;

  @ApiProperty({ description: '预约记录', type: () => Booking, required: false })
  @ManyToOne(() => Booking, { nullable: true })
  @JoinColumn({ name: 'bookingId' })
  booking?: Booking;

  @ApiProperty({ description: '变动类型', enum: HourTransactionType })
  @Column({
    type: 'enum',
    enum: HourTransactionType,
  })
  type: HourTransactionType;

  @ApiProperty({ description: '变动课时数（正数增加，负数减少）' })
  @Column({ type: 'decimal', precision: 10, scale: 1 })
  hours: number;

  @ApiProperty({ description: '变动前剩余课时' })
  @Column({ type: 'decimal', precision: 10, scale: 1, default: 0 })
  balanceBefore: number;

  @ApiProperty({ description: '变动后剩余课时' })
  @Column({ type: 'decimal', precision: 10, scale: 1, default: 0 })
  balanceAfter: number;

  @ApiProperty({ description: '变动原因', required: false })
  @Column({ type: 'text', nullable: true })
  reason?: string;

  @ApiProperty({ description: '操作人ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  operatorId?: string;

  @ApiProperty({ description: '操作人', type: () => User, required: false })
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'operatorId' })
  operator?: User;

  @ApiProperty({ description: '关联的课程名称（冗余）', required: false })
  @Column({ length: 100, nullable: true })
  courseName?: string;

  @ApiProperty({ description: '关联的上课时间（冗余）', required: false })
  @Column({ type: 'datetime', nullable: true })
  classTime?: Date;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;
}

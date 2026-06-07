import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { ArrearsEventStatus } from '../../../common/enums/arrears-event-status.enum';
import { ArrearsEventType } from '../../../common/enums/arrears-event-type.enum';
import { Student } from '../../student/entities/student.entity';
import { User } from '../../auth/entities/user.entity';

@Entity('arrears_events')
@Index(['studentId', 'createdAt'])
@Index(['status', 'createdAt'])
export class ArrearsEvent {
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

  @ApiProperty({ description: '事件类型', enum: ArrearsEventType })
  @Column({
    type: 'enum',
    enum: ArrearsEventType,
  })
  type: ArrearsEventType;

  @ApiProperty({ description: '事件状态', enum: ArrearsEventStatus })
  @Column({
    type: 'enum',
    enum: ArrearsEventStatus,
    default: ArrearsEventStatus.PENDING,
  })
  status: ArrearsEventStatus;

  @ApiProperty({ description: '欠费金额（元）', required: false })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  arrearsAmount?: number;

  @ApiProperty({ description: '所需课时', required: false })
  @Column({ type: 'decimal', precision: 10, scale: 1, nullable: true })
  requiredHours?: number;

  @ApiProperty({ description: '当前剩余课时', required: false })
  @Column({ type: 'decimal', precision: 10, scale: 1, nullable: true })
  currentBalance?: number;

  @ApiProperty({ description: '差额课时', required: false })
  @Column({ type: 'decimal', precision: 10, scale: 1, nullable: true })
  deficitHours?: number;

  @ApiProperty({ description: '关联的通知ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  notificationId?: string;

  @ApiProperty({ description: '关联的预约ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  bookingId?: string;

  @ApiProperty({ description: '关联的排课ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  scheduleId?: string;

  @ApiProperty({ description: '处理人ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  handledById?: string;

  @ApiProperty({ description: '处理人', type: () => User, required: false })
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'handledById' })
  handledBy?: User;

  @ApiProperty({ description: '处理时间', required: false })
  @Column({ type: 'datetime', nullable: true })
  handledAt?: Date;

  @ApiProperty({ description: '处理备注', required: false })
  @Column({ type: 'text', nullable: true })
  handleRemark?: string;

  @ApiProperty({ description: '关联的订单ID（充值后自动关联）', required: false })
  @Column({ type: 'uuid', nullable: true })
  relatedOrderId?: string;

  @ApiProperty({ description: '事件描述', required: false })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;
}

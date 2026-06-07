import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Student } from '../../student/entities/student.entity';
import { ScheduleClass } from './schedule.entity';
import { BookingStatus } from '../../../common/enums/booking-status.enum';

@Entity('bookings')
@Index(['studentId', 'scheduleId'])
@Index(['scheduleId', 'status'])
@Index(['studentId', 'status'])
export class Booking {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '学员ID' })
  @Column({ type: 'uuid' })
  studentId: string;

  @ApiProperty({ description: '学员信息', type: () => Student })
  @ManyToOne(() => Student)
  @JoinColumn({ name: 'studentId' })
  student: Student;

  @ApiProperty({ description: '排课ID' })
  @Column({ type: 'uuid' })
  scheduleId: string;

  @ApiProperty({ description: '排课信息', type: () => ScheduleClass })
  @ManyToOne(() => ScheduleClass)
  @JoinColumn({ name: 'scheduleId' })
  schedule: ScheduleClass;

  @ApiProperty({ description: '预约状态', enum: BookingStatus })
  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.CONFIRMED,
  })
  status: BookingStatus;

  @ApiProperty({ description: '候补顺序号' })
  @Column({ nullable: true })
  waitlistPosition: number;

  @ApiProperty({ description: '消耗课时' })
  @Column({ type: 'decimal', precision: 10, scale: 1, default: 1 })
  consumedHours: number;

  @ApiProperty({ description: '请假原因', required: false })
  @Column({ type: 'text', nullable: true })
  leaveReason: string;

  @ApiProperty({ description: '取消原因', required: false })
  @Column({ type: 'text', nullable: true })
  cancelReason: string;

  @ApiProperty({ description: '原排课ID(调课用)', required: false })
  @Column({ type: 'uuid', nullable: true })
  originalScheduleId: string;

  @ApiProperty({ description: '调课原因', required: false })
  @Column({ type: 'text', nullable: true })
  rescheduleReason: string;

  @ApiProperty({ description: '签到时间', required: false })
  @Column({ type: 'datetime', nullable: true })
  checkInTime: Date;

  @ApiProperty({ description: '课后备注', required: false })
  @Column({ type: 'text', nullable: true })
  afterClassNote: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;
}

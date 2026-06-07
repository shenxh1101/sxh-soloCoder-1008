import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Student } from '../../student/entities/student.entity';
import { ScheduleClass } from '../../schedule/entities/schedule.entity';
import { NotificationType } from '../../../common/enums/notification-type.enum';

@Entity('notifications')
@Index(['studentId', 'isRead'])
@Index(['type'])
export class Notification {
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

  @ApiProperty({ description: '排课ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  scheduleId: string;

  @ApiProperty({ description: '排课信息', type: () => ScheduleClass, required: false })
  @ManyToOne(() => ScheduleClass)
  @JoinColumn({ name: 'scheduleId' })
  schedule: ScheduleClass;

  @ApiProperty({ description: '通知类型', enum: NotificationType })
  @Column({
    type: 'enum',
    enum: NotificationType,
  })
  type: NotificationType;

  @ApiProperty({ description: '通知标题' })
  @Column({ length: 200 })
  title: string;

  @ApiProperty({ description: '通知内容' })
  @Column({ type: 'text' })
  content: string;

  @ApiProperty({ description: '是否已读' })
  @Column({ default: false })
  isRead: boolean;

  @ApiProperty({ description: '已读时间', required: false })
  @Column({ type: 'datetime', nullable: true })
  readAt: Date;

  @ApiProperty({ description: '发送渠道', required: false })
  @Column({ length: 50, nullable: true })
  channel: string;

  @ApiProperty({ description: '发送状态' })
  @Column({ default: 'pending' })
  sendStatus: string;

  @ApiProperty({ description: '发送时间', required: false })
  @Column({ type: 'datetime', nullable: true })
  sentAt: Date;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;
}

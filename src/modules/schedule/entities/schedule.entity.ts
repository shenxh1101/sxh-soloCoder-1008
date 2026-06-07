import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Course } from '../../course/entities/course.entity';
import { User } from '../../auth/entities/user.entity';
import { Booking } from './booking.entity';

@Entity('schedules')
@Index(['courseId', 'startTime'])
@Index(['teacherId', 'startTime'])
export class ScheduleClass {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '课程ID' })
  @Column({ type: 'uuid' })
  courseId: string;

  @ApiProperty({ description: '课程信息', type: () => Course })
  @ManyToOne(() => Course)
  @JoinColumn({ name: 'courseId' })
  course: Course;

  @ApiProperty({ description: '任课老师ID' })
  @Column({ type: 'uuid' })
  teacherId: string;

  @ApiProperty({ description: '任课老师', type: () => User })
  @ManyToOne(() => User)
  @JoinColumn({ name: 'teacherId' })
  teacher: User;

  @ApiProperty({ description: '上课开始时间' })
  @Column({ type: 'datetime' })
  startTime: Date;

  @ApiProperty({ description: '上课结束时间' })
  @Column({ type: 'datetime' })
  endTime: Date;

  @ApiProperty({ description: '班级容量' })
  @Column()
  capacity: number;

  @ApiProperty({ description: '已预约人数' })
  @Column({ default: 0 })
  bookedCount: number;

  @ApiProperty({ description: '候补人数' })
  @Column({ default: 0 })
  waitlistCount: number;

  @ApiProperty({ description: '教室', required: false })
  @Column({ length: 100, nullable: true })
  classroom: string;

  @ApiProperty({ description: '所属校区' })
  @Column({ length: 100, nullable: true })
  campus: string;

  @ApiProperty({ description: '备注', required: false })
  @Column({ type: 'text', nullable: true })
  remark: string;

  @ApiProperty({ description: '是否已取消' })
  @Column({ default: false })
  isCancelled: boolean;

  @ApiProperty({ description: '是否已完成' })
  @Column({ default: false })
  isCompleted: boolean;

  @OneToMany(() => Booking, booking => booking.schedule)
  bookings: Booking[];

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;
}

import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CourseType } from '../../../common/enums/course-type.enum';
import { User } from '../../auth/entities/user.entity';
import { ScheduleClass } from '../../schedule/entities/schedule.entity';

@Entity('courses')
export class Course {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '课程名称' })
  @Column({ length: 100 })
  name: string;

  @ApiProperty({ description: '课程简介', required: false })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ description: '班型', enum: CourseType })
  @Column({
    type: 'enum',
    enum: CourseType,
    default: CourseType.SMALL_GROUP,
  })
  type: CourseType;

  @ApiProperty({ description: '单课时长(分钟)', default: 60 })
  @Column({ default: 60 })
  duration: number;

  @ApiProperty({ description: '班级容量' })
  @Column({ default: 10 })
  capacity: number;

  @ApiProperty({ description: '课时单价(元)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;

  @ApiProperty({ description: '所属校区', required: false })
  @Column({ length: 100, nullable: true })
  campus: string;

  @ApiProperty({ description: '教室', required: false })
  @Column({ length: 100, nullable: true })
  classroom: string;

  @ApiProperty({ description: '任课老师ID' })
  @Column({ type: 'uuid' })
  teacherId: string;

  @ApiProperty({ description: '任课老师', type: () => User })
  @ManyToOne(() => User)
  @JoinColumn({ name: 'teacherId' })
  teacher: User;

  @ApiProperty({ description: '助教老师ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  assistantId: string;

  @ApiProperty({ description: '可预约时间配置(JSON数组)', example: '[{"dayOfWeek": 1, "startTime": "09:00", "endTime": "11:00"}]' })
  @Column({ type: 'json', nullable: true })
  availableTimes: any;

  @ApiProperty({ description: '最多提前预约天数', default: 7 })
  @Column({ default: 7 })
  maxAdvanceDays: number;

  @ApiProperty({ description: '最少提前预约小时', default: 24 })
  @Column({ default: 24 })
  minAdvanceHours: number;

  @ApiProperty({ description: '取消预约提前小时', default: 12 })
  @Column({ default: 12 })
  cancelAdvanceHours: number;

  @ApiProperty({ description: '上课提醒提前小时', default: 24 })
  @Column({ default: 24 })
  reminderAdvanceHours: number;

  @ApiProperty({ description: '课程标签', required: false })
  @Column({ type: 'text', nullable: true })
  tags: string;

  @ApiProperty({ description: '是否启用' })
  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => ScheduleClass, schedule => schedule.course)
  schedules: ScheduleClass[];

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;
}

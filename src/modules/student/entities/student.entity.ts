import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { RegistrationSource } from '../../../common/enums/source.enum';
import { Booking } from '../../schedule/entities/booking.entity';

@Entity('students')
@Index(['phone'])
export class Student {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '学员姓名' })
  @Column({ length: 50 })
  name: string;

  @ApiProperty({ description: '性别', required: false })
  @Column({ type: 'enum', enum: ['male', 'female', 'other'], nullable: true })
  gender: string;

  @ApiProperty({ description: '出生日期', required: false })
  @Column({ type: 'date', nullable: true })
  birthday: Date;

  @ApiProperty({ description: '手机号' })
  @Column({ length: 20 })
  phone: string;

  @ApiProperty({ description: '备用手机号', required: false })
  @Column({ length: 20, nullable: true })
  backupPhone: string;

  @ApiProperty({ description: '微信', required: false })
  @Column({ length: 50, nullable: true })
  wechat: string;

  @ApiProperty({ description: '邮箱', required: false })
  @Column({ length: 100, nullable: true })
  email: string;

  @ApiProperty({ description: '紧急联系人', required: false })
  @Column({ length: 50, nullable: true })
  emergencyContact: string;

  @ApiProperty({ description: '紧急联系电话', required: false })
  @Column({ length: 20, nullable: true })
  emergencyPhone: string;

  @ApiProperty({ description: '标签(逗号分隔)', required: false })
  @Column({ type: 'text', nullable: true })
  tags: string;

  @ApiProperty({ description: '报名来源', enum: RegistrationSource })
  @Column({
    type: 'enum',
    enum: RegistrationSource,
    default: RegistrationSource.OTHER,
  })
  source: RegistrationSource;

  @ApiProperty({ description: '所属校区', required: false })
  @Column({ length: 100, nullable: true })
  campus: string;

  @ApiProperty({ description: '地址', required: false })
  @Column({ type: 'text', nullable: true })
  address: string;

  @ApiProperty({ description: '备注', required: false })
  @Column({ type: 'text', nullable: true })
  remark: string;

  @ApiProperty({ description: '总课时' })
  @Column({ type: 'decimal', precision: 10, scale: 1, default: 0 })
  totalHours: number;

  @ApiProperty({ description: '已消耗课时' })
  @Column({ type: 'decimal', precision: 10, scale: 1, default: 0 })
  consumedHours: number;

  @ApiProperty({ description: '剩余课时' })
  @Column({ type: 'decimal', precision: 10, scale: 1, default: 0 })
  remainingHours: number;

  @ApiProperty({ description: '欠费金额' })
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  arrearsAmount: number;

  @ApiProperty({ description: '是否启用' })
  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Booking, booking => booking.student)
  bookings: Booking[];

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;
}

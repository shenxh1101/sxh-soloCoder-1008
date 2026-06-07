import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('campuses')
export class Campus {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '校区名称' })
  @Column({ length: 100, unique: true })
  name: string;

  @ApiProperty({ description: '校区地址', required: false })
  @Column({ length: 255, nullable: true })
  address?: string;

  @ApiProperty({ description: '联系电话', required: false })
  @Column({ length: 20, nullable: true })
  phone?: string;

  @ApiProperty({ description: '上课默认提醒提前小时', default: 24 })
  @Column({ default: 24 })
  defaultReminderAdvanceHours: number;

  @ApiProperty({ description: '低余额阈值（课时）', default: 5 })
  @Column({ default: 5 })
  lowBalanceThreshold: number;

  @ApiProperty({ description: '是否启用' })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: '备注', required: false })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;
}

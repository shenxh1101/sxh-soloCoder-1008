import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Campus } from '../../campus/entities/campus.entity';

@Entity('hour_packages')
export class HourPackage {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '课时包名称' })
  @Column({ length: 100 })
  name: string;

  @ApiProperty({ description: '购买课时数' })
  @Column({ type: 'decimal', precision: 10, scale: 1 })
  hours: number;

  @ApiProperty({ description: '赠送课时数', default: 0 })
  @Column({ type: 'decimal', precision: 10, scale: 1, default: 0 })
  bonusHours: number;

  @ApiProperty({ description: '总课时数（购买+赠送）' })
  @Column({ type: 'decimal', precision: 10, scale: 1 })
  totalHours: number;

  @ApiProperty({ description: '售价（元）' })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @ApiProperty({ description: '所属校区ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  campusId?: string;

  @ApiProperty({ description: '所属校区', type: () => Campus, required: false })
  @ManyToOne(() => Campus, { nullable: true })
  @JoinColumn({ name: 'campusId' })
  campus?: Campus;

  @ApiProperty({ description: '是否为通用包（全校区可用）', default: false })
  @Column({ default: false })
  isUniversal: boolean;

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

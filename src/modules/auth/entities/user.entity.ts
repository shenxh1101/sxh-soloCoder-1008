import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Role } from '../../../common/enums/role.enum';
import { ApiProperty } from '@nestjs/swagger';
import { ScheduleClass } from '../../schedule/entities/schedule.entity';

@Entity('users')
export class User {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '用户名' })
  @Column({ unique: true, length: 50 })
  username: string;

  @ApiProperty({ description: '密码(加密存储)' })
  @Column()
  password: string;

  @ApiProperty({ description: '真实姓名' })
  @Column({ length: 50 })
  name: string;

  @ApiProperty({ description: '手机号' })
  @Column({ length: 20, nullable: true })
  phone: string;

  @ApiProperty({ description: '邮箱' })
  @Column({ length: 100, nullable: true })
  email: string;

  @ApiProperty({ enum: Role, description: '角色' })
  @Column({
    type: 'enum',
    enum: Role,
    default: Role.STAFF,
  })
  role: Role;

  @ApiProperty({ description: '所属校区' })
  @Column({ length: 100, nullable: true })
  campus: string;

  @ApiProperty({ description: '是否启用' })
  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => ScheduleClass, schedule => schedule.teacher)
  schedules: ScheduleClass[];

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;
}

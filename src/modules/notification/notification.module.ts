import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { Notification } from './entities/notification.entity';
import { StudentModule } from '../student/student.module';
import { ScheduleClassModule } from '../schedule/schedule.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification]),
    StudentModule,
    forwardRef(() => ScheduleClassModule),
  ],
  controllers: [NotificationController],
  providers: [NotificationService],
  exports: [NotificationService, TypeOrmModule],
})
export class NotificationModule {}

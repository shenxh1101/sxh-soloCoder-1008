import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleService } from './schedule.service';
import { ScheduleController } from './schedule.controller';
import { ScheduleClass } from './entities/schedule.entity';
import { Booking } from './entities/booking.entity';
import { CourseModule } from '../course/course.module';
import { StudentModule } from '../student/student.module';
import { NotificationModule } from '../notification/notification.module';
import { HourTransactionModule } from '../hour-transaction/hour-transaction.module';
import { ArrearsEventModule } from '../arrears-event/arrears-event.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ScheduleClass, Booking]),
    CourseModule,
    StudentModule,
    forwardRef(() => NotificationModule),
    HourTransactionModule,
    forwardRef(() => ArrearsEventModule),
  ],
  controllers: [ScheduleController],
  providers: [ScheduleService],
  exports: [ScheduleService, TypeOrmModule],
})
export class ScheduleClassModule {}

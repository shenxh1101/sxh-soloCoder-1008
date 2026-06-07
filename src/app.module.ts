import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { databaseConfig } from './config/database.config';

import { AuthModule } from './modules/auth/auth.module';
import { StudentModule } from './modules/student/student.module';
import { CourseModule } from './modules/course/course.module';
import { ScheduleClassModule } from './modules/schedule/schedule.module';
import { NotificationModule } from './modules/notification/notification.module';
import { StatisticsModule } from './modules/statistics/statistics.module';
import { HourTransactionModule } from './modules/hour-transaction/hour-transaction.module';
import { CampusModule } from './modules/campus/campus.module';
import { HourPackageModule } from './modules/hour-package/hour-package.module';
import { HourOrderModule } from './modules/hour-order/hour-order.module';
import { ArrearsEventModule } from './modules/arrears-event/arrears-event.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseConfig),
    ScheduleModule.forRoot(),
    AuthModule,
    StudentModule,
    CourseModule,
    ScheduleClassModule,
    NotificationModule,
    StatisticsModule,
    HourTransactionModule,
    CampusModule,
    HourPackageModule,
    HourOrderModule,
    ArrearsEventModule,
  ],
})
export class AppModule {}

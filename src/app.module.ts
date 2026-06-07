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
  ],
})
export class AppModule {}

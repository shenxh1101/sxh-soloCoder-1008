import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StatisticsService } from './statistics.service';
import { StatisticsController } from './statistics.controller';
import { ScheduleClassModule } from '../schedule/schedule.module';
import { StudentModule } from '../student/student.module';
import { CourseModule } from '../course/course.module';
import { AuthModule } from '../auth/auth.module';
import { ArrearsEventModule } from '../arrears-event/arrears-event.module';
import { ArrearsEvent } from '../arrears-event/entities/arrears-event.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ArrearsEvent]),
    ScheduleClassModule,
    StudentModule,
    CourseModule,
    AuthModule,
    forwardRef(() => ArrearsEventModule),
  ],
  controllers: [StatisticsController],
  providers: [StatisticsService],
  exports: [StatisticsService],
})
export class StatisticsModule {}

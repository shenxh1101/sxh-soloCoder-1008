import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArrearsEventService } from './arrears-event.service';
import { ArrearsEventController } from './arrears-event.controller';
import { ArrearsEvent } from './entities/arrears-event.entity';
import { StudentModule } from '../student/student.module';
import { NotificationModule } from '../notification/notification.module';
import { ScheduleClassModule } from '../schedule/schedule.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ArrearsEvent]),
    forwardRef(() => StudentModule),
    forwardRef(() => NotificationModule),
    forwardRef(() => ScheduleClassModule),
  ],
  controllers: [ArrearsEventController],
  providers: [ArrearsEventService],
  exports: [ArrearsEventService, TypeOrmModule],
})
export class ArrearsEventModule {}

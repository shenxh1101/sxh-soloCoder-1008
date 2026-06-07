import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HourOrderService } from './hour-order.service';
import { HourOrderController } from './hour-order.controller';
import { HourOrder } from './entities/hour-order.entity';
import { StudentModule } from '../student/student.module';
import { HourPackageModule } from '../hour-package/hour-package.module';
import { HourTransactionModule } from '../hour-transaction/hour-transaction.module';
import { ArrearsEventModule } from '../arrears-event/arrears-event.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([HourOrder]),
    StudentModule,
    HourPackageModule,
    HourTransactionModule,
    ArrearsEventModule,
  ],
  controllers: [HourOrderController],
  providers: [HourOrderService],
  exports: [HourOrderService, TypeOrmModule],
})
export class HourOrderModule {}

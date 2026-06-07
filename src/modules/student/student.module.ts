import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentService } from './student.service';
import { StudentController } from './student.controller';
import { Student } from './entities/student.entity';
import { HourPackage } from '../hour-package/entities/hour-package.entity';
import { HourTransactionModule } from '../hour-transaction/hour-transaction.module';
import { HourPackageModule } from '../hour-package/hour-package.module';
import { HourOrderModule } from '../hour-order/hour-order.module';
import { ArrearsEventModule } from '../arrears-event/arrears-event.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Student, HourPackage]),
    HourTransactionModule,
    HourPackageModule,
    forwardRef(() => HourOrderModule),
    forwardRef(() => ArrearsEventModule),
  ],
  controllers: [StudentController],
  providers: [StudentService],
  exports: [StudentService, TypeOrmModule],
})
export class StudentModule {}

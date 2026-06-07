import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HourTransactionService } from './hour-transaction.service';
import { HourTransactionController } from './hour-transaction.controller';
import { HourTransaction } from './entities/hour-transaction.entity';
import { Student } from '../student/entities/student.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([HourTransaction, Student]),
  ],
  controllers: [HourTransactionController],
  providers: [HourTransactionService],
  exports: [HourTransactionService, TypeOrmModule],
})
export class HourTransactionModule {}

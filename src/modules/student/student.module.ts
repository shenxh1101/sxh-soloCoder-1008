import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentService } from './student.service';
import { StudentController } from './student.controller';
import { Student } from './entities/student.entity';
import { HourTransactionModule } from '../hour-transaction/hour-transaction.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Student]),
    HourTransactionModule,
  ],
  controllers: [StudentController],
  providers: [StudentService],
  exports: [StudentService, TypeOrmModule],
})
export class StudentModule {}

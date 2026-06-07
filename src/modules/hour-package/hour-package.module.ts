import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HourPackageService } from './hour-package.service';
import { HourPackageController } from './hour-package.controller';
import { HourPackage } from './entities/hour-package.entity';

@Module({
  imports: [TypeOrmModule.forFeature([HourPackage])],
  controllers: [HourPackageController],
  providers: [HourPackageService],
  exports: [HourPackageService, TypeOrmModule],
})
export class HourPackageModule {}

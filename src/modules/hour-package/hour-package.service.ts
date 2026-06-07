import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { HourPackage } from './entities/hour-package.entity';
import {
  CreateHourPackageDto,
  UpdateHourPackageDto,
  QueryHourPackageDto,
} from './dto/hour-package.dto';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';

@Injectable()
export class HourPackageService {
  constructor(
    @InjectRepository(HourPackage)
    private hourPackageRepository: Repository<HourPackage>,
  ) {}

  async create(createDto: CreateHourPackageDto): Promise<HourPackage> {
    const totalHours = Number(createDto.hours) + Number(createDto.bonusHours || 0);

    const hourPackage = this.hourPackageRepository.create({
      ...createDto,
      totalHours,
    });

    return this.hourPackageRepository.save(hourPackage);
  }

  async findAll(
    query: QueryHourPackageDto,
  ): Promise<PaginatedResponseDto<HourPackage>> {
    const { page, pageSize, name, campusId, isActive, isUniversal } = query;

    const where: any = {};

    if (name) {
      where.name = Like(`%${name}%`);
    }

    if (campusId !== undefined) {
      where.campusId = campusId;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (isUniversal !== undefined) {
      where.isUniversal = isUniversal;
    }

    const [data, total] = await this.hourPackageRepository.findAndCount({
      where,
      relations: ['campus'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(id: string): Promise<HourPackage> {
    const hourPackage = await this.hourPackageRepository.findOne({
      where: { id },
      relations: ['campus'],
    });

    if (!hourPackage) {
      throw new NotFoundException('课时包不存在');
    }

    return hourPackage;
  }

  async update(
    id: string,
    updateDto: UpdateHourPackageDto,
  ): Promise<HourPackage> {
    const hourPackage = await this.findOne(id);

    let { totalHours } = hourPackage;
    if (updateDto.hours !== undefined || updateDto.bonusHours !== undefined) {
      const hours = updateDto.hours !== undefined ? Number(updateDto.hours) : Number(hourPackage.hours);
      const bonusHours = updateDto.bonusHours !== undefined ? Number(updateDto.bonusHours) : Number(hourPackage.bonusHours);
      totalHours = hours + bonusHours;
    }

    const updated = this.hourPackageRepository.merge(hourPackage, {
      ...updateDto,
      totalHours,
    });

    return this.hourPackageRepository.save(updated);
  }

  async remove(id: string): Promise<void> {
    const hourPackage = await this.findOne(id);
    await this.hourPackageRepository.remove(hourPackage);
  }
}

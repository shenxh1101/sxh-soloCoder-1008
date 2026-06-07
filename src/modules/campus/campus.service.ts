import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campus } from './entities/campus.entity';
import { CreateCampusDto, UpdateCampusDto, QueryCampusDto } from './dto/campus.dto';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';

@Injectable()
export class CampusService {
  constructor(
    @InjectRepository(Campus)
    private campusRepository: Repository<Campus>,
  ) {}

  async create(createCampusDto: CreateCampusDto): Promise<Campus> {
    const existing = await this.campusRepository.findOne({
      where: { name: createCampusDto.name },
    });

    if (existing) {
      throw new BadRequestException('校区名称已存在');
    }

    const campus = this.campusRepository.create(createCampusDto);
    return this.campusRepository.save(campus);
  }

  async findAll(query: QueryCampusDto): Promise<PaginatedResponseDto<Campus>> {
    const { page, pageSize, name, isActive } = query;

    const queryBuilder = this.campusRepository.createQueryBuilder('campus');

    if (name) {
      queryBuilder.andWhere('campus.name LIKE :name', { name: `%${name}%` });
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('campus.isActive = :isActive', { isActive });
    }

    queryBuilder.orderBy('campus.createdAt', 'DESC');

    const [data, total] = await queryBuilder
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(id: string): Promise<Campus> {
    const campus = await this.campusRepository.findOne({
      where: { id },
    });

    if (!campus) {
      throw new NotFoundException('校区不存在');
    }

    return campus;
  }

  async findByName(name: string): Promise<Campus | null> {
    return this.campusRepository.findOne({
      where: { name },
    });
  }

  async update(id: string, updateCampusDto: UpdateCampusDto): Promise<Campus> {
    const campus = await this.campusRepository.findOne({ where: { id } });

    if (!campus) {
      throw new NotFoundException('校区不存在');
    }

    if (updateCampusDto.name && updateCampusDto.name !== campus.name) {
      const existing = await this.campusRepository.findOne({
        where: { name: updateCampusDto.name },
      });

      if (existing) {
        throw new BadRequestException('校区名称已存在');
      }
    }

    await this.campusRepository.update(id, updateCampusDto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const campus = await this.campusRepository.findOne({ where: { id } });

    if (!campus) {
      throw new NotFoundException('校区不存在');
    }

    await this.campusRepository.update(id, { isActive: false });
  }
}

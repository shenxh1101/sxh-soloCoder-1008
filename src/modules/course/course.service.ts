import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './entities/course.entity';
import { User } from '../auth/entities/user.entity';
import { CreateCourseDto, UpdateCourseDto, QueryCourseDto } from './dto/course.dto';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { Role } from '../../common/enums/role.enum';

@Injectable()
export class CourseService {
  constructor(
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createCourseDto: CreateCourseDto): Promise<Course> {
    const teacher = await this.userRepository.findOne({
      where: { id: createCourseDto.teacherId, isActive: true },
    });

    if (!teacher) {
      throw new BadRequestException('任课老师不存在或未启用');
    }

    if (teacher.role !== Role.TEACHER && teacher.role !== Role.ADMIN) {
      throw new BadRequestException('该用户不是老师角色');
    }

    if (createCourseDto.assistantId) {
      const assistant = await this.userRepository.findOne({
        where: { id: createCourseDto.assistantId, isActive: true },
      });
      if (!assistant) {
        throw new BadRequestException('助教老师不存在或未启用');
      }
    }

    const tags = createCourseDto.tags ? createCourseDto.tags.join(',') : null;

    const course = this.courseRepository.create({
      ...createCourseDto,
      tags,
    });

    return this.courseRepository.save(course);
  }

  async findAll(query: QueryCourseDto): Promise<PaginatedResponseDto<Course>> {
    const { page, pageSize, name, type, teacherId, campus, tag, isActive } = query;
    
    const queryBuilder = this.courseRepository.createQueryBuilder('course')
      .leftJoinAndSelect('course.teacher', 'teacher')
      .select([
        'course.id',
        'course.name',
        'course.description',
        'course.type',
        'course.duration',
        'course.capacity',
        'course.price',
        'course.campus',
        'course.classroom',
        'course.teacherId',
        'course.assistantId',
        'course.availableTimes',
        'course.maxAdvanceDays',
        'course.minAdvanceHours',
        'course.cancelAdvanceHours',
        'course.tags',
        'course.isActive',
        'course.createdAt',
        'course.updatedAt',
        'teacher.id',
        'teacher.name',
        'teacher.phone',
      ]);

    if (name) {
      queryBuilder.andWhere('course.name LIKE :name', { name: `%${name}%` });
    }

    if (type) {
      queryBuilder.andWhere('course.type = :type', { type });
    }

    if (teacherId) {
      queryBuilder.andWhere('course.teacherId = :teacherId', { teacherId });
    }

    if (campus) {
      queryBuilder.andWhere('course.campus = :campus', { campus });
    }

    if (tag) {
      queryBuilder.andWhere('course.tags LIKE :tag', { tag: `%${tag}%` });
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('course.isActive = :isActive', { isActive });
    }

    queryBuilder.orderBy('course.createdAt', 'DESC');

    const [data, total] = await queryBuilder
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    const result = data.map(course => ({
      ...course,
      tags: course.tags ? course.tags.split(',').filter(Boolean) : [],
    }));

    return {
      data: result as any,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(id: string): Promise<Course> {
    const course = await this.courseRepository.findOne({
      where: { id },
      relations: ['teacher'],
    });
    
    if (!course) {
      throw new NotFoundException('课程不存在');
    }

    return {
      ...course,
      tags: course.tags ? course.tags.split(',').filter(Boolean) : [],
    } as any;
  }

  async update(id: string, updateCourseDto: UpdateCourseDto): Promise<Course> {
    const course = await this.courseRepository.findOne({ where: { id } });
    
    if (!course) {
      throw new NotFoundException('课程不存在');
    }

    if (updateCourseDto.teacherId && updateCourseDto.teacherId !== course.teacherId) {
      const teacher = await this.userRepository.findOne({
        where: { id: updateCourseDto.teacherId, isActive: true },
      });
      if (!teacher) {
        throw new BadRequestException('任课老师不存在或未启用');
      }
      if (teacher.role !== Role.TEACHER && teacher.role !== Role.ADMIN) {
        throw new BadRequestException('该用户不是老师角色');
      }
    }

    if (updateCourseDto.assistantId && updateCourseDto.assistantId !== course.assistantId) {
      const assistant = await this.userRepository.findOne({
        where: { id: updateCourseDto.assistantId, isActive: true },
      });
      if (!assistant) {
        throw new BadRequestException('助教老师不存在或未启用');
      }
    }

    let tags = course.tags;
    if (updateCourseDto.tags !== undefined) {
      tags = updateCourseDto.tags ? updateCourseDto.tags.join(',') : null;
    }

    await this.courseRepository.update(id, {
      ...updateCourseDto,
      tags,
    });

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const result = await this.courseRepository.delete(id);
    
    if (result.affected === 0) {
      throw new NotFoundException('课程不存在');
    }
  }

  async getTeachers(): Promise<User[]> {
    return this.userRepository.find({
      where: [
        { role: Role.TEACHER, isActive: true },
        { role: Role.ADMIN, isActive: true },
      ],
      select: ['id', 'name', 'phone', 'email', 'campus'],
    });
  }

  async getCourseTags(): Promise<string[]> {
    const courses = await this.courseRepository
      .createQueryBuilder('course')
      .select('course.tags')
      .where('course.tags IS NOT NULL')
      .andWhere('course.tags != :empty', { empty: '' })
      .getMany();

    const tagSet = new Set<string>();
    courses.forEach(course => {
      if (course.tags) {
        course.tags.split(',').filter(Boolean).forEach(tag => tagSet.add(tag.trim()));
      }
    });

    return Array.from(tagSet).sort();
  }

  async getCampuses(): Promise<string[]> {
    const result = await this.courseRepository
      .createQueryBuilder('course')
      .select('DISTINCT course.campus')
      .where('course.campus IS NOT NULL')
      .andWhere('course.campus != :empty', { empty: '' })
      .getRawMany();

    return result.map(r => r.course_campus).sort();
  }
}

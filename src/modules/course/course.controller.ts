import { Controller, Get, Post, Body, Put, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CourseService } from './course.service';
import { CreateCourseDto, UpdateCourseDto, QueryCourseDto } from './dto/course.dto';
import { Course } from './entities/course.entity';
import { User } from '../auth/entities/user.entity';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('课程管理')
@Controller('courses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Post()
  @ApiOperation({ summary: '创建课程' })
  @ApiResponse({ status: 201, type: Course })
  @Roles(Role.ADMIN)
  async create(@Body() createCourseDto: CreateCourseDto): Promise<Course> {
    return this.courseService.create(createCourseDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询课程列表' })
  @ApiResponse({ status: 200 })
  async findAll(@Query() query: QueryCourseDto): Promise<PaginatedResponseDto<Course>> {
    return this.courseService.findAll(query);
  }

  @Get('teachers')
  @ApiOperation({ summary: '获取所有老师列表' })
  @ApiResponse({ status: 200, type: [User] })
  async getTeachers(): Promise<User[]> {
    return this.courseService.getTeachers();
  }

  @Get('tags')
  @ApiOperation({ summary: '获取所有课程标签' })
  @ApiResponse({ status: 200, type: [String] })
  async getTags(): Promise<string[]> {
    return this.courseService.getCourseTags();
  }

  @Get('campuses')
  @ApiOperation({ summary: '获取所有校区列表' })
  @ApiResponse({ status: 200, type: [String] })
  async getCampuses(): Promise<string[]> {
    return this.courseService.getCampuses();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取课程详情' })
  @ApiResponse({ status: 200, type: Course })
  async findOne(@Param('id') id: string): Promise<Course> {
    return this.courseService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新课程信息' })
  @ApiResponse({ status: 200, type: Course })
  @Roles(Role.ADMIN)
  async update(@Param('id') id: string, @Body() updateCourseDto: UpdateCourseDto): Promise<Course> {
    return this.courseService.update(id, updateCourseDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除课程' })
  @Roles(Role.ADMIN)
  async remove(@Param('id') id: string): Promise<void> {
    return this.courseService.remove(id);
  }
}

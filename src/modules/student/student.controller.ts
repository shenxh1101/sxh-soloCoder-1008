import { Controller, Get, Post, Body, Put, Param, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { StudentService } from './student.service';
import { CreateStudentDto, UpdateStudentDto, QueryStudentDto, RechargeHoursDto, PurchasePackageDto } from './dto/student.dto';
import { Student } from './entities/student.entity';
import { HourOrder } from '../hour-order/entities/hour-order.entity';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('学员管理')
@Controller('students')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post()
  @ApiOperation({ summary: '创建学员档案' })
  @ApiResponse({ status: 201, type: Student })
  async create(@Body() createStudentDto: CreateStudentDto): Promise<Student> {
    return this.studentService.create(createStudentDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询学员列表' })
  @ApiResponse({ status: 200 })
  async findAll(@Query() query: QueryStudentDto): Promise<PaginatedResponseDto<Student>> {
    return this.studentService.findAll(query);
  }

  @Get('tags')
  @ApiOperation({ summary: '获取所有学员标签' })
  @ApiResponse({ status: 200, type: [String] })
  async getTags(): Promise<string[]> {
    return this.studentService.getStudentTags();
  }

  @Get('arrears')
  @ApiOperation({ summary: '获取欠费学员列表' })
  @ApiResponse({ status: 200, type: [Student] })
  async getArrears(@Query('campus') campus?: string): Promise<Student[]> {
    return this.studentService.getStudentsWithArrears(campus);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取学员详情' })
  @ApiResponse({ status: 200, type: Student })
  async findOne(@Param('id') id: string): Promise<Student> {
    return this.studentService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新学员信息' })
  @ApiResponse({ status: 200, type: Student })
  async update(@Param('id') id: string, @Body() updateStudentDto: UpdateStudentDto): Promise<Student> {
    return this.studentService.update(id, updateStudentDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '停用学员（软删除）' })
  @Roles(Role.ADMIN)
  async remove(@Param('id') id: string): Promise<void> {
    return this.studentService.remove(id);
  }

  @Post(':id/activate')
  @ApiOperation({ summary: '启用学员' })
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiResponse({ status: 200, type: Student })
  async activate(@Param('id') id: string): Promise<Student> {
    return this.studentService.activate(id);
  }

  @Post(':id/recharge')
  @ApiOperation({ summary: '学员课时充值' })
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiResponse({ status: 200, type: Student })
  async recharge(
    @Param('id') id: string,
    @Body() rechargeDto: RechargeHoursDto,
    @Request() req: any,
  ): Promise<Student> {
    return this.studentService.rechargeHours(id, rechargeDto);
  }

  @Post(':id/purchase-package')
  @ApiOperation({ summary: '学员购买课时包' })
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiResponse({ status: 200, type: HourOrder })
  async purchasePackage(
    @Param('id') id: string,
    @Body() purchaseDto: PurchasePackageDto,
    @Request() req: any,
  ): Promise<HourOrder> {
    const operatorId = req.user?.id;
    return this.studentService.purchasePackage(id, purchaseDto, operatorId);
  }
}

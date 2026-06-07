import { Controller, Get, Post, Body, Put, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CampusService } from './campus.service';
import { CreateCampusDto, UpdateCampusDto, QueryCampusDto } from './dto/campus.dto';
import { Campus } from './entities/campus.entity';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('校区管理')
@Controller('api/campuses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
export class CampusController {
  constructor(private readonly campusService: CampusService) {}

  @Post()
  @ApiOperation({ summary: '创建校区' })
  @ApiResponse({ status: 201, type: Campus })
  @Roles(Role.ADMIN)
  async create(@Body() createCampusDto: CreateCampusDto): Promise<Campus> {
    return this.campusService.create(createCampusDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询校区列表' })
  @ApiResponse({ status: 200 })
  async findAll(@Query() query: QueryCampusDto): Promise<PaginatedResponseDto<Campus>> {
    return this.campusService.findAll(query);
  }

  @Get('name/:name')
  @ApiOperation({ summary: '根据名称查询校区' })
  @ApiResponse({ status: 200, type: Campus })
  async findByName(@Param('name') name: string): Promise<Campus | null> {
    return this.campusService.findByName(name);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取校区详情' })
  @ApiResponse({ status: 200, type: Campus })
  async findOne(@Param('id') id: string): Promise<Campus> {
    return this.campusService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新校区信息' })
  @ApiResponse({ status: 200, type: Campus })
  @Roles(Role.ADMIN)
  async update(@Param('id') id: string, @Body() updateCampusDto: UpdateCampusDto): Promise<Campus> {
    return this.campusService.update(id, updateCampusDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除校区（软删除）' })
  @Roles(Role.ADMIN)
  async remove(@Param('id') id: string): Promise<void> {
    return this.campusService.remove(id);
  }
}

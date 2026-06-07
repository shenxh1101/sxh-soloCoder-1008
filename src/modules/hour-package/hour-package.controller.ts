import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Put,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { HourPackageService } from './hour-package.service';
import {
  CreateHourPackageDto,
  UpdateHourPackageDto,
  QueryHourPackageDto,
} from './dto/hour-package.dto';
import { HourPackage } from './entities/hour-package.entity';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('课时包管理')
@Controller('api/hour-packages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class HourPackageController {
  constructor(private readonly hourPackageService: HourPackageService) {}

  @Post()
  @ApiOperation({ summary: '创建课时包' })
  @ApiResponse({ status: 201, type: HourPackage })
  @Roles(Role.ADMIN)
  async create(
    @Body() createDto: CreateHourPackageDto,
  ): Promise<HourPackage> {
    return this.hourPackageService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询课时包列表' })
  @ApiResponse({ status: 200 })
  @Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
  async findAll(
    @Query() query: QueryHourPackageDto,
  ): Promise<PaginatedResponseDto<HourPackage>> {
    return this.hourPackageService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取课时包详情' })
  @ApiResponse({ status: 200, type: HourPackage })
  @Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
  async findOne(@Param('id') id: string): Promise<HourPackage> {
    return this.hourPackageService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新课时包' })
  @ApiResponse({ status: 200, type: HourPackage })
  @Roles(Role.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateHourPackageDto,
  ): Promise<HourPackage> {
    return this.hourPackageService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除课时包' })
  @ApiResponse({ status: 204, description: '删除成功' })
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    return this.hourPackageService.remove(id);
  }
}

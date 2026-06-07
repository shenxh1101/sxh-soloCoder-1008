import { Controller, Get, Post, Body, Put, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { ArrearsEventService } from './arrears-event.service';
import {
  CreateArrearsEventDto,
  UpdateArrearsEventDto,
  QueryArrearsEventDto,
  ArrearsStatsDto,
} from './dto/arrears-event.dto';
import { ArrearsEvent } from './entities/arrears-event.entity';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('欠费事件管理')
@Controller('api/arrears-events')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
export class ArrearsEventController {
  constructor(private readonly arrearsEventService: ArrearsEventService) {}

  @Post()
  @ApiOperation({ summary: '创建欠费事件' })
  @ApiResponse({ status: 201, type: ArrearsEvent })
  @Roles(Role.ADMIN, Role.STAFF)
  async create(@Body() createDto: CreateArrearsEventDto): Promise<ArrearsEvent> {
    return this.arrearsEventService.createEvent(createDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询欠费事件列表' })
  @ApiResponse({ status: 200 })
  async findAll(@Query() query: QueryArrearsEventDto): Promise<PaginatedResponseDto<ArrearsEvent>> {
    return this.arrearsEventService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ summary: '获取欠费统计' })
  @ApiResponse({ status: 200, type: ArrearsStatsDto })
  async getStats(): Promise<ArrearsStatsDto> {
    return this.arrearsEventService.getStats();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取欠费事件详情' })
  @ApiResponse({ status: 200, type: ArrearsEvent })
  async findOne(@Param('id') id: string): Promise<ArrearsEvent> {
    return this.arrearsEventService.findOne(id);
  }

  @Put(':id/status')
  @ApiOperation({ summary: '更新事件状态' })
  @ApiResponse({ status: 200, type: ArrearsEvent })
  @Roles(Role.ADMIN, Role.STAFF)
  async updateStatus(
    @Param('id') id: string,
    @Body() updateDto: UpdateArrearsEventDto,
  ): Promise<ArrearsEvent> {
    return this.arrearsEventService.updateStatus(id, updateDto);
  }

  @Post('student/:studentId/resolve')
  @ApiOperation({ summary: '批量解决学员欠费' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        relatedOrderId: { type: 'string', description: '关联的订单ID' },
        handledById: { type: 'string', description: '处理人ID', nullable: true },
        remark: { type: 'string', description: '处理备注', nullable: true },
      },
      required: ['relatedOrderId'],
    },
  })
  @Roles(Role.ADMIN, Role.STAFF)
  async resolveStudentArrears(
    @Param('studentId') studentId: string,
    @Body() body: { relatedOrderId: string; handledById?: string; remark?: string },
  ): Promise<void> {
    return this.arrearsEventService.resolveStudentArrears(
      studentId,
      body.relatedOrderId,
      body.handledById,
      body.remark,
    );
  }
}

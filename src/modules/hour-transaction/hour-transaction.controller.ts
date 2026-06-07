import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { HourTransactionService } from './hour-transaction.service';
import {
  QueryHourTransactionDto,
  CreateHourTransactionDto,
  HourTransactionStatsDto,
} from './dto/hour-transaction.dto';
import { HourTransaction } from './entities/hour-transaction.entity';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('课时变动记录')
@Controller('hour-transactions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
export class HourTransactionController {
  constructor(private readonly transactionService: HourTransactionService) {}

  @Post()
  @ApiOperation({ summary: '手动创建课时变动记录' })
  @ApiResponse({ status: 201, type: HourTransaction })
  @Roles(Role.ADMIN, Role.STAFF)
  async create(
    @Body() createDto: CreateHourTransactionDto,
  ): Promise<HourTransaction> {
    return this.transactionService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询课时变动记录' })
  @ApiResponse({ status: 200 })
  async findAll(
    @Query() query: QueryHourTransactionDto,
  ): Promise<PaginatedResponseDto<HourTransaction>> {
    return this.transactionService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ summary: '获取课时变动统计' })
  @ApiResponse({ status: 200, type: HourTransactionStatsDto })
  async getStats(
    @Query() query: QueryHourTransactionDto,
  ): Promise<HourTransactionStatsDto> {
    return this.transactionService.getStats(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取课时变动详情' })
  @ApiResponse({ status: 200, type: HourTransaction })
  async findOne(@Param('id') id: string): Promise<HourTransaction> {
    return this.transactionService.findOne(id);
  }

  @Get('student/:studentId')
  @ApiOperation({ summary: '获取某个学员的课时变动记录' })
  @ApiResponse({ status: 200 })
  async getStudentTransactions(
    @Param('studentId') studentId: string,
    @Query() query: QueryHourTransactionDto,
  ): Promise<PaginatedResponseDto<HourTransaction>> {
    return this.transactionService.getStudentTransactions(studentId, query);
  }
}

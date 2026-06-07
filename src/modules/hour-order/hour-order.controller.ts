import { Controller, Get, Post, Body, Param, Query, Put, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { HourOrderService } from './hour-order.service';
import {
  CreateHourOrderDto,
  UpdateHourOrderDto,
  QueryHourOrderDto,
  PayOrderDto,
} from './dto/hour-order.dto';
import { HourOrder } from './entities/hour-order.entity';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('课时订单')
@Controller('hour-orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class HourOrderController {
  constructor(private readonly hourOrderService: HourOrderService) {}

  @Post()
  @ApiOperation({ summary: '创建订单' })
  @ApiResponse({ status: 201, type: HourOrder })
  @Roles(Role.ADMIN, Role.STAFF)
  async create(
    @Body() createDto: CreateHourOrderDto,
    @Request() req: any,
  ): Promise<HourOrder> {
    const operatorId = req.user?.id;
    return this.hourOrderService.createOrder(createDto, operatorId);
  }

  @Get()
  @ApiOperation({ summary: '分页查询订单' })
  @ApiResponse({ status: 200 })
  @Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
  async findAll(
    @Query() query: QueryHourOrderDto,
  ): Promise<PaginatedResponseDto<HourOrder>> {
    return this.hourOrderService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取订单详情' })
  @ApiResponse({ status: 200, type: HourOrder })
  @Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
  async findOne(@Param('id') id: string): Promise<HourOrder> {
    return this.hourOrderService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新订单' })
  @ApiResponse({ status: 200, type: HourOrder })
  @Roles(Role.ADMIN, Role.STAFF)
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateHourOrderDto,
    @Request() req: any,
  ): Promise<HourOrder> {
    const operatorId = req.user?.id;
    return this.hourOrderService.update(id, updateDto, operatorId);
  }

  @Post(':id/pay')
  @ApiOperation({ summary: '支付订单' })
  @ApiResponse({ status: 200, type: HourOrder })
  @Roles(Role.ADMIN, Role.STAFF)
  async pay(
    @Param('id') id: string,
    @Body() payDto: PayOrderDto,
    @Request() req: any,
  ): Promise<HourOrder> {
    const operatorId = req.user?.id;
    return this.hourOrderService.payOrder(id, payDto, operatorId);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: '取消订单' })
  @ApiResponse({ status: 200, type: HourOrder })
  @Roles(Role.ADMIN, Role.STAFF)
  async cancel(
    @Param('id') id: string,
    @Request() req: any,
  ): Promise<HourOrder> {
    const operatorId = req.user?.id;
    return this.hourOrderService.cancelOrder(id, operatorId);
  }

  @Post(':id/refund')
  @ApiOperation({ summary: '退款订单' })
  @ApiResponse({ status: 200, type: HourOrder })
  @Roles(Role.ADMIN, Role.STAFF)
  async refund(
    @Param('id') id: string,
    @Request() req: any,
  ): Promise<HourOrder> {
    const operatorId = req.user?.id;
    return this.hourOrderService.refundOrder(id, operatorId);
  }
}

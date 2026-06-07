import { Controller, Get, Post, Body, Put, Param, Delete, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ScheduleService } from './schedule.service';
import {
  CreateScheduleDto,
  UpdateScheduleDto,
  QueryScheduleDto,
  SlotInfoDto,
  CreateBookingDto,
  CancelBookingDto,
  LeaveBookingDto,
  RescheduleBookingDto,
  QueryBookingDto,
  CheckInDto,
  MarkAbsentDto,
  WaitlistBookingDto,
} from './dto/schedule.dto';
import { ScheduleClass } from './entities/schedule.entity';
import { Booking } from './entities/booking.entity';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('排课管理')
@Controller('schedules')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  @Post()
  @ApiOperation({ summary: '创建排课' })
  @ApiResponse({ status: 201, type: ScheduleClass })
  @Roles(Role.ADMIN, Role.STAFF)
  async create(@Body() createScheduleDto: CreateScheduleDto): Promise<ScheduleClass> {
    return this.scheduleService.create(createScheduleDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询排课列表' })
  @ApiResponse({ status: 200 })
  @Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
  async findAll(@Query() query: QueryScheduleDto): Promise<PaginatedResponseDto<ScheduleClass>> {
    return this.scheduleService.findAll(query);
  }

  @Get('slots')
  @ApiOperation({ summary: '查询可预约空位' })
  @ApiResponse({ status: 200, type: [SlotInfoDto] })
  async getAvailableSlots(@Query() query: QueryScheduleDto): Promise<SlotInfoDto[]> {
    return this.scheduleService.getAvailableSlots(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取排课详情' })
  @ApiResponse({ status: 200, type: ScheduleClass })
  @Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
  async findOne(@Param('id') id: string): Promise<ScheduleClass> {
    return this.scheduleService.findOne(id);
  }

  @Get(':id/bookings')
  @ApiOperation({ summary: '获取排课的所有预约' })
  @ApiResponse({ status: 200, type: [Booking] })
  @Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
  async getBookingsBySchedule(@Param('id') id: string): Promise<Booking[]> {
    return this.scheduleService.getBookingsBySchedule(id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新排课信息' })
  @ApiResponse({ status: 200, type: ScheduleClass })
  @Roles(Role.ADMIN, Role.STAFF)
  async update(@Param('id') id: string, @Body() updateScheduleDto: UpdateScheduleDto): Promise<ScheduleClass> {
    return this.scheduleService.update(id, updateScheduleDto);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: '取消排课' })
  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN)
  async cancelSchedule(@Param('id') id: string): Promise<void> {
    return this.scheduleService.cancel(id);
  }

  @Post('bookings')
  @ApiOperation({ summary: '提交预约' })
  @ApiResponse({ status: 201, type: Booking })
  async createBooking(@Body() createBookingDto: CreateBookingDto): Promise<Booking> {
    return this.scheduleService.createBooking(createBookingDto);
  }

  @Post('bookings/waitlist')
  @ApiOperation({ summary: '添加候补' })
  @ApiResponse({ status: 201, type: Booking })
  async addToWaitlist(@Body() waitlistDto: WaitlistBookingDto): Promise<Booking> {
    return this.scheduleService.addToWaitlist(waitlistDto);
  }

  @Post('bookings/:id/cancel')
  @ApiOperation({ summary: '取消预约' })
  @HttpCode(HttpStatus.OK)
  async cancelBooking(
    @Param('id') id: string,
    @Body() cancelDto: CancelBookingDto,
  ): Promise<void> {
    return this.scheduleService.cancelBooking(id, cancelDto);
  }

  @Post('bookings/:id/leave')
  @ApiOperation({ summary: '预约请假' })
  @HttpCode(HttpStatus.OK)
  async leaveBooking(
    @Param('id') id: string,
    @Body() leaveDto: LeaveBookingDto,
  ): Promise<void> {
    return this.scheduleService.leaveBooking(id, leaveDto);
  }

  @Post('bookings/:id/reschedule')
  @ApiOperation({ summary: '预约调课' })
  @ApiResponse({ status: 200, type: Booking })
  async rescheduleBooking(
    @Param('id') id: string,
    @Body() rescheduleDto: RescheduleBookingDto,
  ): Promise<Booking> {
    return this.scheduleService.rescheduleBooking(id, rescheduleDto);
  }

  @Post('bookings/checkin')
  @ApiOperation({ summary: '批量签到' })
  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
  async checkIn(@Body() checkInDto: CheckInDto): Promise<void> {
    return this.scheduleService.checkIn(checkInDto);
  }

  @Post('bookings/absent')
  @ApiOperation({ summary: '批量标记缺勤' })
  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
  async markAbsent(@Body() markAbsentDto: MarkAbsentDto): Promise<void> {
    return this.scheduleService.markAbsent(markAbsentDto);
  }

  @Get('bookings/list')
  @ApiOperation({ summary: '分页查询预约列表' })
  @ApiResponse({ status: 200 })
  @Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
  async findAllBookings(@Query() query: QueryBookingDto): Promise<PaginatedResponseDto<Booking>> {
    return this.scheduleService.findAllBookings(query);
  }

  @Get('bookings/:id')
  @ApiOperation({ summary: '获取预约详情' })
  @ApiResponse({ status: 200, type: Booking })
  @Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
  async findBookingById(@Param('id') id: string): Promise<Booking> {
    return this.scheduleService.findBookingById(id);
  }
}

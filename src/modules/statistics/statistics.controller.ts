import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { StatisticsService } from './statistics.service';
import {
  StatisticsFilterDto,
  AttendanceStatsDto,
  TeacherHoursStatsDto,
  ClassOccupancyStatsDto,
  StudentHoursStatsDto,
  OverallStatsDto,
  TrendStatsDto,
  ArrearsStatsDto,
} from './dto/statistics.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('统计分析')
@Controller('statistics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.STAFF, Role.TEACHER)
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('attendance')
  @ApiOperation({ summary: '获取出勤统计（到课率、请假率）' })
  @ApiResponse({ status: 200, type: AttendanceStatsDto })
  async getAttendanceStats(
    @Query() filter: StatisticsFilterDto,
  ): Promise<AttendanceStatsDto> {
    return this.statisticsService.getAttendanceStats(filter);
  }

  @Get('teacher-hours')
  @ApiOperation({ summary: '获取老师课时统计' })
  @ApiResponse({ status: 200, type: [TeacherHoursStatsDto] })
  async getTeacherHoursStats(
    @Query() filter: StatisticsFilterDto,
  ): Promise<TeacherHoursStatsDto[]> {
    return this.statisticsService.getTeacherHoursStats(filter);
  }

  @Get('class-occupancy')
  @ApiOperation({ summary: '获取班级满员情况统计' })
  @ApiResponse({ status: 200, type: [ClassOccupancyStatsDto] })
  async getClassOccupancyStats(
    @Query() filter: StatisticsFilterDto,
  ): Promise<ClassOccupancyStatsDto[]> {
    return this.statisticsService.getClassOccupancyStats(filter);
  }

  @Get('student-hours')
  @ApiOperation({ summary: '获取学员课时消耗统计' })
  @ApiResponse({ status: 200, type: [StudentHoursStatsDto] })
  async getStudentHoursStats(
    @Query() filter: StatisticsFilterDto,
  ): Promise<StudentHoursStatsDto[]> {
    return this.statisticsService.getStudentHoursStats(filter);
  }

  @Get('overall')
  @ApiOperation({ summary: '获取综合统计数据' })
  @ApiResponse({ status: 200, type: OverallStatsDto })
  async getOverallStats(
    @Query() filter: StatisticsFilterDto,
  ): Promise<OverallStatsDto> {
    return this.statisticsService.getOverallStats(filter);
  }

  @Get('trend')
  @ApiOperation({ summary: '获取每日趋势统计' })
  @ApiResponse({ status: 200, type: [TrendStatsDto] })
  async getTrendStats(
    @Query() filter: StatisticsFilterDto,
  ): Promise<TrendStatsDto[]> {
    return this.statisticsService.getTrendStats(filter);
  }

  @Get('arrears')
  @ApiOperation({ summary: '获取欠费统计' })
  @ApiResponse({ status: 200, type: ArrearsStatsDto })
  async getArrearsStats(
    @Query() filter: StatisticsFilterDto,
  ): Promise<ArrearsStatsDto> {
    return this.statisticsService.getArrearsStats(filter);
  }
}

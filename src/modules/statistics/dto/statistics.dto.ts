import { IsOptional, IsEnum, IsDateString, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class StatisticsFilterDto {
  @ApiPropertyOptional({ description: '开始日期 YYYY-MM-DD' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: '结束日期 YYYY-MM-DD' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: '校区' })
  @IsOptional()
  campus?: string;

  @ApiPropertyOptional({ description: '课程ID' })
  @IsOptional()
  @IsUUID()
  courseId?: string;

  @ApiPropertyOptional({ description: '老师ID' })
  @IsOptional()
  @IsUUID()
  teacherId?: string;

  @ApiPropertyOptional({ description: '学员ID' })
  @IsOptional()
  @IsUUID()
  studentId?: string;
}

export class AttendanceStatsDto {
  @ApiPropertyOptional({ description: '总预约数' })
  totalBookings: number;

  @ApiPropertyOptional({ description: '出勤数（已签到）' })
  attendedCount: number;

  @ApiPropertyOptional({ description: '缺勤数' })
  absentCount: number;

  @ApiPropertyOptional({ description: '请假数' })
  leaveCount: number;

  @ApiPropertyOptional({ description: '已取消数' })
  cancelledCount: number;

  @ApiPropertyOptional({ description: '待上课数（已预约未签到）' })
  confirmedCount: number;

  @ApiPropertyOptional({ description: '到课率 %（出勤/（出勤+缺勤+请假））' })
  attendanceRate: number;

  @ApiPropertyOptional({ description: '请假率 %（请假/（出勤+缺勤+请假））' })
  leaveRate: number;

  @ApiPropertyOptional({ description: '缺勤率 %（缺勤/（出勤+缺勤+请假））' })
  absentRate: number;
}

export class TeacherHoursStatsDto {
  @ApiPropertyOptional({ description: '老师ID' })
  teacherId: string;

  @ApiPropertyOptional({ description: '老师姓名' })
  teacherName: string;

  @ApiPropertyOptional({ description: '上课次数' })
  classCount: number;

  @ApiPropertyOptional({ description: '总课时' })
  totalHours: number;

  @ApiPropertyOptional({ description: '所属校区' })
  campus: string;
}

export class ClassOccupancyStatsDto {
  @ApiPropertyOptional({ description: '排课ID' })
  scheduleId: string;

  @ApiPropertyOptional({ description: '课程名称' })
  courseName: string;

  @ApiPropertyOptional({ description: '上课时间' })
  classTime: Date;

  @ApiPropertyOptional({ description: '容量' })
  capacity: number;

  @ApiPropertyOptional({ description: '已预约数' })
  bookedCount: number;

  @ApiPropertyOptional({ description: '满员率 %' })
  occupancyRate: number;

  @ApiPropertyOptional({ description: '任课老师' })
  teacherName: string;

  @ApiPropertyOptional({ description: '校区' })
  campus: string;

  @ApiPropertyOptional({ description: '是否满员' })
  isFull: boolean;
}

export class StudentHoursStatsDto {
  @ApiPropertyOptional({ description: '学员ID' })
  studentId: string;

  @ApiPropertyOptional({ description: '学员姓名' })
  studentName: string;

  @ApiPropertyOptional({ description: '消耗课时' })
  consumedHours: number;

  @ApiPropertyOptional({ description: '上课次数' })
  classCount: number;

  @ApiPropertyOptional({ description: '剩余课时' })
  remainingHours: number;

  @ApiPropertyOptional({ description: '所属校区' })
  campus: string;
}

export class OverallStatsDto {
  @ApiPropertyOptional({ description: '出勤统计' })
  attendance: AttendanceStatsDto;

  @ApiPropertyOptional({ description: '老师课时统计' })
  teacherHours: TeacherHoursStatsDto[];

  @ApiPropertyOptional({ description: '班级满员统计' })
  classOccupancy: ClassOccupancyStatsDto[];

  @ApiPropertyOptional({ description: '学员课时消耗统计' })
  studentHours: StudentHoursStatsDto[];

  @ApiPropertyOptional({ description: '欠费统计' })
  arrears: ArrearsStatsDto;

  @ApiPropertyOptional({ description: '统计时间段' })
  period: {
    startDate: string;
    endDate: string;
    campus: string;
    courseId: string;
  };
}

export class TrendStatsDto {
  @ApiPropertyOptional({ description: '日期' })
  date: string;

  @ApiPropertyOptional({ description: '到课率 %' })
  attendanceRate: number;

  @ApiPropertyOptional({ description: '请假率 %' })
  leaveRate: number;

  @ApiPropertyOptional({ description: '预约数' })
  bookingCount: number;

  @ApiPropertyOptional({ description: '新增学员数' })
  newStudentCount: number;
}

export class ArrearsStatsDto {
  @ApiPropertyOptional({ description: '欠费事件总数' })
  totalCount: number;

  @ApiPropertyOptional({ description: '待处理数' })
  pendingCount: number;

  @ApiPropertyOptional({ description: '已联系数' })
  contactedCount: number;

  @ApiPropertyOptional({ description: '已解决数' })
  resolvedCount: number;

  @ApiPropertyOptional({ description: '待跟进欠费金额（元）' })
  totalArrearsAmount: number;

  @ApiPropertyOptional({ description: '欠费学员数' })
  arrearsStudentCount: number;
}

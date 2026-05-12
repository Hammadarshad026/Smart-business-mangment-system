import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RequestUser } from '../common/types/request-user.type';
import { MarkAttendanceDto } from './dto/mark-attendance.dto';
import { AttendanceService } from './attendance.service';

@UseGuards(JwtAuthGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('mark')
  mark(@CurrentUser() user: RequestUser, @Body() dto: MarkAttendanceDto) {
    return this.attendanceService.markAttendance(user.sub, dto);
  }

  @Get()
  findAll(@CurrentUser() user: RequestUser, @Query() query: ListQueryDto) {
    return this.attendanceService.findAll(query, user.role, user.sub);
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { AttendanceService } from '../attendance/attendance.service';
import { AttendanceQueryDto } from '../attendance/dto/attendance-query.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequestUser } from '../common/types/request-user.type';
import { LeavesService } from '../leaves/leaves.service';
import { ReviewLeaveDto } from '../leaves/dto/review-leave.dto';
import { CreateTaskDto } from '../tasks/dto/create-task.dto';
import { TasksService } from '../tasks/tasks.service';
import { CreateEmployeeDto } from '../users/dto/create-employee.dto';
import { UpdateEmployeeDto } from '../users/dto/update-employee.dto';
import { UsersService } from '../users/users.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly usersService: UsersService,
    private readonly tasksService: TasksService,
    private readonly attendanceService: AttendanceService,
    private readonly leavesService: LeavesService,
  ) {}

  @Post('create-employee')
  async createEmployee(@Body() dto: CreateEmployeeDto) {
    const employee = await this.usersService.createEmployee(dto);
    return {
      employee,
      credentials: {
        email: employee.email,
        temporaryPassword: dto.temporaryPassword,
      },
    };
  }

  @Get('employees')
  findEmployees(@Query() query: ListQueryDto) {
    return this.usersService.findAll(query, Role.EMPLOYEE);
  }

  @Get('employees/:id')
  findEmployee(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch('employees/:id')
  updateEmployee(@Param('id') id: string, @Body() dto: UpdateEmployeeDto) {
    return this.usersService.update(id, dto);
  }

  @Delete('employees/:id')
  removeEmployee(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @Post('create-task')
  createTask(@CurrentUser() user: RequestUser, @Body() dto: CreateTaskDto) {
    return this.tasksService.create(user.sub, dto);
  }

  @Get('attendance')
  getAttendance(@Query() query: AttendanceQueryDto) {
    return this.attendanceService.getDailyAttendance(query);
  }

  @Patch('leave/:id')
  reviewLeave(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
    @Body() dto: ReviewLeaveDto,
  ) {
    return this.leavesService.review(id, user.sub, dto);
  }
}

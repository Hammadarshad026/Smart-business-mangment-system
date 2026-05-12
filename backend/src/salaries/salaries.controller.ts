import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequestUser } from '../common/types/request-user.type';
import { CreateSalaryDto } from './dto/create-salary.dto';
import { SalariesService } from './salaries.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('salaries')
export class SalariesController {
  constructor(private readonly salariesService: SalariesService) {}

  @Roles(Role.ADMIN)
  @Post()
  create(@Body() dto: CreateSalaryDto) {
    return this.salariesService.create(dto);
  }

  @Get()
  findAll(@CurrentUser() user: RequestUser, @Query() query: ListQueryDto) {
    return this.salariesService.findAll(query, user.role, user.sub);
  }
}

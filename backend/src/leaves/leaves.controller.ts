import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequestUser } from '../common/types/request-user.type';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { ReviewLeaveDto } from './dto/review-leave.dto';
import { LeavesService } from './leaves.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('leaves')
export class LeavesController {
  constructor(private readonly leavesService: LeavesService) {}

  @Post()
  create(@CurrentUser() user: RequestUser, @Body() dto: CreateLeaveDto) {
    return this.leavesService.create(user.sub, dto);
  }

  @Get()
  findAll(@CurrentUser() user: RequestUser, @Query() query: ListQueryDto) {
    return this.leavesService.findAll(query, user.role, user.sub);
  }

  @Roles(Role.ADMIN, Role.MANAGER)
  @Patch(':id/review')
  review(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
    @Body() dto: ReviewLeaveDto,
  ) {
    return this.leavesService.review(id, user.sub, dto);
  }
}

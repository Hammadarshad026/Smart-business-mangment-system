import { BadRequestException, Injectable } from '@nestjs/common';
import { LeaveStatus, Role } from '@prisma/client';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { ReviewLeaveDto } from './dto/review-leave.dto';

@Injectable()
export class LeavesService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, dto: CreateLeaveDto) {
    return this.prisma.leaveRequest.create({
      data: {
        userId,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        reason: dto.reason,
      },
    });
  }

  async findAll(query: ListQueryDto, role: Role, userId: string) {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const where = role === Role.EMPLOYEE ? { userId } : {};

    const [items, total] = await this.prisma.$transaction([
      this.prisma.leaveRequest.findMany({
        where,
        include: { user: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.leaveRequest.count({ where }),
    ]);

    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  review(id: string, reviewerId: string, dto: ReviewLeaveDto) {
    if (dto.status === LeaveStatus.PENDING) {
      throw new BadRequestException(
        'Only APPROVED or REJECTED status are allowed for review',
      );
    }

    return this.prisma.leaveRequest.update({
      where: { id },
      data: {
        status: dto.status,
        reviewedBy: reviewerId,
        reviewedAt: new Date(),
        reviewNotes: dto.reviewNotes,
      },
    });
  }
}

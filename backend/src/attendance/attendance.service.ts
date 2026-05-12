import { Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { PrismaService } from '../prisma/prisma.service';
import { MarkAttendanceDto } from './dto/mark-attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  markAttendance(userId: string, dto: MarkAttendanceDto) {
    return this.prisma.attendance.upsert({
      where: {
        userId_date: {
          userId,
          date: new Date(dto.date),
        },
      },
      update: {
        checkIn: dto.checkIn ? new Date(dto.checkIn) : undefined,
        checkOut: dto.checkOut ? new Date(dto.checkOut) : undefined,
        status: dto.status,
        notes: dto.notes,
      },
      create: {
        userId,
        date: new Date(dto.date),
        checkIn: dto.checkIn ? new Date(dto.checkIn) : undefined,
        checkOut: dto.checkOut ? new Date(dto.checkOut) : undefined,
        status: dto.status,
        notes: dto.notes,
      },
    });
  }

  async findAll(query: ListQueryDto, role: Role, userId: string) {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const where = role === Role.EMPLOYEE ? { userId } : {};

    const [items, total] = await this.prisma.$transaction([
      this.prisma.attendance.findMany({
        where,
        include: { user: true },
        orderBy: { date: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.attendance.count({ where }),
    ]);

    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}

import { BadRequestException, Injectable } from '@nestjs/common';
import { AttendanceStatus, Role } from '@prisma/client';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  private getDayStart(value: Date) {
    const date = new Date(value);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  private getAttendanceStatus(checkIn: Date) {
    const lateThresholdHour = 9;
    return checkIn.getHours() >= lateThresholdHour
      ? AttendanceStatus.LATE
      : AttendanceStatus.PRESENT;
  }

  async checkIn(userId: string) {
    const now = new Date();
    const date = this.getDayStart(now);
    const existing = await this.prisma.attendance.findUnique({
      where: { userId_date: { userId, date } },
    });

    if (existing?.checkIn) {
      throw new BadRequestException('Check-in already recorded for today');
    }

    return this.prisma.attendance.upsert({
      where: {
        userId_date: {
          userId,
          date,
        },
      },
      update: {
        checkIn: now,
        status: this.getAttendanceStatus(now),
      },
      create: {
        userId,
        date,
        checkIn: now,
        status: this.getAttendanceStatus(now),
      },
    });
  }

  async checkOut(userId: string) {
    const now = new Date();
    const date = this.getDayStart(now);
    const existing = await this.prisma.attendance.findUnique({
      where: { userId_date: { userId, date } },
    });

    if (!existing?.checkIn) {
      throw new BadRequestException('Check-in is required before check-out');
    }

    if (existing.checkOut) {
      throw new BadRequestException('Check-out already recorded for today');
    }

    return this.prisma.attendance.update({
      where: { userId_date: { userId, date } },
      data: { checkOut: now },
    });
  }

  async findEmployeeAttendance(query: ListQueryDto, userId: string) {
    const { page, limit } = query;
    const skip = (page - 1) * limit;
    const where = { userId };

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

  async getDailyAttendance(query: ListQueryDto & { date?: string }) {
    const { page, limit, date: dateString } = query;
    const skip = (page - 1) * limit;
    const targetDate = this.getDayStart(dateString ? new Date(dateString) : new Date());

    const employeeWhere = {
      role: Role.EMPLOYEE,
      deletedAt: null,
      isActive: true,
    };

    const [employees, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where: employeeWhere,
        include: { employeeProfile: { include: { department: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.user.count({ where: employeeWhere }),
    ]);

    const attendanceRecords = await this.prisma.attendance.findMany({
      where: { date: targetDate, userId: { in: employees.map((user) => user.id) } },
      include: { user: true },
    });

    const recordMap = new Map(
      attendanceRecords.map((record) => [record.userId, record]),
    );

    const items = employees.map((employee) => {
      const record = recordMap.get(employee.id);
      if (record) {
        return record;
      }

      return {
        id: `absent-${employee.id}-${targetDate.toISOString()}`,
        userId: employee.id,
        date: targetDate,
        status: AttendanceStatus.ABSENT,
        checkIn: null,
        checkOut: null,
        notes: null,
        createdAt: targetDate,
        updatedAt: targetDate,
        user: employee,
      };
    });

    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardSummary() {
    const [
      totalEmployees,
      presentEmployees,
      absentEmployees,
      pendingLeaves,
      activeTasks,
    ] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null, isActive: true } }),
      this.prisma.attendance.count({
        where: {
          date: new Date(new Date().toDateString()),
          status: { in: ['PRESENT', 'LATE'] },
        },
      }),
      this.prisma.attendance.count({
        where: {
          date: new Date(new Date().toDateString()),
          status: 'ABSENT',
        },
      }),
      this.prisma.leaveRequest.count({ where: { status: 'PENDING' } }),
      this.prisma.task.count({
        where: { status: { in: ['TODO', 'IN_PROGRESS'] } },
      }),
    ]);

    const taskStatusBreakdown = await this.prisma.task.groupBy({
      by: ['status'],
      _count: {
        status: true,
      },
    });

    return {
      totalEmployees,
      presentEmployees,
      absentEmployees,
      pendingLeaves,
      activeTasks,
      taskStatusBreakdown,
    };
  }
}

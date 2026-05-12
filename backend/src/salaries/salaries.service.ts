import { Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSalaryDto } from './dto/create-salary.dto';

@Injectable()
export class SalariesService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateSalaryDto) {
    const netAmount = dto.baseAmount + dto.bonus - dto.deduction;

    return this.prisma.salary.upsert({
      where: {
        userId_month_year: {
          userId: dto.userId,
          month: dto.month,
          year: dto.year,
        },
      },
      update: {
        baseAmount: dto.baseAmount,
        bonus: dto.bonus,
        deduction: dto.deduction,
        netAmount,
      },
      create: {
        userId: dto.userId,
        month: dto.month,
        year: dto.year,
        baseAmount: dto.baseAmount,
        bonus: dto.bonus,
        deduction: dto.deduction,
        netAmount,
      },
    });
  }

  async findAll(query: ListQueryDto, role: Role, userId: string) {
    const { page, limit } = query;
    const skip = (page - 1) * limit;
    const where = role === Role.EMPLOYEE ? { userId } : {};

    const [items, total] = await this.prisma.$transaction([
      this.prisma.salary.findMany({
        where,
        include: { user: true },
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        skip,
        take: limit,
      }),
      this.prisma.salary.count({ where }),
    ]);

    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}

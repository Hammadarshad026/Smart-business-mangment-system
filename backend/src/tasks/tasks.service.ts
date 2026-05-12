import { ForbiddenException, Injectable } from '@nestjs/common';
import { Prisma, Role, TaskStatus } from '@prisma/client';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  create(creatorId: string, dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        assigneeId: dto.assigneeId,
        creatorId,
        departmentId: dto.departmentId,
        dueDate: new Date(dto.dueDate),
        priority: dto.priority,
      },
      include: { assignee: true, creator: true, department: true },
    });
  }

  async findAll(query: ListQueryDto, user: { sub: string; role: Role }) {
    const { page, limit, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.TaskWhereInput = {
      OR: search
        ? [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ]
        : undefined,
      assigneeId: user.role === Role.EMPLOYEE ? user.sub : undefined,
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.task.findMany({
        where,
        include: { assignee: true, creator: true, department: true },
        orderBy: [{ status: 'asc' }, { dueDate: 'asc' }],
        skip,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  update(id: string, dto: UpdateTaskDto) {
    return this.prisma.task.update({
      where: { id },
      data: {
        ...dto,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      },
      include: { assignee: true, creator: true, department: true },
    });
  }

  updateStatus(id: string, status: TaskStatus) {
    return this.prisma.task.update({ where: { id }, data: { status } });
  }

  async updateStatusForEmployee(id: string, employeeId: string, status: TaskStatus) {
    const task = await this.prisma.task.findUnique({ where: { id } });

    if (!task || task.assigneeId !== employeeId) {
      throw new ForbiddenException('Task update is not allowed');
    }

    return this.prisma.task.update({ where: { id }, data: { status } });
  }
}

import { BadRequestException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new BadRequestException('Email already exists');
    }

    const password = await bcrypt.hash(dto.password, 10);

    return this.prisma.user.create({
      data: {
        email: dto.email,
        password,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: dto.role,
        employeeProfile: {
          create: {
            dateOfJoining: new Date(),
            departmentId: dto.departmentId,
          },
        },
      },
      include: {
        employeeProfile: {
          include: {
            department: true,
          },
        },
      },
    });
  }

  async findAll(query: ListQueryDto) {
    const { page, limit, search, sortBy, sortOrder } = query;
    const skip = (page - 1) * limit;
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      OR: search
        ? [
            { email: { contains: search, mode: 'insensitive' } },
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
          ]
        : undefined,
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        include: {
          employeeProfile: {
            include: { department: true },
          },
        },
        skip,
        take: limit,
        orderBy: sortBy
          ? {
              [sortBy]: sortOrder === 'asc' ? 'asc' : 'desc',
            }
          : { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  findOne(id: string) {
    return this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      include: {
        employeeProfile: {
          include: { department: true },
        },
      },
    });
  }

  async update(id: string, dto: UpdateUserDto) {
    const data: Prisma.UserUpdateInput = {
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      role: dto.role,
      employeeProfile: dto.departmentId
        ? {
            upsert: {
              create: {
                departmentId: dto.departmentId,
                dateOfJoining: new Date(),
              },
              update: {
                departmentId: dto.departmentId,
              },
            },
          }
        : undefined,
    };

    if (dto.password) {
      data.password = await bcrypt.hash(dto.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data,
      include: {
        employeeProfile: {
          include: { department: true },
        },
      },
    });
  }

  remove(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });
  }

  async updateProfile(
    userId: string,
    data: { phone?: string; address?: string; profileImageUrl?: string },
  ) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { profileImageUrl: data.profileImageUrl },
    });

    return this.prisma.employeeProfile.upsert({
      where: { userId },
      update: {
        phone: data.phone,
        address: data.address,
      },
      create: {
        userId,
        dateOfJoining: new Date(),
        phone: data.phone,
        address: data.address,
      },
      include: {
        user: true,
        department: true,
      },
    });
  }
}

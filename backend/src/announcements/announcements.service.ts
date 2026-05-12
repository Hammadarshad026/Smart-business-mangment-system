import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';

@Injectable()
export class AnnouncementsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createdBy: string, dto: CreateAnnouncementDto) {
    const announcement = await this.prisma.announcement.create({
      data: {
        title: dto.title,
        content: dto.content,
        createdBy,
      },
    });

    const users = await this.prisma.user.findMany({
      where: { deletedAt: null, isActive: true },
      select: { id: true },
    });

    await this.prisma.notification.createMany({
      data: users.map((user) => ({
        userId: user.id,
        title: dto.title,
        message: dto.content,
      })),
    });

    return announcement;
  }

  findAll() {
    return this.prisma.announcement.findMany({
      include: { creator: true },
      orderBy: { publishedAt: 'desc' },
    });
  }
}

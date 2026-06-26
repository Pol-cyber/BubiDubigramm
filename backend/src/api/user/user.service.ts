import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from '@prisma/client';
import { PrismaService } from 'src/infra/prisma/prisma.service';

const PUBLIC_USER_SELECT = {
  id: true,
  username: true,
  email: true,
  isOnline: true,
  lastSeen: true,
} as const;

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  getCurrentUser(user: User) {
    const { password, ...safeUser } = user;
    return safeUser;
  }

  async searchByEmail(currentUserId: string, email: string) {
    const query = email.trim();

    if (query.length < 2) return [];

    return this.prisma.user.findMany({
      where: {
        id: { not: currentUserId },
        email: { contains: query, mode: 'insensitive' },
      },
      select: PUBLIC_USER_SELECT,
      take: 10,
      orderBy: { email: 'asc' },
    });
  }

  async getPublicUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: PUBLIC_USER_SELECT,
    });

    if (!user) throw new NotFoundException('User not found');

    return user;
  }
}

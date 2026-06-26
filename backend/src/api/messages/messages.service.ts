import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/infra/prisma/prisma.service';

@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  async getChatMessages(chatId: string, userId: string) {
    const member = await this.prisma.chatMember.findUnique({
      where: { chatId_userId: { chatId, userId } },
    });

    if (!member) throw new ForbiddenException('Access denied');

    return this.prisma.message.findMany({
      where: { chatId },
      include: { sender: { select: { id: true, username: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async markAsRead(chatId: string, userId: string) {
    await this.prisma.message.updateMany({
      where: {
        chatId,
        senderId: { not: userId },
        isRead: false,
      },
      data: { isRead: true },
    });
  }

  async createMessage(chatId: string, senderId: string, text: string) {
    return this.prisma.message.create({
      data: { chatId, senderId, text },
      include: { sender: { select: { id: true, username: true } } },
    });
  }
}

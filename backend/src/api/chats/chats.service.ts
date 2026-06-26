import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/infra/prisma/prisma.service';

const CHAT_MESSAGES_LIMIT = 30;

@Injectable()
export class ChatsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateChat(userId: string, recipientId: string) {
    const recipient = await this.prisma.user.findUnique({
      where: { id: recipientId },
    });

    if (!recipient) throw new NotFoundException('User not found');

    if (userId === recipientId) {
      throw new BadRequestException('Cannot create chat with yourself');
    }

    const existing = await this.prisma.chat.findFirst({
      where: {
        AND: [
          { members: { some: { userId } } },
          { members: { some: { userId: recipientId } } },
        ],
      },
      include: {
        members: { include: { user: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: CHAT_MESSAGES_LIMIT,
        },
      },
    });

    if (existing) return existing;

    return this.prisma.chat.create({
      data: {
        members: {
          create: [{ userId }, { userId: recipientId }],
        },
      },
      include: {
        members: { include: { user: true } },
      },
    });
  }

  async getChatMessages(chatId: string, userId: string) {
    const member = await this.prisma.chatMember.findUnique({
      where: { chatId_userId: { chatId, userId } },
    });

    if (!member) throw new NotFoundException('Chat not found');

    return this.prisma.message.findMany({
      where: { chatId },
      include: { sender: { select: { id: true, username: true } } },
      orderBy: { createdAt: 'asc' },
      take: CHAT_MESSAGES_LIMIT,
    });
  }

  async getUserChats(userId: string) {
    const chats = await this.prisma.chat.findMany({
      where: {
        members: { some: { userId } },
        messages: { some: {} },
      },
      include: {
        members: { include: { user: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    return chats.sort((a, b) => {
      const aTime = a.messages[0]?.createdAt?.getTime() ?? 0;
      const bTime = b.messages[0]?.createdAt?.getTime() ?? 0;
      return bTime - aTime;
    });
  }
}

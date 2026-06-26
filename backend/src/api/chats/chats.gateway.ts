import { PrismaService } from 'src/infra/prisma/prisma.service';
import {
  WebSocketGateway,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
  MessageBody,
  ConnectedSocket,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessagesService } from '../messages/messages.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL,
    credentials: true,
  },
})
export class ChatsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private onlineUsers = new Map<string, string>();

  constructor(
    private readonly messageService: MessagesService,
    private readonly prisma: PrismaService,
  ) {}

  async handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (!userId) return client.disconnect();

    client.data.userId = userId;
    this.onlineUsers.set(userId, client.id);
    client.join(`user:${userId}`);

    await this.prisma.user.update({
      where: { id: userId },
      data: { isOnline: true },
    });

    await this.notifyOpenChats(userId, 'user:online', { userId });
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data.userId as string | undefined;
    if (!userId) return;

    this.onlineUsers.delete(userId);

    const lastSeen = new Date();

    await this.prisma.user.update({
      where: { id: userId },
      data: { isOnline: false, lastSeen },
    });

    await this.notifyOpenChats(userId, 'user:offline', { userId, lastSeen });
  }

  @SubscribeMessage('chat:join')
  async handleJoinChat(
    @MessageBody() data: { chatId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId as string | undefined;
    if (!userId) return;

    client.join(data.chatId);

    const members = await this.prisma.chatMember.findMany({
      where: { chatId: data.chatId },
      select: { userId: true },
    });

    for (const { userId: memberId } of members) {
      if (memberId === userId) continue;

      if (this.onlineUsers.has(memberId)) {
        client.emit('user:online', { userId: memberId });
      }
    }

    if (this.onlineUsers.has(userId)) {
      client.to(data.chatId).emit('user:online', { userId });
    }
  }

  private async getUserChatIds(userId: string) {
    const memberships = await this.prisma.chatMember.findMany({
      where: { userId },
      select: { chatId: true },
    });

    return memberships.map(({ chatId }) => chatId);
  }

  private async notifyOpenChats(
    userId: string,
    event: 'user:online' | 'user:offline',
    payload: { userId: string; lastSeen?: Date },
  ) {
    const chatIds = await this.getUserChatIds(userId);

    for (const chatId of chatIds) {
      this.server.to(chatId).emit(event, payload);
    }
  }

  @SubscribeMessage('message:send')
  async handleMessage(
    @MessageBody() data: { chatId: string; senderId: string; text: string },
  ) {
    const message = await this.messageService.createMessage(
      data.chatId,
      data.senderId,
      data.text,
    );

    this.server.to(data.chatId).emit('message:new', message);

    const preview = await this.getChatPreview(data.chatId);
    if (preview) {
      await this.notifyChatMembers(data.chatId, 'chat:updated', preview);
    }
  }

  @SubscribeMessage('message:read')
  async handleRead(@MessageBody() data: { chatId: string; userId: string }) {
    await this.messageService.markAsRead(data.chatId, data.userId);

    this.server.to(data.chatId).emit('message:read', { chatId: data.chatId });

    const preview = await this.getChatPreview(data.chatId);
    if (preview) {
      this.server
        .to(`user:${data.userId}`)
        .emit('chat:updated', preview);
    }
  }

  private async getChatPreview(chatId: string) {
    return this.prisma.chat.findUnique({
      where: { id: chatId },
      include: {
        members: { include: { user: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });
  }

  private async notifyChatMembers(
    chatId: string,
    event: string,
    payload: unknown,
  ) {
    const members = await this.prisma.chatMember.findMany({
      where: { chatId },
      select: { userId: true },
    });

    for (const { userId } of members) {
      this.server.to(`user:${userId}`).emit(event, payload);
    }
  }
}

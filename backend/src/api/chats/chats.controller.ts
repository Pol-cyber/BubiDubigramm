import { Controller, Get, Param, Post } from '@nestjs/common';
import { ChatsService } from './chats.service';
import { Authorization } from 'src/common/decorators/autorization.decorator';
import { Authorize } from 'src/common/decorators/autorize.decorator';

@Controller('chats')
export class ChatsController {
  constructor(private readonly chatsService: ChatsService) {}

  @Authorization()
  @Get()
  async getUserChats(@Authorize('id') userId: string) {
    return this.chatsService.getUserChats(userId);
  }

  @Authorization()
  @Get(':chatId/messages')
  async getChatMessages(
    @Authorize('id') userId: string,
    @Param('chatId') chatId: string,
  ) {
    return this.chatsService.getChatMessages(chatId, userId);
  }

  @Post(':recipientId')
  @Authorization()
  async getOrCreateChat(
    @Authorize('id') userId: string,
    @Param('recipientId') recipientId: string,
  ) {
    return this.chatsService.getOrCreateChat(userId, recipientId);
  }
}

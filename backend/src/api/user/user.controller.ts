import { Controller, Get, Param, Query } from '@nestjs/common';
import { UserService } from './user.service';
import { Authorization } from 'src/common/decorators/autorization.decorator';
import { Authorize } from 'src/common/decorators/autorize.decorator';
import type { User } from '@prisma/client';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Authorization()
  @Get('currentUser')
  getCurrentUser(@Authorize() user: User) {
    return this.userService.getCurrentUser(user);
  }

  @Authorization()
  @Get('search')
  searchByEmail(
    @Authorize('id') userId: string,
    @Query('email') email: string,
  ) {
    return this.userService.searchByEmail(userId, email ?? '');
  }

  @Authorization()
  @Get(':id')
  getPublicUser(@Param('id') id: string) {
    return this.userService.getPublicUser(id);
  }
}

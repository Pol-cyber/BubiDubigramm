import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';

@Injectable()
export class UserService {
  getCurrentUser(user: User) {
    const { password, ...safeUser } = user;
    return safeUser;
  }
}

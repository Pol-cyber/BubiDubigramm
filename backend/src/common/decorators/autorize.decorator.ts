import {
  createParamDecorator,
  type ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { Request } from 'express';

export const Authorize = createParamDecorator(
  (data: keyof User, exc: ExecutionContext) => {
    const request = exc.switchToHttp().getRequest() as Request;
    const user = request.user;
    if (!user) {
      throw new UnauthorizedException('Unauthorized');
    }
    return data ? user[data] : user;
  },
);

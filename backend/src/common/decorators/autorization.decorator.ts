import { applyDecorators, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

export const Authorization = () => {
  return applyDecorators(UseGuards(JwtAuthGuard));
};

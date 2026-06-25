import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/infra/prisma/prisma.service';
import type { RegisterRequestDto } from './dto/register.request.dto';
import { hash, verify } from 'argon2';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import type { Request, Response } from 'express';
import { isDev } from 'src/utils/is-dev.utils';
import ms, { type StringValue } from 'ms';
import { LoginRequestDto } from './dto/login.request.dto';

@Injectable()
export class AuthService {
  ACCESS_TOKEN_EXPIRATION_TIME: StringValue;
  REFRESH_TOKEN_EXPIRATION_TIME: StringValue;
  COOKIE_DOMAIN: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.ACCESS_TOKEN_EXPIRATION_TIME = this.configService.getOrThrow(
      'ACCESS_TOKEN_EXPIRATION_TIME',
    );
    this.REFRESH_TOKEN_EXPIRATION_TIME = this.configService.getOrThrow(
      'REFRESH_TOKEN_EXPIRATION_TIME',
    );
    this.COOKIE_DOMAIN = this.configService.getOrThrow('COOKIE_DOMAIN');
  }

  async register(res: Response, payload: RegisterRequestDto) {
    const { username, email, password } = payload;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await hash(password);

    const user = await this.prisma.user.create({
      data: { username, email, password: hashedPassword },
    });

    return {
      ...this.authenticateUser(res, { id: user.id }),
      user: { id: user.id, username, email },
    };
  }

  async login(res: Response, payload: LoginRequestDto) {
    const { email, password } = payload;

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('Invalid username or password');
    }

    const isPasswordValid = await verify(user.password, password);

    if (!isPasswordValid) {
      throw new NotFoundException('Invalid username or password');
    }

    return {
      ...this.authenticateUser(res, { id: user.id }),
      user: { id: user.id, username: user.username, email: user.email },
    };
  }

  async refreshToken(req: Request, res: Response) {
    const refreshToken = req.cookies['refreshToken'];

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token isnt valid');
    }

    const verifyToken: JwtPayload =
      await this.jwtService.verifyAsync(refreshToken);

    const user = await this.prisma.user.findUnique({
      where: {
        id: verifyToken.id,
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.authenticateUser(res, { id: user.id });
  }

  async logout(res: Response) {
    this.setRefreshTokenCookie(res, 'refreshToken', new Date(0));
  }

  private authenticateUser(res: Response, jwtPayload: JwtPayload) {
    const { accessToken, refreshToken } = this.generateTokens(jwtPayload);

    this.setRefreshTokenCookie(
      res,
      refreshToken,
      new Date(Date.now() + ms(this.REFRESH_TOKEN_EXPIRATION_TIME)),
    );

    return { accessToken };
  }

  private generateTokens(jwtPayload: JwtPayload) {
    const accessToken = this.jwtService.sign(jwtPayload, {
      expiresIn: this.ACCESS_TOKEN_EXPIRATION_TIME,
    });

    const refreshToken = this.jwtService.sign(jwtPayload, {
      expiresIn: this.REFRESH_TOKEN_EXPIRATION_TIME,
    });

    return { accessToken, refreshToken };
  }

  private setRefreshTokenCookie(res: Response, value: string, expiresIn: Date) {
    res.cookie('refreshToken', value, {
      httpOnly: true,
      expires: expiresIn,
      domain: this.COOKIE_DOMAIN,
      secure: !isDev(this.configService),
      sameSite: isDev(this.configService) ? 'lax' : 'none',
    });
  }
}

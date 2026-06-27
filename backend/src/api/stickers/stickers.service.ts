import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';

import { randomUUID } from 'crypto';

import { copyFile, mkdir, unlink, writeFile } from 'fs/promises';

import * as path from 'path';
import { MIME_TO_EXTENSION } from 'src/common/constants/file.constants';

import { PrismaService } from 'src/infra/prisma/prisma.service';

import { STICKERS_DIR, stickerPublicUrl } from 'src/utils/uploads-path.util';

@Injectable()
export class StickersService {
  constructor(private readonly prisma: PrismaService) {}

  async getStickers(userId: string) {
    return this.prisma.sticker.findMany({
      where: {
        user: {
          some: { id: userId },
        },
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async createSticker(userId: string, file: Express.Multer.File) {
    const extension =
      path.extname(file.originalname).toLowerCase() ||
      MIME_TO_EXTENSION[file.mimetype] ||
      '';

    const filename = `${randomUUID()}${extension}`;

    const filePath = path.join(STICKERS_DIR, filename);

    const url = stickerPublicUrl(filename);

    await mkdir(STICKERS_DIR, { recursive: true });

    try {
      await this.saveFileToDisk(file, filePath);

      return await this.prisma.sticker.create({
        data: {
          url,

          user: {
            connect: { id: userId },
          },
        },
      });
    } catch {
      await unlink(filePath).catch(() => undefined);

      throw new InternalServerErrorException('Failed to save sticker');
    }
  }

  private async saveFileToDisk(file: Express.Multer.File, filePath: string) {
    if (file.buffer) {
      await writeFile(filePath, file.buffer);

      return;
    }

    if (file.path) {
      await copyFile(file.path, filePath);

      return;
    }

    throw new BadRequestException('Invalid file payload');
  }
}

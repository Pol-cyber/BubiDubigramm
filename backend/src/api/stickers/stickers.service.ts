import { Injectable, InternalServerErrorException } from '@nestjs/common';

import { randomUUID } from 'crypto';

import { mkdir, unlink } from 'fs/promises';

import * as path from 'path';
import { MIME_TO_EXTENSION } from 'src/common/constants/file.constants';

import { PrismaService } from 'src/infra/prisma/prisma.service';

import { STICKERS_DIR, stickerPublicUrl } from 'src/utils/uploads-path.util';
import { saveFileToDisk } from 'src/utils/save-file';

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
      await saveFileToDisk(file, filePath);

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
}

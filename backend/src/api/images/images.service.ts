import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import path from 'path';
import { MIME_TO_EXTENSION } from 'src/common/constants/file.constants';
import { PrismaService } from 'src/infra/prisma/prisma.service';
import { imagePublicUrl, IMAGES_DIR } from 'src/utils/uploads-path.util';
import { mkdir, unlink } from 'fs/promises';
import { saveFileToDisk } from 'src/utils/save-file';

@Injectable()
export class ImagesService {
  constructor(private readonly prisma: PrismaService) {}

  async createImage(file: Express.Multer.File) {
    const extension =
      path.extname(file.originalname).toLowerCase() ||
      MIME_TO_EXTENSION[file.mimetype] ||
      '';

    const filename = `${randomUUID()}${extension}`;

    const filePath = path.join(IMAGES_DIR, filename);

    const url = imagePublicUrl(filename);

    await mkdir(IMAGES_DIR, { recursive: true });

    try {
      await saveFileToDisk(file, filePath);

      return await this.prisma.image.create({
        data: {
          url,
        },
      });
    } catch {
      await unlink(filePath).catch(() => undefined);

      throw new InternalServerErrorException('Failed to save image');
    }
  }
}

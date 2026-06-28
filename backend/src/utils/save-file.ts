import { writeFile } from 'fs/promises';
import { copyFile } from 'fs/promises';
import { BadRequestException } from '@nestjs/common';

export async function saveFileToDisk(
  file: Express.Multer.File,
  filePath: string,
) {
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

import * as path from 'path';

export const UPLOADS_ROOT = path.join(process.cwd(), 'uploads');
export const STICKERS_DIR = path.join(UPLOADS_ROOT, 'stickers');
export const IMAGES_DIR = path.join(UPLOADS_ROOT, 'images');

export function stickerPublicUrl(filename: string) {
  return `/uploads/stickers/${filename}`;
}

export function imagePublicUrl(filename: string) {
  return `/uploads/images/${filename}`;
}

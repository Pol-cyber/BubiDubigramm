const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

const STICKER_PATH =
  /\/uploads\/stickers\/.+\.(png|jpe?g|webp|gif)(\?.*)?$/i;

export function getStickerSrc(url: string) {
  if (url.startsWith("http")) return url;
  return `${API_URL}${url}`;
}

export function isStickerMessage(text: string) {
  return STICKER_PATH.test(text) || text.startsWith(`${API_URL}/uploads/stickers/`);
}

export function getStickerMessageSrc(text: string) {
  return getStickerSrc(text);
}

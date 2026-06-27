export const stickerKeys = {
  list: (userId: string) => ["stickers", userId] as const,
};

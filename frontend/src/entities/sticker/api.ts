import { apiClient } from "@/lib/api/client";

import type { Sticker } from "./types";

const getStickers = async () => {
  return apiClient.get<Sticker[], Sticker[]>("/stickers");
};

const uploadSticker = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  return apiClient.post<Sticker, Sticker>("/stickers", formData);
};

export default {
  getStickers,
  uploadSticker,
};

import { apiClient } from "@/lib/api/client";

import type { Image } from "./types";

const uploadImage = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  return apiClient.post<Image, Image>("/images", formData);
};

export default {
  uploadImage,
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export function getImageSrc(url: string) {
  if (url.startsWith("http")) return url;
  return `${API_URL}${url}`;
}

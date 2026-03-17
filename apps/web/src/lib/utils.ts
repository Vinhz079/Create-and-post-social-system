import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import tcc from "@drunkencure/tweet-character-counter";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Tính số ký tự cho Twitter/X sử dụng weighted length
 * @param text - Nội dung cần đếm
 * @param platform - Platform key ("twitter" hoặc "x")
 * @returns Số ký tự weighted length
 */
export function getCharacterCount(text: string, platform?: string): number {
  // Chỉ dùng library cho Twitter/X
  if (platform === "twitter" || platform === "x") {
    return tcc.count(text);
  }
  // Các platform khác dùng length thông thường
  return text.length;
}

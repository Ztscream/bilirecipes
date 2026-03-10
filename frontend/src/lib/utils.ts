import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Extracts BVID from various Bilibili URL formats or standalone BVID string.
 * 
 * Supported formats:
 * - Full URL: https://www.bilibili.com/video/BVxxxxxxxxxx
 * - Short URL: https://b23.tv/BVxxxxxxxxxx
 * - Standalone BVID: BVxxxxxxxxxx
 * 
 * @param input - The URL or BVID string to extract from
 * @returns The extracted BVID (12 characters starting with "BV") or null if invalid
 */
export function extractBvid(input: string): string | null {
  if (!input || typeof input !== 'string') {
    return null;
  }

  const trimmedInput = input.trim();
  if (!trimmedInput) {
    return null;
  }

  // BVID pattern: starts with "BV" followed by exactly 10 alphanumeric characters
  const bvidPattern = /^BV[a-zA-Z0-9]{10}$/;

  // Check if input is a standalone BVID
  if (bvidPattern.test(trimmedInput)) {
    return trimmedInput;
  }

  // Pattern to extract BVID from URLs
  // Matches: bilibili.com/video/BVxxxxxxxxxx or b23.tv/BVxxxxxxxxxx
  const urlPattern = /(?:bilibili\.com\/video\/|b23\.tv\/)(BV[a-zA-Z0-9]{10})/i;
  const match = trimmedInput.match(urlPattern);

  if (match && match[1]) {
    return match[1];
  }

  return null;
}

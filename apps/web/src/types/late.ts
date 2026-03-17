// Types for Late API integration

export interface LateAccount {
  _id: string;
  platform: string;
  username?: string;
  displayName?: string;
  profileId: string;
  [key: string]: unknown; // Allow additional fields
}

export interface MediaItem {
  type: "image" | "video";
  url: string;
}

export interface PostPayload {
  content: string;
  title?: string;
  mediaItems?: MediaItem[];
  platforms: LateAccount[];
  scheduledFor?: string; // ISO datetime string
  publishNow?: boolean;
  timezone?: string;
}

export interface PostResponse {
  _id: string;
  content: string;
  title?: string;
  platforms: string[];
  scheduledFor?: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface ConnectResponse {
  authUrl: string;
  [key: string]: unknown;
}


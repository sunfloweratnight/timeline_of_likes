export interface TwitterUser {
  id: string;
  name: string;
  username: string;
  profileImageUrl?: string;
}

export interface LikedTweet {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
  author?: TwitterUser;
}

export interface LikedByUser {
  id: string;
  username: string;
  name: string;
}

export interface TimelineEntry {
  tweetId: string;
  tweetUrl: string;
  text: string;
  authorId: string;
  authorUsername?: string;
  authorName?: string;
  authorProfileImageUrl?: string;
  createdAt: string;
  likedBy: LikedByUser[];
  likeCount: number;
}

export interface SkippedAccount {
  username: string;
  name: string;
  reason: string;
}

export interface RateLimitInfo {
  remaining: number;
  reset: number;
}

export interface TimelineConfig {
  maxFollowing: number;
  maxLikesPerUser: number;
  delayMs: number;
}

export interface TimelineProgress {
  phase: "auth" | "user" | "following" | "likes" | "aggregating" | "done" | "error";
  current: number;
  total: number;
  message: string;
  currentAccount?: string;
}

export interface TimelineResult {
  username: string;
  userId: string;
  entries: TimelineEntry[];
  skippedAccounts: SkippedAccount[];
  rateLimit?: RateLimitInfo;
}

export interface TwitterCredentials {
  apiKey: string;
  apiSecretKey: string;
  baseUrl: string;
}

export type ProgressCallback = (progress: TimelineProgress) => void;

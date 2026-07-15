import { TwitterClient } from "../twitter/client.ts";
import { RateLimiter } from "../twitter/rateLimiter.ts";
import type {
  LikedByUser,
  ProgressCallback,
  TimelineConfig,
  TimelineEntry,
  TimelineProgress,
  TimelineResult,
  TwitterCredentials,
} from "../types.ts";

const DEFAULT_CONFIG: TimelineConfig = {
  maxFollowing: 10,
  maxLikesPerUser: 5,
  delayMs: 2000,
};

function buildTweetUrl(authorId: string, tweetId: string) {
  return `https://twitter.com/i/web/status/${tweetId}`;
}

function report(
  onProgress: ProgressCallback | undefined,
  progress: TimelineProgress,
) {
  onProgress?.(progress);
}

function deduplicateAndSort(entries: TimelineEntry[]): TimelineEntry[] {
  const map = new Map<string, TimelineEntry>();

  for (const entry of entries) {
    const existing = map.get(entry.tweetId);
    if (existing) {
      const seen = new Set(existing.likedBy.map((u) => u.id));
      for (const liker of entry.likedBy) {
        if (!seen.has(liker.id)) {
          existing.likedBy.push(liker);
          seen.add(liker.id);
        }
      }
      existing.likeCount = existing.likedBy.length;
    } else {
      map.set(entry.tweetId, { ...entry, likeCount: entry.likedBy.length });
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime;
  });
}

export class TimelineService {
  private readonly client: TwitterClient;
  private readonly rateLimiter: RateLimiter;

  constructor(
    credentials: TwitterCredentials,
    private readonly config: TimelineConfig = DEFAULT_CONFIG,
  ) {
    this.client = new TwitterClient(credentials);
    this.rateLimiter = new RateLimiter(config.delayMs);
  }

  async buildTimeline(
    username: string,
    onProgress?: ProgressCallback,
  ): Promise<TimelineResult> {
    report(onProgress, {
      phase: "auth",
      current: 0,
      total: 1,
      message: "Authenticating with Twitter API...",
    });

    report(onProgress, {
      phase: "user",
      current: 0,
      total: 1,
      message: `Looking up @${username}...`,
    });

    const userResponse = await this.client.lookupUser(username);
    this.rateLimiter.update(userResponse.rateLimit);

    if (!userResponse.body.data?.length) {
      throw new Error(`User "@${username}" not found.`);
    }

    const user = userResponse.body.data[0];
    const userId = user.id;

    report(onProgress, {
      phase: "following",
      current: 0,
      total: 1,
      message: `Fetching accounts @${username} follows...`,
    });

    const followingResponse = await this.client.getFollowing(
      userId,
      this.config.maxFollowing,
    );
    this.rateLimiter.update(followingResponse.rateLimit);

    const following = (followingResponse.body.data ?? []).slice(
      0,
      this.config.maxFollowing,
    );

    if (following.length === 0) {
      throw new Error(
        `@${username} doesn't follow anyone (or their follows are private).`,
      );
    }

    const rawEntries: TimelineEntry[] = [];
    const skippedAccounts: TimelineResult["skippedAccounts"] = [];

    for (let i = 0; i < following.length; i++) {
      const account = following[i];
      report(onProgress, {
        phase: "likes",
        current: i + 1,
        total: following.length,
        message: `Fetching likes from @${account.username} (${i + 1}/${following.length})...`,
        currentAccount: account.username,
      });

      try {
        const liked = await this.client.getLikedTweets(
          account.id,
          this.config.maxLikesPerUser,
        );
        this.rateLimiter.update(liked.rateLimit);

        const liker: LikedByUser = {
          id: account.id,
          username: account.username,
          name: account.name,
        };

        for (const tweet of liked.tweets) {
          rawEntries.push({
            tweetId: tweet.id,
            tweetUrl: buildTweetUrl(tweet.authorId, tweet.id),
            text: tweet.text,
            authorId: tweet.authorId,
            authorUsername: tweet.author?.username,
            authorName: tweet.author?.name,
            authorProfileImageUrl: tweet.author?.profileImageUrl,
            createdAt: tweet.createdAt,
            likedBy: [liker],
            likeCount: 1,
          });
        }
      } catch {
        skippedAccounts.push({
          username: account.username,
          name: account.name,
          reason: "Likes are private or unavailable",
        });
      }

      if (i < following.length - 1) {
        await this.rateLimiter.wait();
      }
    }

    report(onProgress, {
      phase: "aggregating",
      current: 1,
      total: 1,
      message: "Sorting and deduplicating results...",
    });

    const entries = deduplicateAndSort(rawEntries);

    report(onProgress, {
      phase: "done",
      current: entries.length,
      total: entries.length,
      message: `Found ${entries.length} unique tweet${entries.length !== 1 ? "s" : ""}.`,
    });

    return {
      username,
      userId,
      entries,
      skippedAccounts,
      rateLimit: this.rateLimiter.getLastRateLimit(),
    };
  }
}

export function createTimelineService(
  credentials: TwitterCredentials,
  config?: Partial<TimelineConfig>,
) {
  return new TimelineService(credentials, { ...DEFAULT_CONFIG, ...config });
}

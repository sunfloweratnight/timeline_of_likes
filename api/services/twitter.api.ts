import { createTimelineService, twitterCredentials } from "@shared/mod.ts";
import { config } from "../deps.ts";

export async function getFollowersLikedTweets(
  username: string,
  maxFollowing: number,
  maxLikesPerUser: number,
) {
  const env = config();
  const service = createTimelineService(
    twitterCredentials(
      env["API_KEY"],
      env["API_KEY_SECRET"],
      env["TWITTER_API_BASE_URL"],
    ),
    {
      maxFollowing: Math.min(Math.max(maxFollowing, 1), 50),
      maxLikesPerUser: Math.min(Math.max(maxLikesPerUser, 1), 100),
      delayMs: 5000,
    },
  );

  return await service.buildTimeline(username);
}

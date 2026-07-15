import { MethodEnum } from "../enums/methodEnum.ts";
import type { LikedTweet, TwitterUser } from "../types.ts";
import { getData } from "./getData.ts";

interface LikedTweetsResponse {
  data?: Array<{
    id: string;
    author_id: string;
    text: string;
    created_at?: string;
  }>;
  includes?: {
    users?: Array<{
      id: string;
      username: string;
      name: string;
      profile_image_url?: string;
    }>;
  };
}

export async function getLikedTweets(
  userId: string,
  max: number,
  token: string,
  baseUrl: string,
) {
  const endpointUrl = new URL(`/2/users/${userId}/liked_tweets?`, baseUrl).href;
  const params = new URLSearchParams({
    max_results: String(Math.min(max, 100)),
    "tweet.fields": "author_id,created_at,text",
    "user.fields": "username,name,profile_image_url",
    expansions: "author_id",
  });

  const headers = new Headers();
  headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  const response = await getData<LikedTweetsResponse>(
    endpointUrl,
    MethodEnum.GET,
    headers,
    params,
  );

  const users = response.body.includes?.users ?? [];
  const userMap = new Map<string, TwitterUser>(
    users.map((user) => [
      user.id,
      {
        id: user.id,
        username: user.username,
        name: user.name,
        profileImageUrl: user.profile_image_url,
      },
    ]),
  );

  const tweets: LikedTweet[] = (response.body.data ?? []).map((tweet) => ({
    id: tweet.id,
    authorId: tweet.author_id,
    text: tweet.text,
    createdAt: tweet.created_at ?? "",
    author: userMap.get(tweet.author_id),
  }));

  return { tweets, rateLimit: response.rateLimit };
}

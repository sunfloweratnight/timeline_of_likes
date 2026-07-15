import { MethodEnum } from "../enums/methodEnum.ts";
import type { TwitterUser } from "../types.ts";
import { getData } from "./getData.ts";

interface FollowingResponse {
  data?: Array<{
    id: string;
    name: string;
    username: string;
    profile_image_url?: string;
  }>;
  meta?: { next_token?: string };
}

export async function getFollowing(
  userId: string,
  max: number,
  token: string,
  baseUrl: string,
) {
  const endpointUrl = new URL(`/2/users/${userId}/following?`, baseUrl).href;
  const params = new URLSearchParams({
    max_results: String(Math.min(max, 100)),
    "user.fields": "username,name,profile_image_url",
  });

  const headers = new Headers();
  headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  const response = await getData<FollowingResponse>(
    endpointUrl,
    MethodEnum.GET,
    headers,
    params,
  );

  const users: TwitterUser[] = (response.body.data ?? []).map((user) => ({
    id: user.id,
    name: user.name,
    username: user.username,
    profileImageUrl: user.profile_image_url,
  }));

  return { body: { data: users, meta: response.body.meta }, rateLimit: response.rateLimit };
}

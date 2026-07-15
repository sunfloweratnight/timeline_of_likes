import { MethodEnum } from "../enums/methodEnum.ts";
import type { TwitterUser } from "../types.ts";
import { getData } from "./getData.ts";

interface UserLookupResponse {
  data?: Array<{
    id: string;
    name: string;
    username: string;
    profile_image_url?: string;
  }>;
  errors?: Array<{ detail: string }>;
}

export async function getUser(username: string, token: string, baseUrl: string) {
  const endpointUrl = new URL("/2/users/by?", baseUrl).href;
  const params = new URLSearchParams({
    usernames: username,
    "user.fields": "profile_image_url",
  });

  const headers = new Headers();
  headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  const response = await getData<UserLookupResponse>(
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

  return { body: { data: users }, rateLimit: response.rateLimit };
}

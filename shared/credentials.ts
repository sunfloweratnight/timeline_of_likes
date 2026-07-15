import type { TwitterCredentials } from "./types.ts";

export function twitterCredentials(
  apiKey: string,
  apiSecretKey: string,
  baseUrl?: string,
): TwitterCredentials {
  return {
    apiKey,
    apiSecretKey,
    baseUrl: baseUrl || "https://api.twitter.com",
  };
}

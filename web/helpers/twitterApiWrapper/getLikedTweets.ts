import { MethodEnum } from "../../enums/methodEnum.ts";
import { getData } from "./getData.ts";

export async function getLikedTweets(id: number, max: string, token: string) {
  const baseUrl = Deno.env.get("TWITTER_API_BASE_URL");
  const endpointUrl = new URL(`/2/users/${id}/liked_tweets?`, baseUrl).href;

  const params = new URLSearchParams({
    "tweet.fields": "author_id",
    max_results: max,
  });

  const headers = new Headers();
  headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  return await getData(endpointUrl, MethodEnum.GET, headers, params);
}

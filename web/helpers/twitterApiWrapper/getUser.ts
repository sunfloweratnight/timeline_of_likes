import { MethodEnum } from "../../enums/methodEnum.ts";
import { getData } from "./getData.ts";

export async function getUser(username: string, token: string) {
  const baseUrl = Deno.env.get("TWITTER_API_BASE_URL");
  const endpointUrl = new URL(`/2/users/by?`, baseUrl).href;

  const params = new URLSearchParams({
    usernames: username,
  });

  const headers = new Headers();
  headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  return await getData(endpointUrl, MethodEnum.GET, headers, params);
}

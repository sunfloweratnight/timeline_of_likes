import { config } from "config";

config({ export: true });

export const env: IEnvironment = {
  apiKey: Deno.env.get("API_KEY")?.toString() || "",
  apiSecretKey: Deno.env.get("API_KEY_SECRET")?.toString() || "",
  twitterApiBaseUrl: Deno.env.get("TWITTER_API_BASE_URL")?.toString() || "",
};

export interface IEnvironment {
  apiKey: string;
  apiSecretKey: string;
  twitterApiBaseUrl: string;
}

import { MethodEnum } from "../enums/methodEnum.ts";
import { getData } from "./getData.ts";

interface TokenResponse {
  access_token: string;
  token_type: string;
}

export async function getBearerToken(apiKey: string, apiSecretKey: string) {
  const endpointUrl = new URL("https://api.twitter.com/oauth2/token").href;
  const headers = new Headers();
  headers.set(
    "Content-Type",
    "application/x-www-form-urlencoded;charset=UTF-8",
  );
  headers.set("Authorization", `Basic ${btoa(`${apiKey}:${apiSecretKey}`)}`);

  const body = new URLSearchParams();
  body.append("grant_type", "client_credentials");

  const { body: token } = await getData<TokenResponse>(
    endpointUrl,
    MethodEnum.POST,
    headers,
    undefined,
    body,
  );
  return token;
}

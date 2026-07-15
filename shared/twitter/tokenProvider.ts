import { getBearerToken } from "./getBearerToken.ts";
import type { TwitterCredentials } from "../types.ts";

export class TokenProvider {
  private token: string | null = null;

  constructor(private readonly credentials: TwitterCredentials) {}

  async getToken(): Promise<string> {
    if (!this.token) {
      const response = await getBearerToken(
        this.credentials.apiKey,
        this.credentials.apiSecretKey,
      );
      this.token = response.access_token;
    }
    return this.token;
  }

  clear() {
    this.token = null;
  }
}

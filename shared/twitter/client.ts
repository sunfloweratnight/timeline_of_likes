import type { TwitterCredentials } from "../types.ts";
import { getFollowing } from "./getFollowing.ts";
import { getLikedTweets } from "./getLikedTweets.ts";
import { getUser } from "./getUser.ts";
import { TokenProvider } from "./tokenProvider.ts";

export class TwitterClient {
  private readonly tokenProvider: TokenProvider;

  constructor(private readonly credentials: TwitterCredentials) {
    this.tokenProvider = new TokenProvider(credentials);
  }

  private async token() {
    return await this.tokenProvider.getToken();
  }

  async lookupUser(username: string) {
    const token = await this.token();
    return await getUser(username, token, this.credentials.baseUrl);
  }

  async getFollowing(userId: string, max: number) {
    const token = await this.token();
    return await getFollowing(userId, max, token, this.credentials.baseUrl);
  }

  async getLikedTweets(userId: string, max: number) {
    const token = await this.token();
    return await getLikedTweets(userId, max, token, this.credentials.baseUrl);
  }
}

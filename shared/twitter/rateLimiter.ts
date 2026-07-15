import type { RateLimitInfo } from "../types.ts";

export class RateLimiter {
  private lastRateLimit?: RateLimitInfo;

  constructor(private readonly delayMs: number) {}

  async wait() {
    await new Promise((resolve) => setTimeout(resolve, this.delayMs));
  }

  update(info?: RateLimitInfo) {
    if (info) this.lastRateLimit = info;
  }

  getLastRateLimit(): RateLimitInfo | undefined {
    return this.lastRateLimit;
  }
}

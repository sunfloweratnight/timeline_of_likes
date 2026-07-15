import { MethodEnum } from "../enums/methodEnum.ts";
import type { RateLimitInfo } from "../types.ts";

export interface FetchResponse<T> {
  body: T;
  rateLimit?: RateLimitInfo;
}

function parseRateLimit(headers: Headers): RateLimitInfo | undefined {
  const remaining = headers.get("x-rate-limit-remaining");
  const reset = headers.get("x-rate-limit-reset");
  if (remaining === null || reset === null) return undefined;
  return {
    remaining: parseInt(remaining, 10),
    reset: parseInt(reset, 10),
  };
}

export async function getData<T>(
  endpointUrl: string,
  method: MethodEnum,
  headers: Headers,
  params?: URLSearchParams,
  body?: URLSearchParams,
): Promise<FetchResponse<T>> {
  const completeUrl = params ? endpointUrl + params : endpointUrl;
  const response = await fetch(completeUrl, {
    method,
    headers,
    body,
  });

  if (!response.ok) {
    const retryAfter = response.headers.get("retry-after");
    const detail = retryAfter
      ? `Rate limited. Retry after ${retryAfter}s.`
      : response.statusText;
    throw new Error(`Twitter API error (${response.status}): ${detail}`);
  }

  const jsonData = await response.json() as T;
  return {
    body: jsonData,
    rateLimit: parseRateLimit(response.headers),
  };
}

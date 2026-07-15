import { env } from "env";
import { HandlerContext } from "$fresh/server.ts";
import { createTimelineService, twitterCredentials } from "@shared/mod.ts";

export const handler = async (
  req: Request,
  ctx: HandlerContext,
): Promise<Response> => {
  const { username } = ctx.params;
  const url = new URL(req.url);
  const maxFollowing = parseInt(url.searchParams.get("maxFollowing") ?? "10", 10);
  const maxLikesPerUser = parseInt(url.searchParams.get("maxLikesPerUser") ?? "5", 10);

  try {
    const service = createTimelineService(
      twitterCredentials(env.apiKey, env.apiSecretKey, env.twitterApiBaseUrl),
      {
        maxFollowing: Math.min(Math.max(maxFollowing, 1), 50),
        maxLikesPerUser: Math.min(Math.max(maxLikesPerUser, 1), 100),
        delayMs: 2000,
      },
    );

    const result = await service.buildTimeline(username);
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch timeline.";
    return Response.json({ error: message }, { status: 400 });
  }
};

import { env } from "env";
import {
  createJob,
  createTimelineService,
  twitterCredentials,
  updateJob,
} from "@shared/mod.ts";
import type { TimelineConfig } from "@shared/types.ts";

export const handler = {
  async POST(req: Request): Promise<Response> {
    let body: {
      username?: string;
      maxFollowing?: number;
      maxLikesPerUser?: number;
    };

    try {
      body = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const username = body.username?.trim();
    if (!username) {
      return Response.json({ error: "Username is required." }, { status: 400 });
    }

    const config: Partial<TimelineConfig> = {
      maxFollowing: Math.min(Math.max(body.maxFollowing ?? 10, 1), 50),
      maxLikesPerUser: Math.min(Math.max(body.maxLikesPerUser ?? 5, 1), 100),
      delayMs: 2000,
    };

    const jobId = crypto.randomUUID();
    createJob(jobId);
    updateJob(jobId, { status: "running" });

    const service = createTimelineService(
      twitterCredentials(env.apiKey, env.apiSecretKey, env.twitterApiBaseUrl),
      config,
    );

    service.buildTimeline(username, (progress) => {
      updateJob(jobId, { progress });
    }).then((result) => {
      updateJob(jobId, {
        status: "completed",
        result,
        progress: {
          phase: "done",
          current: result.entries.length,
          total: result.entries.length,
          message: `Found ${result.entries.length} unique tweets.`,
        },
      });
    }).catch((err) => {
      updateJob(jobId, {
        status: "error",
        error: err instanceof Error ? err.message : "Search failed.",
        progress: {
          phase: "error",
          current: 0,
          total: 0,
          message: err instanceof Error ? err.message : "Search failed.",
        },
      });
    });

    return Response.json({ jobId });
  },
};

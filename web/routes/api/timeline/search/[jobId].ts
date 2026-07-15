import { getJob } from "@shared/mod.ts";

export const handler = {
  GET(_req: Request, ctx: { params: { jobId: string } }): Response {
    const job = getJob(ctx.params.jobId);
    if (!job) {
      return Response.json({ error: "Job not found." }, { status: 404 });
    }
    return Response.json(job);
  },
};

import type { TimelineProgress, TimelineResult } from "../types.ts";

export type JobStatus = "pending" | "running" | "completed" | "error";

export interface SearchJob {
  id: string;
  status: JobStatus;
  progress: TimelineProgress;
  result?: TimelineResult;
  error?: string;
  createdAt: number;
}

const jobs = new Map<string, SearchJob>();
const MAX_AGE_MS = 30 * 60 * 1000;

function cleanup() {
  const now = Date.now();
  for (const [id, job] of jobs) {
    if (now - job.createdAt > MAX_AGE_MS) {
      jobs.delete(id);
    }
  }
}

export function createJob(id: string): SearchJob {
  cleanup();
  const job: SearchJob = {
    id,
    status: "pending",
    progress: {
      phase: "auth",
      current: 0,
      total: 1,
      message: "Starting search...",
    },
    createdAt: Date.now(),
  };
  jobs.set(id, job);
  return job;
}

export function getJob(id: string): SearchJob | undefined {
  return jobs.get(id);
}

export function updateJob(id: string, patch: Partial<SearchJob>) {
  const job = jobs.get(id);
  if (!job) return;
  jobs.set(id, { ...job, ...patch });
}

import type { TimelineProgress } from "@shared/types.ts";

interface ProgressBarProps {
  progress: TimelineProgress | null;
}

const phaseLabels: Record<TimelineProgress["phase"], string> = {
  auth: "Authenticating",
  user: "Looking up user",
  following: "Fetching follows",
  likes: "Fetching likes",
  aggregating: "Processing",
  done: "Complete",
  error: "Error",
};

export default function ProgressBar({ progress }: ProgressBarProps) {
  if (!progress) return null;

  const percent = progress.total > 0
    ? Math.round((progress.current / progress.total) * 100)
    : 0;

  const showBar = progress.phase === "likes";

  return (
    <div class="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-6">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-medium text-blue-800">
          {phaseLabels[progress.phase]}
        </span>
        {showBar && (
          <span class="text-sm text-blue-600">
            {progress.current} / {progress.total}
          </span>
        )}
      </div>
      {showBar && (
        <div class="w-full bg-blue-100 rounded-full h-2 mb-2">
          <div
            class="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
      <p class="text-sm text-blue-700">{progress.message}</p>
    </div>
  );
}

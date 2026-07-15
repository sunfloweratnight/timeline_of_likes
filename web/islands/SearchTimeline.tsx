import { useSignal } from "@preact/signals";
import type { SkippedAccount, TimelineEntry, TimelineProgress, TimelineResult } from "@shared/types.ts";
import ProgressBar from "../components/ProgressBar.tsx";
import TweetCard from "../components/TweetCard.tsx";

interface SearchState {
  progress: TimelineProgress | null;
  result: TimelineResult | null;
  error: string | null;
  searching: boolean;
}

export default function SearchTimeline() {
  const username = useSignal("");
  const maxFollowing = useSignal(10);
  const maxLikesPerUser = useSignal(5);
  const state = useSignal<SearchState>({
    progress: null,
    result: null,
    error: null,
    searching: false,
  });

  async function pollJob(jobId: string) {
    while (true) {
      const res = await fetch(`/api/timeline/search/${jobId}`);
      if (!res.ok) {
        state.value = {
          ...state.value,
          searching: false,
          error: "Failed to check search status.",
        };
        return;
      }

      const job = await res.json();
      state.value = {
        ...state.value,
        progress: job.progress,
        error: job.error ?? null,
      };

      if (job.status === "completed") {
        state.value = {
          progress: job.progress,
          result: job.result,
          error: null,
          searching: false,
        };
        return;
      }

      if (job.status === "error") {
        state.value = {
          ...state.value,
          searching: false,
          error: job.error ?? "Search failed.",
        };
        return;
      }

      await new Promise((r) => setTimeout(r, 1000));
    }
  }

  async function handleSubmit(e: Event) {
    e.preventDefault();
    const trimmed = username.value.trim();
    if (!trimmed) return;

    state.value = {
      progress: { phase: "auth", current: 0, total: 1, message: "Starting search..." },
      result: null,
      error: null,
      searching: true,
    };

    try {
      const res = await fetch("/api/timeline/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: trimmed,
          maxFollowing: maxFollowing.value,
          maxLikesPerUser: maxLikesPerUser.value,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        state.value = {
          ...state.value,
          searching: false,
          error: err.error ?? "Failed to start search.",
        };
        return;
      }

      const { jobId } = await res.json();
      await pollJob(jobId);
    } catch {
      state.value = {
        ...state.value,
        searching: false,
        error: "Network error. Please try again.",
      };
    }
  }

  const { progress, result, error, searching } = state.value;

  return (
    <div>
      <form onSubmit={handleSubmit} class="mb-8">
        <div class="flex gap-2 mb-3">
          <div class="flex-1 relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              @
            </span>
            <input
              type="text"
              placeholder="twitter username"
              value={username.value}
              onInput={(e) => username.value = (e.target as HTMLInputElement).value}
              disabled={searching}
              class="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     text-gray-900 placeholder-gray-400 disabled:bg-gray-100"
              required
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            class="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg
                   hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2
                   focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {searching ? "Searching..." : "Search"}
          </button>
        </div>

        <div class="flex gap-4 text-sm">
          <label class="flex items-center gap-2 text-gray-600">
            Max follows:
            <input
              type="number"
              min={1}
              max={50}
              value={maxFollowing.value}
              onInput={(e) => maxFollowing.value = parseInt((e.target as HTMLInputElement).value) || 10}
              disabled={searching}
              class="w-16 px-2 py-1 border border-gray-300 rounded"
            />
          </label>
          <label class="flex items-center gap-2 text-gray-600">
            Likes per follow:
            <input
              type="number"
              min={1}
              max={100}
              value={maxLikesPerUser.value}
              onInput={(e) => maxLikesPerUser.value = parseInt((e.target as HTMLInputElement).value) || 5}
              disabled={searching}
              class="w-16 px-2 py-1 border border-gray-300 rounded"
            />
          </label>
        </div>
      </form>

      {searching && progress && <ProgressBar progress={progress} />}

      {error && (
        <div class="p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
          <p class="text-sm text-red-700">{error}</p>
        </div>
      )}

      {result && result.entries.length > 0 && (
        <div>
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold text-gray-900">
              Timeline for @{result.username}
            </h2>
            <span class="text-sm text-gray-500">
              {result.entries.length} unique tweet{result.entries.length !== 1 ? "s" : ""}
            </span>
          </div>

          {result.rateLimit && result.rateLimit.remaining <= 10 && (
            <div class="p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-4 text-sm text-yellow-800">
              API rate limit low: {result.rateLimit.remaining} requests remaining.
            </div>
          )}

          <div class="space-y-3">
            {result.entries.map((entry: TimelineEntry) => (
              <TweetCard key={entry.tweetId} entry={entry} />
            ))}
          </div>

          {result.skippedAccounts.length > 0 && (
            <SkippedAccountsList accounts={result.skippedAccounts} />
          )}
        </div>
      )}

      {result && result.entries.length === 0 && !error && (
        <div class="p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
          No public likes found from @{result.username}'s follows.
          {result.skippedAccounts.length > 0 && (
            <SkippedAccountsList accounts={result.skippedAccounts} />
          )}
        </div>
      )}

      {!searching && !result && !error && (
        <div class="text-center py-12">
          <div class="text-4xl mb-3">🔍</div>
          <p class="text-gray-500">
            Enter a Twitter username above to see what their follows are liking.
          </p>
          <p class="mt-2 text-sm text-gray-400">
            Results are sorted newest-first, deduplicated, and show who in the network liked each tweet.
          </p>
        </div>
      )}
    </div>
  );
}

function SkippedAccountsList({ accounts }: { accounts: SkippedAccount[] }) {
  return (
    <div class="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
      <p class="text-xs font-medium text-gray-500 mb-1">
        Skipped accounts ({accounts.length}):
      </p>
      <p class="text-xs text-gray-400">
        {accounts.map((a) => `@${a.username}`).join(", ")} — private or unavailable likes
      </p>
    </div>
  );
}

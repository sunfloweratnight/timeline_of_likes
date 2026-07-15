import type { TimelineEntry } from "@shared/types.ts";

interface TweetCardProps {
  entry: TimelineEntry;
}

function formatDate(iso: string) {
  if (!iso) return "";
  try {
    const date = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 1) return "just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  } catch {
    return "";
  }
}

export default function TweetCard({ entry }: TweetCardProps) {
  const displayName = entry.authorName ?? entry.authorUsername ?? "Unknown";
  const handle = entry.authorUsername ? `@${entry.authorUsername}` : "";

  return (
    <a
      href={entry.tweetUrl}
      target="_blank"
      rel="noopener noreferrer"
      class="block p-4 bg-white border border-gray-200 rounded-lg
             hover:border-blue-300 hover:shadow-sm transition-all"
    >
      <div class="flex gap-3">
        {entry.authorProfileImageUrl
          ? (
            <img
              src={entry.authorProfileImageUrl}
              alt={displayName}
              class="w-10 h-10 rounded-full shrink-0"
            />
          )
          : (
            <div class="w-10 h-10 rounded-full bg-gray-200 shrink-0 flex items-center justify-center text-gray-500 text-sm">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="font-semibold text-gray-900 text-sm">{displayName}</span>
            {handle && <span class="text-gray-500 text-sm">{handle}</span>}
            {entry.createdAt && (
              <span class="text-gray-400 text-xs">· {formatDate(entry.createdAt)}</span>
            )}
          </div>
          <p class="mt-1 text-sm text-gray-800 whitespace-pre-wrap break-words">
            {entry.text}
          </p>
          <div class="mt-2 flex items-center gap-2 flex-wrap">
            <span class="inline-flex items-center gap-1 text-xs text-pink-600 bg-pink-50 px-2 py-0.5 rounded-full">
              ❤️ Liked by {entry.likedBy.map((u) => `@${u.username}`).join(", ")}
            </span>
            {entry.likeCount > 1 && (
              <span class="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                {entry.likeCount} follows liked this
              </span>
            )}
          </div>
        </div>
      </div>
    </a>
  );
}

import { Handlers, PageProps } from "$fresh/server.ts";
import { env } from "../environment.ts";
import { getBearerToken } from "../helpers/twitterApiWrapper/getBearerToken.ts";
import { getUser } from "../helpers/twitterApiWrapper/getUser.ts";
import { getFollowers } from "../helpers/twitterApiWrapper/getFollowers.ts";
import { getLikedTweets } from "../helpers/twitterApiWrapper/getLikedTweets.ts";

interface TweetResult {
  tweetUrl: string;
  authorId: string;
  tweetId: string;
}

interface PageData {
  username?: string;
  results?: TweetResult[];
  error?: string;
  loading?: boolean;
}

export const handler: Handlers<PageData> = {
  async GET(_req, ctx) {
    return ctx.render({});
  },

  async POST(req, ctx) {
    const form = await req.formData();
    const username = form.get("username")?.toString()?.trim();

    if (!username) {
      return ctx.render({ error: "Please enter a Twitter username." });
    }

    try {
      const { access_token } = await getBearerToken(env.apiKey, env.apiSecretKey);
      const userObj = await getUser(username, access_token);

      if (!userObj.data || userObj.data.length === 0) {
        return ctx.render({ username, error: `User "@${username}" not found.` });
      }

      const userId = userObj.data[0].id;
      const followingData = await getFollowers(userId, "10", access_token);

      if (!followingData.data || followingData.data.length === 0) {
        return ctx.render({
          username,
          error: `@${username} doesn't follow anyone (or their follows are private).`,
        });
      }

      const results: TweetResult[] = [];
      const followerIds: { id: string; name: string; username: string }[] =
        followingData.data.slice(0, 10);

      for (const follower of followerIds) {
        try {
          const likedData = await getLikedTweets(parseInt(follower.id), "5", access_token);
          if (likedData.data) {
            for (const tweet of likedData.data) {
              results.push({
                tweetUrl: `https://twitter.com/${tweet.author_id}/status/${tweet.id}`,
                authorId: tweet.author_id,
                tweetId: tweet.id,
              });
            }
          }
          // Rate limit delay between followers
          await new Promise((resolve) => setTimeout(resolve, 2000));
        } catch {
          // Skip followers whose likes are private
          continue;
        }
      }

      return ctx.render({ username, results });
    } catch (err) {
      console.error("Search error:", err);
      return ctx.render({
        username,
        error: `Failed to fetch data. The Twitter API may have rate-limited this request. Try again later.`,
      });
    }
  },
};

export default function Home({ data }: PageProps<PageData>) {
  const { username, results, error } = data || {};

  return (
    <div class="min-h-screen bg-gray-50">
      {/* Header */}
      <header class="bg-white border-b border-gray-200">
        <div class="max-w-2xl mx-auto px-4 py-6">
          <h1 class="text-2xl font-bold text-gray-900">
            Timeline of Likes
          </h1>
          <p class="mt-1 text-sm text-gray-500">
            See what the people someone follows are liking on Twitter.
          </p>
        </div>
      </header>

      <main class="max-w-2xl mx-auto px-4 py-8">
        {/* Search form */}
        <form method="POST" class="mb-8">
          <div class="flex gap-2">
            <div class="flex-1 relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                @
              </span>
              <input
                type="text"
                name="username"
                placeholder="twitter username"
                value={username || ""}
                class="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                       text-gray-900 placeholder-gray-400"
                required
              />
            </div>
            <button
              type="submit"
              class="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg
                     hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2
                     focus:ring-blue-500 focus:ring-offset-2"
            >
              Search
            </button>
          </div>
        </form>

        {/* Error */}
        {error && (
          <div class="p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
            <p class="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Results */}
        {results && results.length > 0 && (
          <div>
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-lg font-semibold text-gray-900">
                Results for @{username}
              </h2>
              <span class="text-sm text-gray-500">
                {results.length} tweet{results.length !== 1 ? "s" : ""} found
              </span>
            </div>

            <div class="space-y-3">
              {results.map((tweet, i) => (
                <a
                  key={`${tweet.tweetId}-${i}`}
                  href={tweet.tweetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="block p-4 bg-white border border-gray-200 rounded-lg
                         hover:border-blue-300 hover:shadow-sm transition-all"
                >
                  <div class="flex items-center gap-2">
                    <svg
                      class="w-4 h-4 text-blue-400 shrink-0"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    <span class="text-sm text-blue-600 hover:text-blue-800 truncate">
                      {tweet.tweetUrl}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Empty state (no search yet) */}
        {!error && !results && (
          <div class="text-center py-12">
            <div class="text-4xl mb-3">🔍</div>
            <p class="text-gray-500">
              Enter a Twitter username above to see what their follows are liking.
            </p>
            <p class="mt-2 text-sm text-gray-400">
              Note: Due to Twitter API v2 restrictions, only follows with public likes
              will appear. Rate limits may apply.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer class="border-t border-gray-200 mt-12">
        <div class="max-w-2xl mx-auto px-4 py-4 text-center text-xs text-gray-400">
          Built with Deno + Fresh · Uses Twitter API v2
        </div>
      </footer>
    </div>
  );
}

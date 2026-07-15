import { PageProps } from "$fresh/server.ts";
import SearchTimeline from "../islands/SearchTimeline.tsx";

export default function Home(_props: PageProps) {
  return (
    <div class="min-h-screen bg-gray-50">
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
        <SearchTimeline />
      </main>

      <footer class="border-t border-gray-200 mt-12">
        <div class="max-w-2xl mx-auto px-4 py-4 text-center text-xs text-gray-400">
          Built with Deno + Fresh · Uses Twitter API v2
        </div>
      </footer>
    </div>
  );
}

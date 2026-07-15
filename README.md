# Timeline of Likes

A Deno portfolio project that explores what the people someone follows on Twitter are liking. Demonstrates shared domain logic across two runtimes — an Oak REST API and a Fresh SSR web app with interactive islands.

> **Note:** The X (Twitter) API no longer offers a meaningful free tier for new developers (as of 2026). This repo is intended as an architecture and code-quality showcase; live API access requires paid credentials.

## Architecture

```
timeline_of_likes/
├── shared/       # Shared domain logic (used by both api/ and web/)
│   ├── types.ts              # TimelineEntry, TimelineResult, etc.
│   ├── twitter/              # Unified Twitter API client
│   ├── services/             # TimelineService orchestration
│   └── jobs/                 # In-memory job store for async search
│
├── api/          # Deno + Oak REST API server
│   ├── server.ts
│   ├── routes/
│   └── services/             # Thin wrappers over shared/
│
└── web/          # Deno + Fresh SSR web app
    ├── routes/
    │   ├── index.tsx           # Home page
    │   └── api/                # JSON API routes
    ├── islands/               # Client-side interactive search
    └── components/            # TweetCard, ProgressBar
```

## What it does

1. Enter a Twitter username in the web UI
2. The app looks up who that user **follows**
3. For each follow, it fetches their recently liked tweets
4. Results are **deduplicated**, **sorted newest-first**, and show **who liked each tweet**
5. Rich tweet cards display text, author, avatar, and timestamps

## Features

- **Chronological timeline** — tweets sorted by like date (newest first)
- **Rich tweet cards** — text, author name, avatar, relative timestamps
- **"Liked by" attribution** — see which of the user's follows liked each tweet
- **Deduplication** — same tweet liked by multiple follows appears once with all likers
- **Configurable limits** — adjust max follows and likes per follow in the UI
- **Progress UI** — live progress bar while fetching (non-blocking async search)
- **Rate-limit awareness** — surfaces low remaining quota warnings
- **Skipped account reporting** — shows which follows had private/unavailable likes

## Quick Start

### Prerequisites

- [Deno](https://deno.com/) installed
- Twitter API v2 credentials (see setup below)

### Setup

1. Copy the environment files and fill in your Twitter API credentials:

```bash
cp api/.env.example api/.env
cp web/.env.example web/.env
```

Edit both `.env` files with your Twitter API keys:
- `API_KEY` and `API_KEY_SECRET` (from the Twitter Developer Portal)

2. Start the Fresh web app:

```bash
cd web
deno task start
```

The app will be available at `http://localhost:8000`.

3. (Optional) Start the standalone REST API:

```bash
cd api
deno run --allow-net --allow-read --allow-env server.ts
```

## API Endpoints

### `api/` (Oak server)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/followersLikedTweets/:username` | Full timeline for a user's follows' likes |

Query params: `maxFollowing` (default 10), `maxLikesPerUser` (default 5), or legacy `max` for both.

Response: `TimelineResult` JSON with `entries`, `skippedAccounts`, `rateLimit`.

### `web/` (Fresh server)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Home page with interactive search |
| POST | `/api/timeline/search` | Start async timeline search (returns `jobId`) |
| GET | `/api/timeline/search/:jobId` | Poll search progress and results |
| GET | `/api/followersLikedTweets/:username` | Full timeline JSON (sync) |

## Limitations

- X (Twitter) API requires paid credentials for new developer accounts (2026)
- Follows with private likes are skipped and listed in `skippedAccounts`
- Rate limits: sequential delays between API calls (2s web, 5s API)
- In-memory job store — jobs expire after 30 minutes

## Tech Stack

- **Runtime**: Deno
- **API server**: Oak
- **SSR frontend**: Fresh (Preact + islands)
- **Styling**: Twind
- **External API**: Twitter API v2

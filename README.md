# Timeline of Likes

A tool for exploring what the people someone follows on Twitter are liking.
Built with two Deno runtimes — a REST API (Oak) and an SSR web frontend (Fresh).

## Architecture

```
timeline_of_likes/
├── api/          # Deno + Oak REST API server
│   ├── server.ts              # Entry point
│   ├── deps.ts                # Centralized URL imports
│   ├── routes/                # Route handlers
│   ├── services/              # Twitter API v2 wrappers
│   ├── middlewares/           # Logger middleware
│   └── models/                # Data models
│
└── web/          # Deno + Fresh SSR web app
    ├── main.ts                # Fresh server entry
    ├── routes/
    │   ├── index.tsx           # Home page (search form + results)
    │   └── api/                # API routes
    ├── helpers/               # Twitter API wrappers
    ├── components/            # Shared components
    ├── islands/               # Client-side interactive islands
    └── models/                # TypeScript interfaces
```

## What it does

1. Enter a Twitter username in the web UI
2. The app looks up who that user follows
3. For each follow, it fetches their recently liked tweets
4. Results are displayed as tweet links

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

Edit both `.env` files with your Twitter API keys. You need:
- API Key & Secret (from the Twitter Developer Portal)
- Bearer Token (generated from the same portal)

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

The API will be available at `http://localhost:8000`.

## API Endpoints

### `api/` (Oak server)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/followersLikedTweets/:username` | Get liked tweets from a user's follows |

### `web/` (Fresh server)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Home page with search form |
| POST | `/` | Submit search, returns results |
| GET | `/api/followersLikedTweets/:username` | Get user info (API endpoint) |

## Limitations

- Twitter API v2 Basic access tier limits the number of requests
- Followers with private likes will not appear in results
- Rate limits: ~15 requests per 15-minute window on the free tier
- This project was built when Twitter API v2 was more permissive; some
  endpoints may now require Elevated or higher access

## Tech Stack

- **Runtime**: Deno
- **API server**: Oak (Express-like middleware framework)
- **SSR frontend**: Fresh (Preact + file-based routing + islands architecture)
- **Styling**: Twind (Tailwind-in-JS for Fresh)
- **External API**: Twitter API v2

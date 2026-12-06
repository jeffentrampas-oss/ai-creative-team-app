# AI Creative Team app

Companion web app for the AI Creative Team Claude plugin. Practice project.

- **Framework:** Next.js 16 (App Router, TypeScript, Tailwind CSS)
- **Database and sign-in:** Supabase, project `ai-creative-team` (Singapore)
- **Hosting:** Vercel (free Hobby plan)
- **Domain and DNS:** Cloudflare (Vercel records set to "DNS only")

The home page shows whether the app can reach Supabase. That is the first thing to check after every deploy.

## Environment variables

| Name | Where it comes from | Secret? |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | No |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key | No (safe in the browser, Row Level Security protects data) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Older name for the same key. Used if the one above is missing | No |
| `SUPABASE_SERVICE_ROLE_KEY` | Not used yet. Server only | **Yes** |

On Vercel, the Supabase integration adds these for you. For your own computer, copy `.env.example` to `.env.local` and fill it in. `.env.local` is ignored by git, so keys never get committed.

## Run it on your computer

1. Install Node.js 20 or newer.
2. `npm install`
3. `cp .env.example .env.local`, then paste in your publishable key.
4. `npm run dev`, then open http://localhost:3000

## Where things live

- `src/app/page.tsx`: home page with the Supabase check
- `src/lib/supabase/client.ts`: Supabase client for the browser
- `src/lib/supabase/server.ts`: Supabase client for the server
- `src/proxy.ts`: keeps sign-in sessions fresh (Next.js 16 calls this "proxy", it used to be "middleware")

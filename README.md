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

## Database setup

The database tables live in `supabase/migrations/`. Each file runs once, in name order.

1. Open your Supabase project, then **SQL Editor** in the left menu.
2. Press **New query**.
3. Open the newest file in `supabase/migrations/` that you haven't run yet, copy all of it, and paste it in. If you're starting fresh, run every file, oldest first.
4. Press **Run**. You should see "Success. No rows returned".

The files are safe to run more than once.

## Run it on your computer

1. Install Node.js 20 or newer.
2. `npm install`
3. `cp .env.example .env.local`, then paste in your publishable key.
4. `npm run dev`, then open http://localhost:3000

## Where things live

- `src/app/page.tsx`: home page with the Supabase check
- `src/lib/supabase/client.ts`: Supabase client for the browser
- `src/lib/supabase/server.ts`: Supabase client for the server
- `src/app/clients/`: clients list, Add client form, client page and brand kit editor
- `src/app/clients/actions.ts`: saves clients and brand kits (Server Actions)
- `src/app/clients/[id]/requests/`: content requests for a client (new, view, edit)
- `src/app/clients/requests-actions.ts`: saves content requests (Server Actions)
- `src/app/clients/_components/request-options.ts`: the platform, content type, goal and status choices
- `src/lib/auth.ts`: `requireUser()` sends signed-out visitors to /login
- `supabase/migrations/`: database tables and Row Level Security rules
- `src/proxy.ts`: keeps sign-in sessions fresh (Next.js 16 calls this "proxy", it used to be "middleware")

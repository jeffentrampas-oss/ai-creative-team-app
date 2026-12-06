import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv, supabaseKey, supabaseUrl } from "@/lib/supabase/env";

async function checkSupabase() {
  if (!hasSupabaseEnv) {
    return { ok: false, message: "Supabase settings are missing. See README, step 'Environment variables'." };
  }
  try {
    // 1. Ask Supabase Auth for its public settings. This proves the URL and key work.
    const res = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: supabaseKey! },
      cache: "no-store",
    });
    if (!res.ok) {
      return { ok: false, message: `Supabase answered ${res.status}. Check the URL and key.` };
    }
    // 2. Read the visitor's sign-in (none yet). This exercises the server client.
    const supabase = await createClient();
    const { error } = await supabase.auth.getClaims();
    if (error) return { ok: false, message: error.message };
    return { ok: true, message: `Connected to ${new URL(supabaseUrl!).host}` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Unknown error" };
  }
}

// Runs on every visit (it reads cookies), so it streams in after the page shell.
async function SupabaseStatus() {
  const status = await checkSupabase();
  return (
    <div
      className={`mt-8 rounded-lg px-4 py-3 text-sm ${
        status.ok
          ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
          : "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
      }`}
    >
      <strong>{status.ok ? "Supabase: connected" : "Supabase: not connected"}</strong>
      <span className="block">{status.message}</span>
    </div>
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 p-8 font-sans dark:bg-black">
      <div className="w-full max-w-xl rounded-2xl bg-white p-10 shadow-sm dark:bg-zinc-900">
        <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
          AI Creative Team
        </h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          Companion app for the AI Creative Team plugin. This is the starter page.
        </p>
        <Suspense
          fallback={<div className="mt-8 rounded-lg bg-zinc-100 px-4 py-3 text-sm text-zinc-500 dark:bg-zinc-800">Checking Supabase...</div>}
        >
          <SupabaseStatus />
        </Suspense>
        <div className="mt-8 flex gap-3">
          <Link
            href="/login"
            className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          >
            Sign in
          </Link>
          <Link
            href="/clients"
            className="rounded-lg border border-zinc-300 px-4 py-2 font-medium text-black hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-800"
          >
            Clients
          </Link>
          <Link
            href="/account"
            className="rounded-lg border border-zinc-300 px-4 py-2 font-medium text-black hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-800"
          >
            Your account
          </Link>
        </div>
      </div>
    </main>
  );
}

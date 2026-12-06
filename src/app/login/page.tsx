import { Suspense } from "react";
import { signIn, signUp } from "./actions";

// Shows a red error or a green note passed in the address, e.g. /login?error=...
async function Notice({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : null;
  const message = typeof params.message === "string" ? params.message : null;
  if (!error && !message) return null;
  return (
    <p
      role="status"
      className={`mt-6 rounded-lg px-4 py-3 text-sm ${
        error
          ? "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-300"
          : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
      }`}
    >
      {error ?? message}
    </p>
  );
}

const input =
  "mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-black dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50";

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 p-8 font-sans dark:bg-black">
      <div className="w-full max-w-md rounded-2xl bg-white p-10 shadow-sm dark:bg-zinc-900">
        <h1 className="text-2xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Sign in to AI Creative Team
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          New here? Type an email and password, then press Create account.
        </p>

        <Suspense fallback={null}>
          <Notice searchParams={props.searchParams} />
        </Suspense>

        <form className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Email
            <input name="email" type="email" autoComplete="email" required className={input} />
          </label>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              minLength={6}
              required
              className={input}
            />
          </label>
          <div className="flex gap-3 pt-2">
            <button
              formAction={signIn}
              className="flex-1 rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
            >
              Sign in
            </button>
            <button
              formAction={signUp}
              className="flex-1 rounded-lg border border-zinc-300 px-4 py-2 font-medium text-black hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-800"
            >
              Create account
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

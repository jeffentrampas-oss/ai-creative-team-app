import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";

// Only signed-in people get past this. Everyone else is sent to /login.
async function SignedInUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  const email = data.claims.email;

  return (
    <>
      <p className="mt-6 text-zinc-700 dark:text-zinc-300">
        You are signed in as <strong className="text-black dark:text-zinc-50">{email}</strong>
      </p>
      <Link
        href="/clients"
        className="mt-8 inline-flex rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
      >
        Go to your clients
      </Link>
      <form action={signOut} className="mt-4">
        <button className="rounded-lg border border-zinc-300 px-4 py-2 font-medium text-black hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-800">
          Sign out
        </button>
      </form>
    </>
  );
}

export default function AccountPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 p-8 font-sans dark:bg-black">
      <div className="w-full max-w-md rounded-2xl bg-white p-10 shadow-sm dark:bg-zinc-900">
        <h1 className="text-2xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Your account
        </h1>
        <Suspense fallback={<p className="mt-6 text-sm text-zinc-500">Loading...</p>}>
          <SignedInUser />
        </Suspense>
      </div>
    </main>
  );
}

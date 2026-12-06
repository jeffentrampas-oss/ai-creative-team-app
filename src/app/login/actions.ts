"use server";

// Server Actions for signing up, signing in and signing out.
// They run on the server, so the password never touches our own code in the browser.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function readForm(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  };
}

function backToLogin(kind: "error" | "message", text: string): never {
  redirect(`/login?${kind}=${encodeURIComponent(text)}`);
}

export async function signIn(formData: FormData) {
  const { email, password } = readForm(formData);
  if (!email || !password) backToLogin("error", "Enter your email and password.");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) backToLogin("error", error.message);

  redirect("/account");
}

export async function signUp(formData: FormData) {
  const { email, password } = readForm(formData);
  if (!email || !password) backToLogin("error", "Enter your email and password.");
  if (password.length < 6) backToLogin("error", "Use a password of at least 6 characters.");

  // The confirmation email links back to this same site (app.jeffentrampas.com,
  // the vercel.app address, or localhost), as long as Supabase allows that URL.
  const origin = (await headers()).get("origin") ?? "";

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/confirm?next=/account` },
  });
  if (error) backToLogin("error", error.message);

  // If "Confirm email" is turned off in Supabase, the user is signed in right away.
  if (data.session) redirect("/account");

  backToLogin("message", "Check your email for a link to confirm your account.");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login?message=" + encodeURIComponent("You are signed out."));
}

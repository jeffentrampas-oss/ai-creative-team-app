// Returns the Supabase server client and the signed-in user's id.
// Anyone who isn't signed in is sent to /login.
// Call it inside a <Suspense> boundary (it reads cookies) or inside a Server Action.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  return { supabase, userId };
}

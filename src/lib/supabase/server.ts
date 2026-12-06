// Supabase client for code that runs on the server
// (Server Components, Server Actions, Route Handlers).
// Create a new one for each request; don't share it in a global variable.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseKey, supabaseUrl } from "./env";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl!, supabaseKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component, where cookies can't be written.
          // Safe to ignore: src/proxy.ts refreshes the session cookies instead.
        }
      },
    },
  });
}

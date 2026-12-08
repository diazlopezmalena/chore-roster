import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase client for use inside Client Components ("use client").
 * Safe to call multiple times; each call returns a lightweight client
 * backed by the same browser session.
 *
 * NOTE: this is configuration only. Auth flows (sign in/out, session
 * handling, protected routes) are intentionally out of scope for now
 * and will be added in a later phase.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

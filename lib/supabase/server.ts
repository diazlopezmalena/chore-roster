import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Supabase client for use inside Server Components, Server Actions,
 * and Route Handlers. Reads/writes the Supabase auth cookie via
 * Next.js's cookies() API.
 *
 * NOTE: this is configuration only, no auth logic lives here yet.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component without a surrounding
            // Server Action / Route Handler — safe to ignore when
            // middleware is responsible for refreshing sessions.
          }
        },
      },
    },
  );
}

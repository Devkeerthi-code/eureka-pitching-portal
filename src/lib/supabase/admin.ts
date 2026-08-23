import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Service-role Supabase client. BYPASSES ROW LEVEL SECURITY.
 *
 * This must only ever be constructed inside server-only code (API route
 * handlers / Server Actions) and must never be imported into any file that
 * can end up in a client bundle — the `server-only` import above makes any
 * accidental client import fail at build time.
 *
 * Every call site using this client MUST perform its own authorisation
 * check (e.g. via requireOrganiser()) before doing anything with it, since
 * RLS will not do that job here.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables."
    );
  }

  return createSupabaseClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

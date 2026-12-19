import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Public client (anon key). Safe to use anywhere; Row Level Security limits it
 * to reading the book catalogue. Returns null when env vars are missing, and the
 * app then falls back to sample data.
 */
export function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

/**
 * Server-only client (service role key) used by the order API to create orders
 * and mark books as sold. The key has no NEXT_PUBLIC_ prefix, so it is never
 * sent to the browser. Only import this from server code (route handlers).
 */
export function getServerSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

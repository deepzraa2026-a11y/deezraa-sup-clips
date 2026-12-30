import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/env";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// A harmless placeholder keeps the app bootable (with a setup notice) when env vars are missing.
export const supabase = createClient(
  SUPABASE_URL || "https://placeholder.supabase.co",
  SUPABASE_ANON_KEY || "placeholder-anon-key",
  { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } },
);

export const BUCKETS = { thumbnails: "thumbnails", packs: "scene-packs" } as const;

export class NotConfiguredError extends Error {
  constructor() {
    super("Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
  }
}

export function assertConfigured() {
  if (!isSupabaseConfigured) throw new NotConfiguredError();
}

/**
 * Reads public configuration. Vite exposes `import.meta.env.VITE_*`.
 * (The Next.js preview host fallback reads NEXT_PUBLIC_* — it is not used on Vercel.)
 * Only PUBLIC values live here. Never add service-role keys to a client app.
 */
function readVite(): { url?: string; key?: string; maxZip?: string } {
  try {
    return {
      url: import.meta.env.VITE_SUPABASE_URL,
      key: import.meta.env.VITE_SUPABASE_ANON_KEY,
      maxZip: import.meta.env.VITE_MAX_ZIP_MB,
    };
  } catch {
    return {};
  }
}

function readNext(): { url?: string; key?: string } {
  try {
    return {
      url: process.env.NEXT_PUBLIC_SUPABASE_URL,
      key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    };
  } catch {
    return {};
  }
}

const vite = readVite();
const next = readNext();

export const SUPABASE_URL = (vite.url || next.url || "").trim();
export const SUPABASE_ANON_KEY = (vite.key || next.key || "").trim();
export const MAX_ZIP_MB = Math.max(1, Number(vite.maxZip) || 50);
export const MAX_THUMB_MB = 5;

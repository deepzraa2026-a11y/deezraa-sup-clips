import type { DownloadType, ScenePack } from "@/lib/types";

const DRIVE_HOSTS = ["drive.google.com", "docs.google.com", "drive.usercontent.google.com"];
const TELEGRAM_HOSTS = ["t.me", "telegram.me", "telegram.dog"];

function parseUrl(raw: string): URL | null {
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" ? u : null;
  } catch {
    return null;
  }
}

export function isTelegramUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const u = parseUrl(raw);
  return !!u && TELEGRAM_HOSTS.includes(u.hostname.replace(/^www\./, ""));
}

export function isDriveUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const u = parseUrl(raw);
  return !!u && DRIVE_HOSTS.includes(u.hostname);
}

export function detectDownloadType(raw: string | null | undefined): DownloadType {
  if (isTelegramUrl(raw)) return "telegram";
  if (isDriveUrl(raw)) return "drive";
  return "external";
}

export function extractDriveId(raw: string): string | null {
  const u = parseUrl(raw);
  if (!u || !DRIVE_HOSTS.includes(u.hostname)) return null;
  const m = u.pathname.match(/\/(?:file|document|presentation|spreadsheets)\/d\/([a-zA-Z0-9_-]{10,})/);
  if (m) return m[1];
  const id = u.searchParams.get("id");
  return id && /^[a-zA-Z0-9_-]{10,}$/.test(id) ? id : null;
}

export function isDriveFolder(raw: string): boolean {
  const u = parseUrl(raw);
  return !!u && DRIVE_HOSTS.includes(u.hostname) && /\/folders\//.test(u.pathname);
}

/** Builds the final href used by the Download button, or null when the link is not set yet. */
export function getDownloadHref(pack: Pick<ScenePack, "file_url">): string | null {
  const raw = pack.file_url;
  if (!raw) return null;
  const u = parseUrl(raw);
  if (!u) return null;

  if (DRIVE_HOSTS.includes(u.hostname)) {
    if (isDriveFolder(raw)) return u.toString();
    const id = extractDriveId(raw);
    return id ? `https://drive.google.com/uc?export=download&id=${id}` : u.toString();
  }

  return u.toString();
}

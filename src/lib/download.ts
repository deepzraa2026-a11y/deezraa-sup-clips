import type { ScenePack } from "@/lib/types";

const DRIVE_HOSTS = ["drive.google.com", "docs.google.com", "drive.usercontent.google.com"];

function parseUrl(raw: string, allowHttp = false): URL | null {
  try {
    const u = new URL(raw.trim());
    if (u.protocol === "https:") return u;
    if (allowHttp && u.protocol === "http:") return u;
    return null;
  } catch {
    return null;
  }
}

export function isDriveUrl(raw: string): boolean {
  const u = parseUrl(raw);
  return !!u && DRIVE_HOSTS.includes(u.hostname);
}

/** Extracts the file id from the common Google Drive share link formats. */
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

/** Validates any external download URL typed by an admin. Returns an error message or null. */
export function validateExternalUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v) return "Enter an external download URL.";
  const u = parseUrl(v);
  if (!u) return "The download link must be a valid https:// URL.";
  if (!u.hostname || !u.hostname.includes(".")) return "Enter a complete URL (e.g. https://drive.google.com/...).";
  if (isDriveUrl(v) && !isDriveFolder(v) && !extractDriveId(v)) {
    return "Could not find a Google Drive file ID. Use a “Share → Anyone with the link” URL.";
  }
  return null;
}

/** Backwards-compatible alias for Google Drive links. */
export function validateDriveUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v) return "Enter a Google Drive share link.";
  if (!parseUrl(v)) return "The link must be a valid https:// URL.";
  if (!isDriveUrl(v)) return "Only Google Drive links (drive.google.com) are supported.";
  if (!isDriveFolder(v) && !extractDriveId(v)) {
    return "Could not find a file ID in that link. Use a “Share → Anyone with the link” URL.";
  }
  return null;
}

/** Validates a thumbnail image URL (optional when empty). */
export function validateThumbnailUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  if (!parseUrl(v, false)) return "Thumbnail URL must be a valid https:// image link.";
  return null;
}

/** Builds the final href used by the Download button, or null when the link is unusable. */
export function getDownloadHref(pack: Pick<ScenePack, "download_type" | "file_url" | "title">): string | null {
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

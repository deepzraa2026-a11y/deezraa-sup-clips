import { Download, LinkIcon } from "lucide-react";
import { getDownloadHref, isTelegramUrl } from "@/lib/download";
import { recordDownload } from "@/lib/api";
import { TelegramIcon } from "@/components/ui/Icons";
import type { ScenePack } from "@/lib/types";

interface Props {
  pack: ScenePack;
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

/**
 * A real <a> link so downloads open cleanly in Telegram or Google Drive on desktop and mobile.
 */
export function DownloadButton({ pack, size = "md", className = "", label }: Props) {
  const href = pack.status === "published" ? getDownloadHref(pack) : null;
  const telegram = isTelegramUrl(pack.file_url);
  const sizeCls = size === "sm" ? "btn-sm" : size === "lg" ? "btn-lg" : "";

  if (!href) {
    return (
      <button type="button" disabled title="Add a Telegram or download link in src/data/scenePacks.ts" className={`btn btn-glass ${sizeCls} ${className}`}>
        <LinkIcon className="h-4 w-4" /> Add Telegram Link
      </button>
    );
  }

  const buttonText = label ?? (telegram ? "Download on Telegram" : "Download");

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => recordDownload(pack.id)}
      className={`btn btn-primary ${sizeCls} ${className}`}
    >
      {telegram ? <TelegramIcon className="h-4 w-4" /> : <Download className="h-4 w-4" />} {buttonText}
    </a>
  );
}

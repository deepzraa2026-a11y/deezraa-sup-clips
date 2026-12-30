import { Download, LinkIcon } from "lucide-react";
import { getDownloadHref } from "@/lib/download";
import { recordDownload } from "@/lib/api";
import type { ScenePack } from "@/lib/types";

interface Props {
  pack: ScenePack;
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

/**
 * A real <a> link (not a script-driven navigation) so downloads work on desktop and
 * on mobile browsers that block popups. The counter fires in the background.
 */
export function DownloadButton({ pack, size = "md", className = "", label = "Download" }: Props) {
  const href = pack.status === "published" ? getDownloadHref(pack) : null;
  const sizeCls = size === "sm" ? "btn-sm" : size === "lg" ? "btn-lg" : "";

  if (!href) {
    return (
      <button type="button" disabled title="This download link is currently unavailable" className={`btn btn-glass ${sizeCls} ${className}`}>
        <LinkIcon className="h-4 w-4" /> Link unavailable
      </button>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => recordDownload(pack.id)}
      className={`btn btn-primary ${sizeCls} ${className}`}
    >
      <Download className="h-4 w-4" /> {label}
    </a>
  );
}

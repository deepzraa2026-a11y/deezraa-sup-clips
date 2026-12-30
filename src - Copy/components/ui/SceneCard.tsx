import { Link } from "react-router-dom";
import { Calendar, Film } from "lucide-react";
import type { ScenePack } from "@/lib/types";
import { formatDate, itemsLabel } from "@/lib/format";
import { Thumbnail } from "@/components/ui/Thumbnail";
import { DownloadButton } from "@/components/ui/DownloadButton";

interface Props {
  pack: ScenePack;
  rank?: number;
  large?: boolean;
  index?: number;
}

export function SceneCard({ pack, rank, large = false, index = 0 }: Props) {
  const to = `/scene-packs/${pack.slug}`;
  const items = itemsLabel(pack.item_count, pack.item_type);

  return (
    <article
      className="glass glass-hover group reveal relative flex flex-col overflow-hidden rounded-3xl"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <Link to={to} className="relative block" aria-label={`View ${pack.title}`}>
        <Thumbnail src={pack.thumbnail_url} alt={`${pack.title} — ${pack.movie_name} scene pack thumbnail`} className={large ? "aspect-[16/10]" : "aspect-video"} />
        {pack.category && (
          <span className="glass-strong absolute left-3 top-3 rounded-full px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-white/90">
            {pack.category.name}
          </span>
        )}
        {rank != null && (
          <span className="absolute right-3 top-3 font-display text-3xl font-extrabold text-white/90 [text-shadow:0_2px_20px_rgba(0,0,0,0.8)]">
            {String(rank).padStart(2, "0")}
          </span>
        )}
        {items && (
          <span className="glass absolute bottom-3 right-3 rounded-full px-2.5 py-1 text-[0.68rem] font-medium text-white/80">{items}</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="line-clamp-1 font-display text-lg font-semibold leading-snug text-white">
            <Link to={to} className="transition-colors hover:text-gold">{pack.title}</Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-gold/90">
            <Film className="h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-1">{pack.movie_name}</span>
          </p>
        </div>

        {pack.description && <p className="line-clamp-2 text-sm leading-relaxed text-white/55">{pack.description}</p>}

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span className="flex items-center gap-1.5 whitespace-nowrap text-xs text-white/45">
            <Calendar className="h-3.5 w-3.5" /> {formatDate(pack.upload_date)}
          </span>
          <div className="flex items-center gap-2">
            <DownloadButton pack={pack} size="sm" />
          </div>
        </div>
      </div>
    </article>
  );
}

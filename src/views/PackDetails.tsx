import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Calendar, ChevronRight, Check, Download, ExternalLink, Film, Layers, Share2, HardDrive, Tag } from "lucide-react";
import { getPackBySlug, getRelatedPacks } from "@/lib/api";
import { useAsync } from "@/lib/useAsync";
import { useSeo } from "@/lib/seo";
import { formatDate, formatNumber, itemsLabel } from "@/lib/format";
import { Thumbnail } from "@/components/ui/Thumbnail";
import { DownloadButton } from "@/components/ui/DownloadButton";
import { SceneCard } from "@/components/ui/SceneCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ErrorState, FullPageSpinner } from "@/components/ui/States";
import NotFound from "@/views/NotFound";

export default function PackDetails() {
  const { slug = "" } = useParams();
  const { data: pack, loading, error, reload } = useAsync(() => getPackBySlug(slug), [slug]);
  const related = useAsync(async () => (pack ? getRelatedPacks(pack) : []), [pack?.id]);
  const [copied, setCopied] = useState(false);

  useSeo({
    title: pack ? `${pack.title} — ${pack.movie_name}` : "Scene pack",
    description: pack?.description ? pack.description.slice(0, 160) : pack ? `Download the ${pack.title} scene pack from ${pack.movie_name}.` : undefined,
    image: pack?.thumbnail_url,
    noindex: !pack,
  });

  if (loading) return <FullPageSpinner />;
  if (error) return <div className="px-5 py-16"><ErrorState message={error} onRetry={reload} /></div>;
  if (!pack) return <NotFound title="Scene pack not found" text="This scene pack doesn’t exist or is no longer published." />;

  const items = itemsLabel(pack.item_count, pack.item_type);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: pack.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* user cancelled */
    }
  };

  const meta = [
    { icon: Film, label: "Movie / Series", value: pack.movie_name },
    { icon: Tag, label: "Category", value: pack.category?.name ?? "Uncategorized" },
    { icon: Layers, label: pack.item_type === "images" ? "Images" : pack.item_type === "files" ? "Files" : "Clips", value: pack.item_count != null ? pack.item_count.toLocaleString("en-US") : "—" },
    { icon: HardDrive, label: "File size", value: pack.file_size_label || "—" },
    { icon: Calendar, label: "Upload date", value: formatDate(pack.upload_date) },
    { icon: Download, label: "Downloads", value: formatNumber(pack.downloads) },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-white/45">
        <Link to="/" className="hover:text-white">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/browse" className="hover:text-white">Browse</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="line-clamp-1 text-white/70">{pack.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
        <div className="reveal">
          <div className="glass-strong group overflow-hidden rounded-[2rem] p-2">
            <Thumbnail src={pack.thumbnail_url} alt={`${pack.title} — ${pack.movie_name} scene pack`} className="aspect-video rounded-[1.5rem]" priority />
          </div>
        </div>

        <aside className="reveal flex flex-col [animation-delay:120ms]">
          <div className="flex flex-wrap items-center gap-2">
            {pack.category && (
              <Link to={`/browse?category=${pack.category.slug}`} className="glass rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold transition-colors hover:border-gold/50">
                {pack.category.name}
              </Link>
            )}
            <span className="glass flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-white/60">
              {pack.download_type === "drive" ? <HardDrive className="h-3.5 w-3.5" /> : <ExternalLink className="h-3.5 w-3.5" />}
              {pack.download_type === "telegram" ? "Telegram" : pack.download_type === "drive" ? "Google Drive" : "External link"}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">{pack.title}</h1>
          <p className="mt-3 flex items-center gap-2 text-lg text-gold/90"><Film className="h-4 w-4" /> {pack.movie_name}</p>

          <dl className="glass mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/[0.06]">
            {meta.map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-[#0a0a0c]/80 p-4">
                <dt className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white/40">
                  <Icon className="h-3.5 w-3.5" /> {label}
                </dt>
                <dd className="mt-1.5 line-clamp-2 text-sm font-medium text-white">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <DownloadButton pack={pack} size="lg" className="flex-1" label={items ? `Download · ${items}` : "Download"} />
            <button onClick={share} className="btn btn-glass btn-lg" aria-label="Share this scene pack">
              {copied ? <><Check className="h-5 w-5 text-emerald-400" /> Copied</> : <><Share2 className="h-5 w-5" /> Share</>}
            </button>
          </div>
          <p className="mt-3 text-xs text-white/35">
            {pack.download_type === "drive" ? "Opens Google Drive in a new tab to start the download." : "Opens the external download link in a new tab."}
          </p>
        </aside>
      </div>

      <section className="glass mt-10 rounded-[2rem] p-6 sm:p-10">
        <h2 className="font-display text-xl font-semibold text-white">About this scene pack</h2>
        <p className="mt-4 max-w-3xl whitespace-pre-line text-[0.95rem] leading-relaxed text-white/65">
          {pack.description || "No description has been added for this scene pack yet."}
        </p>
      </section>

      {related.data && related.data.length > 0 && (
        <section className="mt-20">
          <SectionHeading eyebrow="More to explore" title="Related scene packs" linkTo="/browse" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.data.map((p, i) => <SceneCard key={p.id} pack={p} index={i} />)}
          </div>
        </section>
      )}
    </div>
  );
}

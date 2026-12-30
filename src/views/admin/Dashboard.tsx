import { useState } from "react";
import { Link } from "react-router-dom";
import { Download, Eye, EyeOff, FolderKanban, Layers, PlusCircle, Rocket } from "lucide-react";
import { listAllPacks, setPackStatus } from "@/lib/admin-api";
import { listCategories } from "@/lib/api";
import { useAsync } from "@/lib/useAsync";
import { useToast } from "@/context/ToastContext";
import { formatDate, formatNumber } from "@/lib/format";
import type { ScenePack } from "@/lib/types";
import { Thumbnail } from "@/components/ui/Thumbnail";
import { ErrorState, FullPageSpinner } from "@/components/ui/States";
import { StatusBadge } from "@/views/admin/PackList";

export default function Dashboard() {
  const toast = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);
  const { data, loading, error, reload } = useAsync(async () => {
    const [packs, categories] = await Promise.all([listAllPacks(), listCategories()]);
    return { packs, categories };
  }, []);

  async function toggleStatus(pack: ScenePack) {
    setBusyId(pack.id);
    try {
      const next = pack.status === "published" ? "draft" : "published";
      await setPackStatus(pack, next);
      toast.success(next === "published" ? "Scene pack published" : "Moved to drafts");
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update status");
    } finally {
      setBusyId(null);
    }
  }

  if (loading && !data) return <FullPageSpinner />;
  if (error || !data) return <ErrorState message={error ?? undefined} onRetry={reload} />;

  const { packs, categories } = data;
  const published = packs.filter((p) => p.status === "published").length;
  const downloads = packs.reduce((a, p) => a + p.downloads, 0);
  const recent = packs.slice(0, 6);

  const stats = [
    { label: "Total scene packs", value: packs.length, sub: `${published} published · ${packs.length - published} drafts`, icon: Layers },
    { label: "Total downloads", value: downloads, sub: "All time across published packs", icon: Download },
    { label: "Categories", value: categories.length, sub: "Organise your scene library", icon: FolderKanban },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Overview</span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">Dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/admin/categories" className="btn btn-glass">
            <FolderKanban className="h-4 w-4" /> Categories
          </Link>
          <Link to="/admin/packs/new" className="btn btn-primary">
            <PlusCircle className="h-4 w-4" /> Add scene pack
          </Link>
        </div>
      </header>

      <div className="grid gap-5 sm:grid-cols-3">
        {stats.map(({ label, value, sub, icon: Icon }, i) => (
          <div
            key={label}
            className="glass reveal rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-0.5"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">{label}</p>
              <Icon className="h-5 w-5 text-gold" />
            </div>
            <p className="mt-4 font-display text-4xl font-bold text-white">{formatNumber(value)}</p>
            <p className="mt-1 text-xs text-white/40">{sub}</p>
          </div>
        ))}
      </div>

      <section className="glass reveal rounded-3xl p-5 sm:p-7 [animation-delay:180ms]">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-white">Recent scene packs</h2>
          <Link to="/admin/packs" className="text-sm text-white/50 hover:text-gold">Manage all</Link>
        </div>
        {recent.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            <Rocket className="mb-4 h-8 w-8 text-gold" />
            <p className="font-medium text-white">No scene packs yet</p>
            <p className="mt-1 text-sm text-white/50">Create a category, then add your first scene pack with an external download URL.</p>
            <div className="mt-5 flex gap-3">
              <Link to="/admin/categories" className="btn btn-glass btn-sm">Add category</Link>
              <Link to="/admin/packs/new" className="btn btn-primary btn-sm">Add scene pack</Link>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-white/[0.06]">
            {recent.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-4 py-3 sm:flex-nowrap sm:px-2">
                <Link to={`/admin/packs/${p.id}/edit`} className="flex min-w-0 flex-1 items-center gap-4 transition-opacity hover:opacity-85">
                  <Thumbnail src={p.thumbnail_url} alt="" className="h-14 w-24 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-white">{p.title}</p>
                    <p className="truncate text-xs text-white/45">
                      {p.movie_name} · {formatDate(p.upload_date)} · {formatNumber(p.downloads)} downloads
                    </p>
                  </div>
                </Link>
                <div className="flex items-center gap-2">
                  <StatusBadge status={p.status} />
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => toggleStatus(p)}
                    className="btn btn-glass btn-sm !px-3"
                    title={p.status === "published" ? "Unpublish" : "Publish"}
                    aria-label={p.status === "published" ? `Unpublish ${p.title}` : `Publish ${p.title}`}
                  >
                    {p.status === "published" ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

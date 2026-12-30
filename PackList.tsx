import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, ExternalLink, Pencil, PlusCircle, Search, Star, Trash2 } from "lucide-react";
import { deletePack, listAllPacks, setPackStatus, updatePack } from "@/lib/admin-api";
import { useAsync } from "@/lib/useAsync";
import { useToast } from "@/context/ToastContext";
import { formatDate } from "@/lib/format";
import type { PackStatus, ScenePack } from "@/lib/types";
import { Thumbnail } from "@/components/ui/Thumbnail";
import { EmptyState, ErrorState, FullPageSpinner } from "@/components/ui/States";
import { ConfirmDialog } from "@/views/admin/ConfirmDialog";

export function StatusBadge({ status }: { status: PackStatus }) {
  return status === "published" ? (
    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-emerald-300">Published</span>
  ) : (
    <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-white/55">Draft</span>
  );
}

export default function PackList() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(listAllPacks, []);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | PackStatus>("all");
  const [toDelete, setToDelete] = useState<ScenePack | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const s = search.trim().toLowerCase();
    return (data ?? []).filter(
      (p) =>
        (filter === "all" || p.status === filter) &&
        (!s || p.title.toLowerCase().includes(s) || p.movie_name.toLowerCase().includes(s)),
    );
  }, [data, search, filter]);

  async function run(id: string, fn: () => Promise<unknown>, ok: string) {
    setBusyId(id);
    try {
      await fn();
      toast.success(ok);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deletePack(toDelete);
      toast.success("Scene pack deleted");
      setToDelete(null);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  if (loading && !data) return <FullPageSpinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Library</span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">Scene packs</h1>
        </div>
        <Link to="/admin/packs/new" className="btn btn-primary"><PlusCircle className="h-4 w-4" /> Add scene pack</Link>
      </header>

      <div className="glass flex flex-col gap-3 rounded-3xl p-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title or movie…" aria-label="Search" className="input !rounded-full !pl-11" />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value as "all" | PackStatus)} aria-label="Status filter" className="input !rounded-full sm:!w-44">
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title={data && data.length > 0 ? "No matching scene packs" : "No scene packs yet"}
          text={data && data.length > 0 ? "Try changing your search or filter." : "Add your first scene pack to see it here."}
          action={<Link to="/admin/packs/new" className="btn btn-primary btn-sm">Add scene pack</Link>}
        />
      ) : (
        <ul className="space-y-3">
          {rows.map((p) => {
            const busy = busyId === p.id;
            return (
              <li key={p.id} className="glass flex flex-col gap-4 rounded-3xl p-4 sm:flex-row sm:items-center">
                <Thumbnail src={p.thumbnail_url} alt="" className="aspect-video w-full shrink-0 rounded-2xl sm:h-20 sm:w-36" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-medium text-white">{p.title}</h2>
                    <StatusBadge status={p.status} />
                    {p.is_featured && <span title="Featured"><Star className="h-4 w-4 fill-gold text-gold" /></span>}
                  </div>
                  <p className="mt-1 truncate text-sm text-white/50">
                    {p.movie_name} · {p.category?.name ?? "Uncategorized"} · {formatDate(p.upload_date)} · {p.downloads} downloads
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    disabled={busy}
                    onClick={() => run(p.id, () => setPackStatus(p, p.status === "published" ? "draft" : "published"), p.status === "published" ? "Unpublished" : "Published")}
                    className="btn btn-glass btn-sm"
                    title={p.status === "published" ? "Unpublish" : "Publish"}
                  >
                    {p.status === "published" ? <><EyeOff className="h-4 w-4" /> Unpublish</> : <><Eye className="h-4 w-4" /> Publish</>}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => run(p.id, () => updatePack(p.id, { is_featured: !p.is_featured }), p.is_featured ? "Removed from featured" : "Marked as featured")}
                    className="btn btn-glass btn-sm !px-3"
                    aria-label={p.is_featured ? "Remove from featured" : "Mark as featured"}
                    title="Toggle featured"
                  >
                    <Star className={`h-4 w-4 ${p.is_featured ? "fill-gold text-gold" : ""}`} />
                  </button>
                  {p.status === "published" && (
                    <Link to={`/scene-packs/${p.slug}`} target="_blank" className="btn btn-glass btn-sm !px-3" aria-label="View on site" title="View on site">
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  )}
                  <Link to={`/admin/packs/${p.id}/edit`} className="btn btn-glass btn-sm"><Pencil className="h-4 w-4" /> Edit</Link>
                  <button onClick={() => setToDelete(p)} className="btn btn-danger btn-sm !px-3" aria-label="Delete" title="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete scene pack?"
        message={toDelete ? `“${toDelete.title}” will be permanently removed from the website.` : ""}
        confirmLabel="Delete"
        busy={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

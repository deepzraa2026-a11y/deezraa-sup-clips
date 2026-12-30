import { useMemo, useState, type FormEvent } from "react";
import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { createCategory, deleteCategory, listAllPacks, renameCategory } from "@/lib/admin-api";
import { listCategories } from "@/lib/api";
import { useAsync } from "@/lib/useAsync";
import { useToast } from "@/context/ToastContext";
import type { Category } from "@/lib/types";
import { EmptyState, ErrorState, FullPageSpinner } from "@/components/ui/States";
import { ConfirmDialog } from "@/views/admin/ConfirmDialog";

export default function Categories() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(async () => {
    const [categories, packs] = await Promise.all([listCategories(), listAllPacks()]);
    return { categories, packs };
  }, []);

  const [name, setName] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of data?.packs ?? []) if (p.category_id) m.set(p.category_id, (m.get(p.category_id) ?? 0) + 1);
    return m;
  }, [data]);

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    setAdding(true);
    try {
      await createCategory(name);
      setName("");
      toast.success("Category added");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add category");
    } finally {
      setAdding(false);
    }
  }

  async function onSave() {
    if (!editing) return;
    setSaving(true);
    try {
      await renameCategory(editing.id, editing.name);
      setEditing(null);
      toast.success("Category updated");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update category");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteCategory(toDelete.id);
      toast.success("Category deleted");
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete category");
    } finally {
      setDeleting(false);
    }
  }

  if (loading && !data) return <FullPageSpinner />;
  if (error || !data) return <ErrorState message={error ?? undefined} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <header>
        <span className="eyebrow">Organise</span>
        <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">Categories</h1>
      </header>

      <form onSubmit={onAdd} className="glass flex flex-col gap-3 rounded-3xl p-4 sm:flex-row">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="New category name (e.g. Action, Thriller, K-Drama)" aria-label="New category name" className="input !rounded-full" />
        <button type="submit" disabled={adding || !name.trim()} className="btn btn-primary shrink-0">
          {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add category
        </button>
      </form>

      {data.categories.length === 0 ? (
        <EmptyState title="No categories yet" text="Add a category above, then assign it to your scene packs." />
      ) : (
        <ul className="space-y-3">
          {data.categories.map((c) => {
            const isEditing = editing?.id === c.id;
            return (
              <li key={c.id} className="glass flex items-center gap-3 rounded-3xl p-4">
                {isEditing ? (
                  <input
                    autoFocus
                    value={editing.name}
                    maxLength={60}
                    onChange={(e) => setEditing({ id: c.id, name: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void onSave();
                      if (e.key === "Escape") setEditing(null);
                    }}
                    aria-label="Category name"
                    className="input !py-2"
                  />
                ) : (
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-white">{c.name}</p>
                    <p className="text-xs text-white/40">/{c.slug} · {counts.get(c.id) ?? 0} scene pack{(counts.get(c.id) ?? 0) === 1 ? "" : "s"}</p>
                  </div>
                )}
                <div className="ml-auto flex shrink-0 gap-2">
                  {isEditing ? (
                    <>
                      <button onClick={onSave} disabled={saving || !editing.name.trim()} className="btn btn-primary btn-sm !px-3" aria-label="Save">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                      </button>
                      <button onClick={() => setEditing(null)} className="btn btn-glass btn-sm !px-3" aria-label="Cancel"><X className="h-4 w-4" /></button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => setEditing({ id: c.id, name: c.name })} className="btn btn-glass btn-sm !px-3" aria-label={`Edit ${c.name}`}><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => setToDelete(c)} className="btn btn-danger btn-sm !px-3" aria-label={`Delete ${c.name}`}><Trash2 className="h-4 w-4" /></button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete category?"
        message={toDelete ? `“${toDelete.name}” will be removed. ${counts.get(toDelete.id) ?? 0} scene pack(s) in it will become uncategorized (they are not deleted).` : ""}
        confirmLabel="Delete"
        busy={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={onDelete}
      />
    </div>
  );
}

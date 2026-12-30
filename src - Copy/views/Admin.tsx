import { useMemo, useState, type FormEvent } from "react";
import { Check, Copy, Download, Edit3, Plus, RotateCcw, Sparkles, Tag, Trash2 } from "lucide-react";
import { CATEGORIES as LIVE_CATEGORIES, SCENE_PACKS as LIVE_PACKS, TELEGRAM_CHANNEL_URL as LIVE_TG, type StaticScenePackInput } from "@/data/scenePacks";
import { slugify, todayISO } from "@/lib/format";
import { useSeo } from "@/lib/seo";
import type { Category, ItemType } from "@/lib/types";
import { TelegramIcon } from "@/components/ui/Icons";

function buildScenePacksTs(telegramUrl: string, categories: Category[], packs: StaticScenePackInput[]): string {
  const esc = (v: string) => JSON.stringify(v);
  const catLines = categories
    .map(
      (c) =>
        `  { id: ${esc(c.id)}, name: ${esc(c.name)}, slug: ${esc(c.slug)}, created_at: ${esc(c.created_at)} },`,
    )
    .join("\n");

  const packLines = packs
    .map((p) => {
      return [
        "  {",
        `    id: ${esc(p.id)},`,
        `    title: ${esc(p.title)},`,
        `    slug: ${esc(p.slug)},`,
        `    movie_name: ${esc(p.movie_name)},`,
        `    description: ${esc(p.description)},`,
        `    category_id: ${p.category_id ? esc(p.category_id) : "null"},`,
        `    thumbnail_url: ${p.thumbnail_url ? esc(p.thumbnail_url) : "null"},`,
        `    file_url: ${p.file_url ? esc(p.file_url) : "null"},`,
        `    file_size_label: ${p.file_size_label ? esc(p.file_size_label) : "null"},`,
        `    item_count: ${p.item_count != null ? p.item_count : "null"},`,
        `    item_type: ${esc(p.item_type ?? "clips")},`,
        `    status: ${esc(p.status ?? "published")},`,
        `    is_featured: ${Boolean(p.is_featured)},`,
        `    upload_date: ${esc(p.upload_date)},`,
        `    downloads: ${p.downloads ?? 0},`,
        "  },",
      ].join("\n");
    })
    .join("\n");

  return `import type { Category, ItemType, PackStatus } from "@/lib/types";

export const TELEGRAM_CHANNEL_URL = ${esc(telegramUrl.trim())};

export const CATEGORIES: Category[] = [
${catLines}
];

export interface StaticScenePackInput {
  id: string;
  title: string;
  slug: string;
  movie_name: string;
  description: string;
  category_id: string | null;
  thumbnail_url: string | null;
  file_url: string | null;
  file_size_label?: string | null;
  item_count?: number | null;
  item_type?: ItemType;
  status?: PackStatus;
  is_featured?: boolean;
  upload_date: string;
  downloads?: number;
}

export const SCENE_PACKS: StaticScenePackInput[] = [
${packLines}
];
`;
}

const EMPTY_FORM = {
  id: "",
  title: "",
  movie_name: "",
  description: "",
  category_id: LIVE_CATEGORIES[0]?.id ?? "",
  thumbnail_url: "",
  file_url: LIVE_TG,
  file_size_label: "",
  item_count: "",
  item_type: "clips" as ItemType,
  is_featured: true,
  upload_date: todayISO(),
};

export default function Admin() {
  useSeo({ title: "Admin Pack Builder", noindex: true });

  const [telegramUrl, setTelegramUrl] = useState(LIVE_TG);
  const [categories, setCategories] = useState<Category[]>(LIVE_CATEGORIES);
  const [packs, setPacks] = useState<StaticScenePackInput[]>(LIVE_PACKS);
  const [newCategory, setNewCategory] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const generatedCode = useMemo(
    () => buildScenePacksTs(telegramUrl, categories, packs),
    [telegramUrl, categories, packs],
  );

  function flash(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 3000);
  }

  function addCategory(e: FormEvent) {
    e.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
    const slug = slugify(name) || `cat-${Date.now()}`;
    if (categories.some((c) => c.slug === slug)) {
      flash("That category already exists.");
      return;
    }
    const created: Category = { id: slug, name, slug, created_at: new Date().toISOString() };
    setCategories((prev) => [...prev, created]);
    setNewCategory("");
    flash(`Added category "${name}".`);
  }

  function removeCategory(id: string) {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setPacks((prev) => prev.map((p) => (p.category_id === id ? { ...p, category_id: null } : p)));
  }

  function startEdit(pack: StaticScenePackInput) {
    setEditingId(pack.id);
    setForm({
      id: pack.id,
      title: pack.title,
      movie_name: pack.movie_name,
      description: pack.description,
      category_id: pack.category_id ?? "",
      thumbnail_url: pack.thumbnail_url ?? "",
      file_url: pack.file_url ?? "",
      file_size_label: pack.file_size_label ?? "",
      item_count: pack.item_count != null ? String(pack.item_count) : "",
      item_type: pack.item_type ?? "clips",
      is_featured: Boolean(pack.is_featured),
      upload_date: pack.upload_date || todayISO(),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category_id: categories[0]?.id ?? "", file_url: telegramUrl, upload_date: todayISO() });
  }

  function savePack(e: FormEvent) {
    e.preventDefault();
    const title = form.title.trim();
    const movie = form.movie_name.trim();
    if (!title || !movie) {
      flash("Enter both a Title and Movie / Series name.");
      return;
    }
    const baseSlug = slugify(title) || `pack-${Date.now()}`;
    const existing = editingId ? packs.find((p) => p.id === editingId) : null;
    const id = existing ? existing.id : `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
    const slug = existing ? existing.slug : packs.some((p) => p.slug === baseSlug) ? `${baseSlug}-${Math.random().toString(36).slice(2, 5)}` : baseSlug;

    const item: StaticScenePackInput = {
      id,
      title,
      slug,
      movie_name: movie,
      description: form.description.trim(),
      category_id: form.category_id || null,
      thumbnail_url: form.thumbnail_url.trim() || null,
      file_url: form.file_url.trim() || null,
      file_size_label: form.file_size_label.trim() || null,
      item_count: form.item_count.trim() ? Number(form.item_count) : null,
      item_type: form.item_type,
      status: "published",
      is_featured: form.is_featured,
      upload_date: form.upload_date || todayISO(),
      downloads: existing?.downloads ?? 0,
    };

    if (existing) {
      setPacks((prev) => prev.map((p) => (p.id === existing.id ? item : p)));
      flash(`Updated "${title}". Download or copy scenePacks.ts to publish.`);
    } else {
      setPacks((prev) => [item, ...prev]);
      flash(`Added "${title}". Download or copy scenePacks.ts to publish.`);
    }
    resetForm();
  }

  function deletePack(id: string) {
    setPacks((prev) => prev.filter((p) => p.id !== id));
    if (editingId === id) resetForm();
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      flash("Copied scenePacks.ts to clipboard!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      flash("Could not copy automatically — use Download scenePacks.ts instead.");
    }
  }

  function downloadFile() {
    const blob = new Blob([generatedCode], { type: "text/typescript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "scenePacks.ts";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flash("Downloaded scenePacks.ts — replace src/data/scenePacks.ts and push in GitHub Desktop.");
  }

  function resetAll() {
    setTelegramUrl(LIVE_TG);
    setCategories(LIVE_CATEGORIES);
    setPacks(LIVE_PACKS);
    resetForm();
    flash("Reset back to live site data.");
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-5 pb-16 sm:px-8">
      <header className="reveal flex flex-wrap items-end justify-between gap-5">
        <div>
          <span className="eyebrow">No-Backend Pack Builder</span>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">Admin</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/55">
            Add or edit your Telegram scene packs below, then click <strong className="text-white">Download scenePacks.ts</strong>,
            replace <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-gold">src/data/scenePacks.ts</code> in your repo,
            and push in GitHub Desktop to update your live site.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={downloadFile} className="btn btn-primary btn-sm">
            <Download className="h-4 w-4" /> Download scenePacks.ts
          </button>
          <button type="button" onClick={copyCode} className="btn btn-glass btn-sm">
            {copied ? <><Check className="h-4 w-4 text-gold" /> Copied</> : <><Copy className="h-4 w-4" /> Copy code</>}
          </button>
          <button type="button" onClick={resetAll} className="btn btn-glass btn-sm" title="Reset to live site data">
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        </div>
      </header>

      {notice && (
        <div role="status" className="glass-strong rounded-2xl border border-gold/40 bg-gold/10 px-5 py-3 text-sm text-gold">
          {notice}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <form onSubmit={savePack} className="glass-strong space-y-5 rounded-[2rem] p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-white">
              {editingId ? "Edit scene pack" : "Add new scene pack"}
            </h2>
            {editingId && (
              <button type="button" onClick={resetForm} className="text-xs text-white/50 hover:text-white">
                Cancel edit
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="p-title">Pack title *</label>
              <input
                id="p-title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Vikram 4K Scene Pack"
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="p-movie">Movie / Series name *</label>
              <input
                id="p-movie"
                required
                value={form.movie_name}
                onChange={(e) => setForm({ ...form, movie_name: e.target.value })}
                placeholder="e.g. Vikram"
                className="input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="p-cat">Category</label>
              <select
                id="p-cat"
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="input"
              >
                <option value="">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="p-date">Upload date</label>
              <input
                id="p-date"
                type="date"
                value={form.upload_date}
                onChange={(e) => setForm({ ...form, upload_date: e.target.value })}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="p-url">Telegram post link (or Google Drive link)</label>
            <input
              id="p-url"
              type="url"
              value={form.file_url}
              onChange={(e) => setForm({ ...form, file_url: e.target.value })}
              placeholder="Paste your Telegram post link"
              className="input"
            />
          </div>

          <div>
            <label className="label" htmlFor="p-thumb">Thumbnail URL (or /thumbnails/image.jpg)</label>
            <input
              id="p-thumb"
              value={form.thumbnail_url}
              onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })}
              placeholder="/thumbnails/sample-action.svg or image URL"
              className="input"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="p-size">File size</label>
              <input
                id="p-size"
                value={form.file_size_label}
                onChange={(e) => setForm({ ...form, file_size_label: e.target.value })}
                placeholder="1.2 GB"
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="p-count">Item count</label>
              <input
                id="p-count"
                type="number"
                min={0}
                value={form.item_count}
                onChange={(e) => setForm({ ...form, item_count: e.target.value })}
                placeholder="85"
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="p-type">Type</label>
              <select
                id="p-type"
                value={form.item_type}
                onChange={(e) => setForm({ ...form, item_type: e.target.value as ItemType })}
                className="input"
              >
                <option value="clips">Clips</option>
                <option value="images">Images</option>
                <option value="files">Files</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="p-desc">Description</label>
            <textarea
              id="p-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short description of the clips, quality, FPS..."
              className="input !rounded-2xl"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-3 text-sm text-white/80">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              className="h-4 w-4 accent-[#e6c27a]"
            />
            <Sparkles className="h-4 w-4 text-gold" /> Feature on Home page
          </label>

          <button type="submit" className="btn btn-primary btn-lg w-full">
            <Plus className="h-5 w-5" /> {editingId ? "Update pack in list" : "Add pack to list"}
          </button>
        </form>

        <div className="space-y-6">
          <section className="glass rounded-[2rem] p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <TelegramIcon className="h-5 w-5 text-gold" /> Telegram Channel
            </h2>
            <input
              type="url"
              value={telegramUrl}
              onChange={(e) => setTelegramUrl(e.target.value)}
              placeholder="Paste your Telegram channel URL"
              className="input mt-3"
            />
          </section>

          <section className="glass rounded-[2rem] p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Tag className="h-4 w-4 text-gold" /> Categories ({categories.length})
            </h2>
            <form onSubmit={addCategory} className="mt-3 flex gap-2">
              <input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="New category..."
                className="input flex-1"
              />
              <button type="submit" className="btn btn-glass btn-sm shrink-0">Add</button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((c) => (
                <span key={c.id} className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs text-white/80">
                  {c.name}
                  <button
                    type="button"
                    aria-label={`Remove ${c.name}`}
                    onClick={() => removeCategory(c.id)}
                    className="text-white/40 hover:text-red-400"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </section>

          <section className="glass rounded-[2rem] p-6">
            <h2 className="font-display text-lg font-bold text-white">Scene Packs ({packs.length})</h2>
            <ul className="mt-4 max-h-[420px] space-y-3 overflow-y-auto pr-1">
              {packs.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{p.title}</p>
                    <p className="truncate text-xs text-white/45">
                      {p.movie_name} {p.file_size_label ? `• ${p.file_size_label}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      aria-label={`Edit ${p.title}`}
                      className="btn btn-glass !h-9 !w-9 !p-0"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePack(p.id)}
                      aria-label={`Delete ${p.title}`}
                      className="btn btn-glass !h-9 !w-9 !p-0 hover:!text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
              {packs.length === 0 && (
                <li className="py-6 text-center text-sm text-white/45">No packs yet. Add your first pack on the left.</li>
              )}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

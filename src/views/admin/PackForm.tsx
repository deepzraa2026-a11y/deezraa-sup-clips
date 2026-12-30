import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Image as ImageIcon, Link2, Loader2, Save } from "lucide-react";
import { createPack, getPackById, updatePack } from "@/lib/admin-api";
import { listCategories } from "@/lib/api";
import { isDriveUrl, validateExternalUrl, validateThumbnailUrl } from "@/lib/download";
import { randomSuffix, slugify, todayISO } from "@/lib/format";
import { useAsync } from "@/lib/useAsync";
import { useToast } from "@/context/ToastContext";
import type { Category, DownloadType, ItemType, PackInput, PackStatus, ScenePack } from "@/lib/types";
import { ErrorState, FullPageSpinner } from "@/components/ui/States";

export default function PackForm() {
  const { id } = useParams();
  const editing = !!id;
  const cats = useAsync(listCategories, []);
  const pack = useAsync(async () => (id ? getPackById(id) : null), [id]);

  if (cats.loading || pack.loading) return <FullPageSpinner />;
  if (cats.error) return <ErrorState message={cats.error} onRetry={cats.reload} />;
  if (pack.error) return <ErrorState message={pack.error} onRetry={pack.reload} />;
  if (editing && !pack.data) return <ErrorState message="That scene pack no longer exists." />;

  return <FormBody key={id ?? "new"} initial={pack.data} categories={cats.data ?? []} />;
}

function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-white/35">{hint}</p>}
    </div>
  );
}

function FormBody({ initial, categories }: { initial: ScenePack | null; categories: Category[] }) {
  const navigate = useNavigate();
  const toast = useToast();
  const editing = !!initial;

  const [title, setTitle] = useState(initial?.title ?? "");
  const [movie, setMovie] = useState(initial?.movie_name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(initial?.thumbnail_url ?? "");
  const [thumbFailedUrl, setThumbFailedUrl] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState(initial?.file_url ?? "");
  const [sizeLabel, setSizeLabel] = useState(initial?.file_size_label ?? "");
  const [uploadDate, setUploadDate] = useState(initial?.upload_date ?? todayISO());
  const [itemCount, setItemCount] = useState(initial?.item_count != null ? String(initial.item_count) : "");
  const [itemType, setItemType] = useState<ItemType>(initial?.item_type ?? "clips");
  const [status, setStatus] = useState<PackStatus>(initial?.status ?? "draft");
  const [featured, setFeatured] = useState(initial?.is_featured ?? false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const trimmedThumb = thumbnailUrl.trim();
  const showThumbPreview = !!trimmedThumb && /^https:\/\//i.test(trimmedThumb) && thumbFailedUrl !== trimmedThumb;

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (title.trim().length < 2) e.title = "Enter a title (at least 2 characters).";
    if (!movie.trim()) e.movie = "Enter the movie or series name.";
    if (description.length > 5000) e.description = "Description is too long (max 5000 characters).";
    if (!uploadDate) e.date = "Choose an upload date.";
    if (itemCount && (!/^\d+$/.test(itemCount) || Number(itemCount) > 1_000_000)) e.count = "Enter a whole number.";

    const thumbErr = validateThumbnailUrl(thumbnailUrl);
    if (thumbErr) e.thumb = thumbErr;

    if (downloadUrl.trim() || status === "published") {
      const dlErr = validateExternalUrl(downloadUrl);
      if (dlErr) e.download = dlErr;
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (saving || !validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSaving(true);
    try {
      const cleanUrl = downloadUrl.trim() || null;
      const downloadType: DownloadType = cleanUrl && isDriveUrl(cleanUrl) ? "drive" : "external";

      const payload: PackInput = {
        title: title.trim(),
        slug: initial?.slug ?? `${slugify(title) || "scene-pack"}-${randomSuffix()}`,
        movie_name: movie.trim(),
        description: description.trim(),
        category_id: categoryId || null,
        thumbnail_url: trimmedThumb || null,
        thumbnail_path: null,
        download_type: downloadType,
        file_url: cleanUrl,
        file_path: null,
        file_size_label: sizeLabel.trim() || null,
        file_size_bytes: null,
        item_count: itemCount ? Number(itemCount) : null,
        item_type: itemType,
        status: status === "published" && !cleanUrl ? "draft" : status,
        is_featured: featured,
        upload_date: uploadDate,
      };

      if (initial) await updatePack(initial.id, payload);
      else await createPack(payload);

      toast.success(initial ? "Scene pack updated" : "Scene pack created");
      navigate("/admin/packs");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save the scene pack");
    } finally {
      setSaving(false);
    }
  }

  const errCls = (k: string) => (errors[k] ? "!border-red-500/60" : "");
  const Err = ({ k }: { k: string }) => (errors[k] ? <p role="alert" className="mt-1.5 text-xs text-red-400">{errors[k]}</p> : null);

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 pb-24">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/admin/packs" className="mb-3 inline-flex items-center gap-2 text-sm text-white/50 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to scene packs
          </Link>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
            {editing ? "Edit scene pack" : "Add new scene pack"}
          </h1>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* LEFT: details + external download */}
        <div className="space-y-6">
          <section className="glass reveal space-y-5 rounded-3xl p-6">
            <h2 className="font-display text-lg font-semibold text-white">Details</h2>
            <Field label="Title *" htmlFor="title">
              <input
                id="title"
                value={title}
                maxLength={140}
                onChange={(e) => setTitle(e.target.value)}
                className={`input ${errCls("title")}`}
                placeholder="e.g. Rooftop Chase — 4K Scene Pack"
              />
              <Err k="title" />
            </Field>
            <Field label="Movie / Series name *" htmlFor="movie">
              <input
                id="movie"
                value={movie}
                maxLength={140}
                onChange={(e) => setMovie(e.target.value)}
                className={`input ${errCls("movie")}`}
                placeholder="e.g. Movie or web series title"
              />
              <Err k="movie" />
            </Field>
            <Field label="Description" htmlFor="desc" hint={`${description.length}/5000`}>
              <textarea
                id="desc"
                rows={5}
                value={description}
                maxLength={5000}
                onChange={(e) => setDescription(e.target.value)}
                className={`input resize-y ${errCls("description")}`}
                placeholder="What’s inside this pack? Resolution, scene highlights, usage notes…"
              />
              <Err k="description" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Category"
                htmlFor="cat"
                hint={categories.length === 0 ? "No categories yet — create one in Categories." : undefined}
              >
                <select id="cat" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input">
                  <option value="">Uncategorized</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Upload date" htmlFor="date">
                <input id="date" type="date" value={uploadDate} onChange={(e) => setUploadDate(e.target.value)} className={`input ${errCls("date")}`} />
                <Err k="date" />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Number of items" htmlFor="count">
                <input
                  id="count"
                  inputMode="numeric"
                  value={itemCount}
                  onChange={(e) => setItemCount(e.target.value.trim())}
                  className={`input ${errCls("count")}`}
                  placeholder="e.g. 24"
                />
                <Err k="count" />
              </Field>
              <Field label="Item type" htmlFor="itype">
                <select id="itype" value={itemType} onChange={(e) => setItemType(e.target.value as ItemType)} className="input">
                  <option value="clips">Clips</option>
                  <option value="images">Images</option>
                  <option value="files">Files</option>
                </select>
              </Field>
              <Field label="File size" htmlFor="size">
                <input
                  id="size"
                  value={sizeLabel}
                  maxLength={30}
                  onChange={(e) => setSizeLabel(e.target.value)}
                  className="input"
                  placeholder="e.g. 480 MB"
                />
              </Field>
            </div>
          </section>

          <section className="glass reveal space-y-5 rounded-3xl p-6 [animation-delay:80ms]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-white">External Download URL</h2>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-white/55">
                External links only
              </span>
            </div>
            <Field
              label={status === "published" ? "Download URL *" : "Download URL"}
              htmlFor="downloadUrl"
              hint="Paste any https:// link (Google Drive share links are automatically converted to direct downloads; MEGA, MediaFire, Gofile, Dropbox, etc. are also supported)."
            >
              <div className="relative">
                <Link2 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                <input
                  id="downloadUrl"
                  type="url"
                  value={downloadUrl}
                  onChange={(e) => setDownloadUrl(e.target.value)}
                  className={`input !pl-11 ${errCls("download")}`}
                  placeholder="https://drive.google.com/file/d/…/view?usp=sharing"
                />
              </div>
              <Err k="download" />
            </Field>
            {downloadUrl.trim() && /^https:\/\//i.test(downloadUrl.trim()) && (
              <a
                href={downloadUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-gold hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Test link in new tab
              </a>
            )}
          </section>
        </div>

        {/* RIGHT: thumbnail URL + publishing */}
        <div className="space-y-6">
          <section className="glass reveal space-y-4 rounded-3xl p-6 [animation-delay:120ms]">
            <h2 className="font-display text-lg font-semibold text-white">Thumbnail URL</h2>
            <Field label="Image URL" htmlFor="thumbUrl" hint="Use a direct https:// image URL (16:9 aspect ratio recommended).">
              <input
                id="thumbUrl"
                type="url"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                className={`input ${errCls("thumb")}`}
                placeholder="https://images.example.com/poster.jpg"
              />
              <Err k="thumb" />
            </Field>
            <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/15 bg-white/[0.03]">
              {showThumbPreview ? (
                <img
                  src={trimmedThumb}
                  alt="Thumbnail preview"
                  onError={() => setThumbFailedUrl(trimmedThumb)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 px-4 text-center">
                  <ImageIcon className="h-8 w-8 text-white/25" />
                  <span className="text-xs text-white/40">
                    {thumbFailedUrl === trimmedThumb && trimmedThumb
                      ? "Could not load image from this URL."
                      : "Paste a thumbnail URL above to preview"}
                  </span>
                </div>
              )}
            </div>
          </section>

          <section className="glass reveal space-y-5 rounded-3xl p-6 [animation-delay:160ms]">
            <h2 className="font-display text-lg font-semibold text-white">Publishing</h2>
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white/[0.04] p-1.5" role="radiogroup" aria-label="Status">
              {(["draft", "published"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={status === s}
                  onClick={() => setStatus(s)}
                  className={`rounded-xl px-3 py-2.5 text-sm font-medium capitalize transition-all ${
                    status === s
                      ? s === "published"
                        ? "bg-emerald-400/15 text-emerald-300"
                        : "bg-white/12 text-white"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  {s === "draft" ? "Save as draft" : "Publish"}
                </button>
              ))}
            </div>
            <label className="flex cursor-pointer items-center gap-3 text-sm text-white/75">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#e6c27a]"
              />
              Show in “Featured” on the home page
            </label>
            <button type="submit" disabled={saving} className="btn btn-primary btn-lg w-full">
              {saving ? (
                <><Loader2 className="h-5 w-5 animate-spin" /> Saving…</>
              ) : (
                <><Save className="h-5 w-5" /> {editing ? "Save changes" : status === "published" ? "Publish scene pack" : "Save draft"}</>
              )}
            </button>
          </section>
        </div>
      </div>
    </form>
  );
}

import { CATEGORIES, SCENE_PACKS } from "@/data/scenePacks";
import { detectDownloadType } from "@/lib/download";
import type { Category, ScenePack, SortKey } from "@/lib/types";

const categoryMap = new Map<string, Category>(CATEGORIES.map((c) => [c.id, c]));

const ALL_PACKS: ScenePack[] = SCENE_PACKS.map((p) => {
  const cat = p.category_id ? categoryMap.get(p.category_id) ?? null : null;
  const isoDate = `${p.upload_date}T00:00:00Z`;
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    movie_name: p.movie_name,
    description: p.description,
    category_id: cat ? cat.id : null,
    thumbnail_url: p.thumbnail_url,
    download_type: detectDownloadType(p.file_url),
    file_url: p.file_url,
    file_size_label: p.file_size_label ?? null,
    item_count: p.item_count ?? null,
    item_type: p.item_type ?? "clips",
    status: p.status ?? "published",
    is_featured: p.is_featured ?? false,
    upload_date: p.upload_date,
    downloads: p.downloads ?? 0,
    created_at: isoDate,
    updated_at: isoDate,
    category: cat ? { id: cat.id, name: cat.name, slug: cat.slug } : null,
  };
}).filter((p) => p.status === "published");

export async function listCategories(): Promise<Category[]> {
  return [...CATEGORIES].sort((a, b) => a.name.localeCompare(b.name));
}

export interface PackQuery {
  search?: string;
  categoryId?: string | null;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
}

export async function queryPacks(q: PackQuery): Promise<{ data: ScenePack[]; count: number }> {
  const pageSize = q.pageSize ?? 12;
  const page = Math.max(1, q.page ?? 1);
  const term = (q.search ?? "").trim().toLowerCase();

  let list = ALL_PACKS.filter((p) => {
    if (q.categoryId && p.category_id !== q.categoryId) return false;
    if (term) {
      const hay = `${p.title} ${p.movie_name} ${p.description} ${p.category?.name ?? ""}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    return true;
  });

  list = [...list].sort((a, b) => {
    if (q.sort === "oldest") return a.upload_date.localeCompare(b.upload_date);
    if (q.sort === "popular") return (b.downloads - a.downloads) || b.upload_date.localeCompare(a.upload_date);
    return b.upload_date.localeCompare(a.upload_date);
  });

  const from = (page - 1) * pageSize;
  return { data: list.slice(from, from + pageSize), count: list.length };
}

export interface HomeData {
  featured: ScenePack[];
  latest: ScenePack[];
  popular: ScenePack[];
  totalPacks: number;
  totalDownloads: number;
  totalCategories: number;
}

export async function fetchHome(): Promise<HomeData> {
  const byLatest = [...ALL_PACKS].sort((a, b) => b.upload_date.localeCompare(a.upload_date));
  const byPopular = [...ALL_PACKS]
    .filter((p) => p.downloads > 0)
    .sort((a, b) => (b.downloads - a.downloads) || b.upload_date.localeCompare(a.upload_date));

  return {
    featured: byLatest.filter((p) => p.is_featured).slice(0, 3),
    latest: byLatest.slice(0, 8),
    popular: byPopular.slice(0, 4),
    totalPacks: ALL_PACKS.length,
    totalDownloads: ALL_PACKS.reduce((sum, p) => sum + p.downloads, 0),
    totalCategories: CATEGORIES.length,
  };
}

export async function getPackBySlug(slug: string): Promise<ScenePack | null> {
  return ALL_PACKS.find((p) => p.slug === slug) ?? null;
}

export async function getRelatedPacks(pack: ScenePack, limit = 4): Promise<ScenePack[]> {
  return ALL_PACKS.filter(
    (p) => p.id !== pack.id && (p.movie_name === pack.movie_name || (pack.category_id && p.category_id === pack.category_id)),
  )
    .sort((a, b) => (b.downloads - a.downloads) || b.upload_date.localeCompare(a.upload_date))
    .slice(0, limit);
}

/** No-op in static mode (no backend database). */
export function recordDownload(_packId: string): void {
  // Static site: downloads go straight to Telegram / Drive without backend tracking.
}

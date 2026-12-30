import { assertConfigured, supabase } from "@/lib/supabase";
import type { Category, ScenePack, SortKey } from "@/lib/types";

const PACK_SELECT = "*, category:categories(id,name,slug)";

function fail(error: { message: string } | null): never {
  throw new Error(error?.message || "Something went wrong. Please try again.");
}

export async function listCategories(): Promise<Category[]> {
  assertConfigured();
  const { data, error } = await supabase.from("categories").select("*").order("name", { ascending: true });
  if (error) fail(error);
  return (data ?? []) as Category[];
}

export interface PackQuery {
  search?: string;
  categoryId?: string | null;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
}

/** Strips characters that have meaning inside PostgREST filter strings. */
function sanitizeSearch(s: string): string {
  return s.replace(/[,()%*\\:"']/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

export async function queryPacks(q: PackQuery): Promise<{ data: ScenePack[]; count: number }> {
  assertConfigured();
  const pageSize = q.pageSize ?? 12;
  const page = Math.max(1, q.page ?? 1);
  let query = supabase.from("scene_packs").select(PACK_SELECT, { count: "exact" }).eq("status", "published");

  const search = q.search ? sanitizeSearch(q.search) : "";
  if (search) query = query.or(`title.ilike.%${search}%,movie_name.ilike.%${search}%,description.ilike.%${search}%`);
  if (q.categoryId) query = query.eq("category_id", q.categoryId);

  switch (q.sort) {
    case "oldest":
      query = query.order("upload_date", { ascending: true }).order("created_at", { ascending: true });
      break;
    case "popular":
      query = query.order("downloads", { ascending: false }).order("upload_date", { ascending: false });
      break;
    default:
      query = query.order("upload_date", { ascending: false }).order("created_at", { ascending: false });
  }

  const from = (page - 1) * pageSize;
  const { data, error, count } = await query.range(from, from + pageSize - 1);
  if (error) fail(error);
  return { data: (data ?? []) as ScenePack[], count: count ?? 0 };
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
  assertConfigured();
  const base = () => supabase.from("scene_packs").select(PACK_SELECT).eq("status", "published");
  const [featured, latest, popular, stats, cats] = await Promise.all([
    base().eq("is_featured", true).order("upload_date", { ascending: false }).limit(3),
    base().order("upload_date", { ascending: false }).order("created_at", { ascending: false }).limit(8),
    base().gt("downloads", 0).order("downloads", { ascending: false }).limit(4),
    supabase.from("scene_packs").select("downloads").eq("status", "published"),
    supabase.from("categories").select("id", { count: "exact", head: true }),
  ]);
  for (const r of [featured, latest, popular, stats, cats]) if (r.error) fail(r.error);
  const rows = (stats.data ?? []) as { downloads: number }[];
  return {
    featured: (featured.data ?? []) as ScenePack[],
    latest: (latest.data ?? []) as ScenePack[],
    popular: (popular.data ?? []) as ScenePack[],
    totalPacks: rows.length,
    totalDownloads: rows.reduce((a, r) => a + (r.downloads || 0), 0),
    totalCategories: cats.count ?? 0,
  };
}

export async function getPackBySlug(slug: string): Promise<ScenePack | null> {
  assertConfigured();
  const { data, error } = await supabase
    .from("scene_packs")
    .select(PACK_SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) fail(error);
  return (data as ScenePack | null) ?? null;
}

export async function getRelatedPacks(pack: ScenePack, limit = 4): Promise<ScenePack[]> {
  assertConfigured();
  const filters = [`movie_name.eq.${pack.movie_name.replace(/[,()"]/g, " ")}`];
  if (pack.category_id) filters.push(`category_id.eq.${pack.category_id}`);
  const { data, error } = await supabase
    .from("scene_packs")
    .select(PACK_SELECT)
    .eq("status", "published")
    .neq("id", pack.id)
    .or(filters.join(","))
    .order("downloads", { ascending: false })
    .order("upload_date", { ascending: false })
    .limit(limit);
  if (error) fail(error);
  return (data ?? []) as ScenePack[];
}

/** Fire-and-forget download counter (server-side validated via RPC). */
export function recordDownload(packId: string): void {
  if (!packId) return;
  void supabase.rpc("record_download", { p_pack_id: packId }).then(
    () => undefined,
    () => undefined,
  );
}

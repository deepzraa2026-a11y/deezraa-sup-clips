import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { listCategories, queryPacks } from "@/lib/api";
import { useAsync } from "@/lib/useAsync";
import { useSeo } from "@/lib/seo";
import type { ScenePack, SortKey } from "@/lib/types";
import { SceneCard } from "@/components/ui/SceneCard";
import { CardSkeletonGrid, EmptyState, ErrorState, SetupNotice } from "@/components/ui/States";
import { isSupabaseConfigured } from "@/lib/supabase";

const PAGE_SIZE = 12;
const SORTS: { value: SortKey; label: string }[] = [
  { value: "latest", label: "Latest" },
  { value: "oldest", label: "Oldest" },
  { value: "popular", label: "Popular" },
];

export default function Browse() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const categorySlug = params.get("category") ?? "";
  const sortParam = params.get("sort");
  const sort: SortKey = sortParam === "oldest" || sortParam === "popular" ? sortParam : "latest";

  useSeo({
    title: "Browse Scene Packs",
    description: "Search and download cinematic movie and web-series scene packs. Filter by category and sort by latest, oldest or popular.",
  });

  const [searchInput, setSearchInput] = useState(q);
  const [items, setItems] = useState<ScenePack[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const reqId = useRef(0);

  const cats = useAsync(listCategories, []);
  const categories = cats.data ?? [];
  const activeCategory = useMemo(() => categories.find((c) => c.slug === categorySlug) ?? null, [categories, categorySlug]);
  const categoryReady = !categorySlug || !!cats.data || !!cats.error;

  // Keep the input in sync with browser back/forward.
  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  // Debounced search -> URL.
  useEffect(() => {
    if (searchInput === q) return;
    const t = window.setTimeout(() => updateParams({ q: searchInput.trim() }), 350);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  function updateParams(patch: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v && !(k === "sort" && v === "latest")) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  }

  // First page whenever filters change.
  const categoryId = activeCategory?.id ?? null;
  const unknownCategory = !!categorySlug && !!cats.data && !activeCategory;
  useEffect(() => {
    if (!isSupabaseConfigured || !categoryReady) return;
    if (unknownCategory) {
      setItems([]);
      setCount(0);
      setLoading(false);
      return;
    }
    const id = ++reqId.current;
    setLoading(true);
    setError(null);
    queryPacks({ search: q, categoryId, sort, page: 1, pageSize: PAGE_SIZE })
      .then((res) => {
        if (id !== reqId.current) return;
        setItems(res.data);
        setCount(res.count);
        setPage(1);
      })
      .catch((e: unknown) => id === reqId.current && setError(e instanceof Error ? e.message : "Failed to load scene packs"))
      .finally(() => id === reqId.current && setLoading(false));
  }, [q, categoryId, sort, categoryReady, unknownCategory, retry]);

  async function loadMore() {
    const id = reqId.current;
    setLoadingMore(true);
    try {
      const res = await queryPacks({ search: q, categoryId, sort, page: page + 1, pageSize: PAGE_SIZE });
      if (id !== reqId.current) return;
      setItems((prev) => [...prev, ...res.data.filter((r) => !prev.some((p) => p.id === r.id))]);
      setCount(res.count);
      setPage((p) => p + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load more");
    } finally {
      setLoadingMore(false);
    }
  }

  const hasFilters = !!q || !!categorySlug || sort !== "latest";
  const clearAll = () => {
    setSearchInput("");
    setParams(new URLSearchParams(), { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pb-8 sm:px-8">
      <header className="reveal mb-10 max-w-2xl">
        <span className="eyebrow">Library</span>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl">Browse Scene Packs</h1>
        <p className="mt-4 text-white/55">Search by title or movie / series, filter by category and download instantly.</p>
      </header>

      {/* Toolbar */}
      <div className="glass-strong sticky top-24 z-30 mb-6 rounded-3xl p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search scene packs, movies or series…"
              aria-label="Search scene packs"
              className="input !rounded-full !pl-11"
            />
            {searchInput && (
              <button aria-label="Clear search" onClick={() => setSearchInput("")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/40 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative min-w-0 flex-1 lg:w-48 lg:flex-none">
              <SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <select
                aria-label="Sort scene packs"
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value })}
                className="input !rounded-full !pl-11"
              >
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            {hasFilters && (
              <button onClick={clearAll} className="btn btn-glass btn-sm shrink-0">Reset</button>
            )}
          </div>
        </div>

        {categories.length > 0 && (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" role="tablist" aria-label="Categories">
            {[{ id: "", name: "All", slug: "" }, ...categories].map((c) => {
              const active = c.slug === categorySlug;
              return (
                <button
                  key={c.id || "all"}
                  role="tab"
                  aria-selected={active}
                  onClick={() => updateParams({ category: c.slug })}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300 ${
                    active
                      ? "border-gold/60 bg-gold/15 text-gold shadow-[0_0_24px_-8px_rgba(230,194,122,0.6)]"
                      : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <SetupNotice />

      {!loading && !error && isSupabaseConfigured && (
        <p className="mb-5 px-1 text-sm text-white/45" aria-live="polite">
          {count} scene pack{count === 1 ? "" : "s"}
          {q && <> matching “{q}”</>}
          {activeCategory && <> in {activeCategory.name}</>}
        </p>
      )}

      {loading && isSupabaseConfigured && <CardSkeletonGrid count={8} />}
      {error && <ErrorState message={error} onRetry={() => setRetry((r) => r + 1)} />}

      {!loading && !error && isSupabaseConfigured && items.length === 0 && (
        <EmptyState
          title={hasFilters ? "No scene packs found" : "No scene packs yet"}
          text={hasFilters ? "Try a different search term, category or sorting option." : "New scene packs will appear here as soon as they are published."}
          action={hasFilters ? <button onClick={clearAll} className="btn btn-glass btn-sm">Clear filters</button> : undefined}
        />
      )}

      {!loading && items.length > 0 && (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((p, i) => <SceneCard key={p.id} pack={p} index={i % PAGE_SIZE} />)}
          </div>
          {items.length < count && (
            <div className="mt-12 flex flex-col items-center gap-3">
              <button onClick={loadMore} disabled={loadingMore} className="btn btn-glass btn-lg">
                {loadingMore ? <><Loader2 className="h-5 w-5 animate-spin" /> Loading…</> : "Load more"}
              </button>
              <span className="text-xs text-white/35">Showing {items.length} of {count}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

import type { Category, ItemType, PackStatus } from "@/lib/types";

/**
 * ============================================================================
 * DEEZRAA SCENE PACK — EDIT YOUR CHANNEL, CATEGORIES & PACKS HERE
 * ============================================================================
 * No backend or Supabase needed!
 * 1. Set TELEGRAM_CHANNEL_URL to your public Telegram channel link.
 * 2. Upload your scene pack ZIP/videos to your Telegram channel.
 * 3. Copy each Telegram post link and paste it into `file_url` below.
 * 4. Commit & push in GitHub Desktop — Vercel updates your live site automatically.
 */

export const TELEGRAM_CHANNEL_URL = "https://t.me/supweb2";

export const CATEGORIES: Category[] = [
  { id: "movies", name: "Movies", slug: "movies", created_at: "2026-12-30T00:00:00Z" },
  { id: "web-series", name: "Web Series", slug: "web-series", created_at: "2026-12-30T00:00:00Z" },
  { id: "anime", name: "Anime", slug: "anime", created_at: "2026-12-30T00:00:00Z" },
];

export interface StaticScenePackInput {
  id: string;
  title: string;
  slug: string;
  movie_name: string;
  description: string;
  /** Must match a category `id` from CATEGORIES above (e.g. "movies", "web-series", "anime"). */
  category_id: string | null;
  /** Put images in `public/thumbnails/` (e.g. "/thumbnails/my-pack.jpg") or paste any https:// image URL. */
  thumbnail_url: string | null;
  /** Paste your Telegram channel post link or Google Drive share link here. */
  file_url: string | null;
  file_size_label?: string | null;
  item_count?: number | null;
  item_type?: ItemType;
  status?: PackStatus;
  is_featured?: boolean;
  /** Format: YYYY-MM-DD */
  upload_date: string;
  /** Optional display count for sorting by "Popular". */
  downloads?: number;
}

export const SCENE_PACKS: StaticScenePackInput[] = [
  {
    id: "sample-midnight-chase",
    title: "Midnight Chase 4K Scene Pack",
    slug: "midnight-chase-4k-scene-pack",
    movie_name: "Midnight Chase (Sample)",
    description:
      "Clean, watermark-free 4K action cuts graded for dark cinematic edits and smooth Twixtor slow motion. Paste your real Telegram post link in src/data/scenePacks.ts.",
    category_id: "movies",
    thumbnail_url: "/thumbnails/sample-action.svg",
    file_url: "https://t.me/supweb2",
    file_size_label: "1.4 GB",
    item_count: 85,
    item_type: "clips",
    status: "published",
    is_featured: true,
    upload_date: "2026-12-30",
    downloads: 420,
  },
  {
    id: "sample-neon-horizon",
    title: "Neon Horizon S1 60FPS Pack",
    slug: "neon-horizon-s1-60fps-pack",
    movie_name: "Neon Horizon (Sample)",
    description:
      "High-bitrate 1080p 60fps dramatic close-ups and night city establishing shots ideal for velocity edits and Reels. Edit this sample in src/data/scenePacks.ts.",
    category_id: "web-series",
    thumbnail_url: "/thumbnails/sample-series.svg",
    file_url: "https://t.me/supweb2",
    file_size_label: "980 MB",
    item_count: 64,
    item_type: "clips",
    status: "published",
    is_featured: true,
    upload_date: "2026-12-28",
    downloads: 315,
  },
  {
    id: "sample-crimson-blade",
    title: "Crimson Blade Sakuga Clips",
    slug: "crimson-blade-sakuga-clips",
    movie_name: "Crimson Blade (Sample)",
    description:
      "Sharp, upscaled fight sequences and transition frames curated for AMVs and beat-synced short edits. Edit this sample in src/data/scenePacks.ts.",
    category_id: "anime",
    thumbnail_url: "/thumbnails/sample-anime.svg",
    file_url: "https://t.me/supweb2",
    file_size_label: "760 MB",
    item_count: 52,
    item_type: "clips",
    status: "published",
    is_featured: true,
    upload_date: "2026-12-25",
    downloads: 270,
  },
];

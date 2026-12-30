export type PackStatus = "draft" | "published";
export type DownloadType = "telegram" | "drive" | "external";
export type ItemType = "clips" | "images" | "files";
export type SortKey = "latest" | "oldest" | "popular";

export interface Category {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface ScenePack {
  id: string;
  title: string;
  slug: string;
  movie_name: string;
  description: string;
  category_id: string | null;
  thumbnail_url: string | null;
  download_type: DownloadType;
  file_url: string | null;
  file_size_label: string | null;
  item_count: number | null;
  item_type: ItemType;
  status: PackStatus;
  is_featured: boolean;
  upload_date: string;
  downloads: number;
  created_at: string;
  updated_at: string;
  category?: Pick<Category, "id" | "name" | "slug"> | null;
}

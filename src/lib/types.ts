export type PackStatus = "draft" | "published";
export type DownloadType = "external" | "drive" | "zip";
export type ItemType = "clips" | "images" | "files";
export type SortKey = "latest" | "oldest" | "popular";

export interface AdminProfile {
  id: string;
  email: string;
  display_name: string | null;
  role: string;
}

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
  thumbnail_path: string | null;
  download_type: DownloadType;
  file_url: string | null;
  file_path: string | null;
  file_size_label: string | null;
  file_size_bytes: number | null;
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

export interface PackInput {
  title: string;
  slug: string;
  movie_name: string;
  description: string;
  category_id: string | null;
  thumbnail_url: string | null;
  thumbnail_path: string | null;
  download_type: DownloadType;
  file_url: string | null;
  file_path: string | null;
  file_size_label: string | null;
  file_size_bytes: number | null;
  item_count: number | null;
  item_type: ItemType;
  status: PackStatus;
  is_featured: boolean;
  upload_date: string;
}

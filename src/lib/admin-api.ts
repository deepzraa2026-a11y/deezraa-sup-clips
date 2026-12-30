import { assertConfigured, supabase } from "@/lib/supabase";
import { slugify } from "@/lib/format";
import type { Category, PackInput, ScenePack } from "@/lib/types";

const PACK_SELECT = "*, category:categories(id,name,slug)";

function fail(error: { message: string; code?: string } | null): never {
  if (error?.code === "23505") throw new Error("That value already exists. Please choose a different one.");
  if (error?.code === "42501") throw new Error("You are not authorized to perform this action.");
  throw new Error(error?.message || "Something went wrong. Please try again.");
}

/* ------------------------------ Scene packs --------------------------- */

export async function listAllPacks(): Promise<ScenePack[]> {
  assertConfigured();
  const { data, error } = await supabase
    .from("scene_packs")
    .select(PACK_SELECT)
    .order("created_at", { ascending: false });
  if (error) fail(error);
  return (data ?? []) as ScenePack[];
}

export async function getPackById(id: string): Promise<ScenePack | null> {
  assertConfigured();
  const { data, error } = await supabase
    .from("scene_packs")
    .select(PACK_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) fail(error);
  return (data as ScenePack | null) ?? null;
}

export async function createPack(input: PackInput): Promise<ScenePack> {
  assertConfigured();
  const { data, error } = await supabase
    .from("scene_packs")
    .insert({ ...input, file_path: null, thumbnail_path: null })
    .select(PACK_SELECT)
    .single();
  if (error) fail(error);
  return data as ScenePack;
}

export async function updatePack(id: string, input: Partial<PackInput>): Promise<ScenePack> {
  assertConfigured();
  const { data, error } = await supabase
    .from("scene_packs")
    .update(input)
    .eq("id", id)
    .select(PACK_SELECT)
    .single();
  if (error) fail(error);
  return data as ScenePack;
}

export async function setPackStatus(pack: ScenePack, status: "draft" | "published") {
  if (status === "published" && !pack.file_url) {
    throw new Error("Add an external download URL before publishing.");
  }
  return updatePack(pack.id, { status });
}

export async function deletePack(pack: ScenePack) {
  assertConfigured();
  const { error } = await supabase.from("scene_packs").delete().eq("id", pack.id);
  if (error) fail(error);
}

/* ------------------------------ Categories ---------------------------- */

export async function createCategory(name: string): Promise<Category> {
  assertConfigured();
  const clean = name.trim();
  const slug = slugify(clean);
  if (!clean || !slug) throw new Error("Enter a category name.");
  const { data, error } = await supabase
    .from("categories")
    .insert({ name: clean, slug })
    .select("*")
    .single();
  if (error) fail(error);
  return data as Category;
}

export async function renameCategory(id: string, name: string): Promise<Category> {
  assertConfigured();
  const clean = name.trim();
  const slug = slugify(clean);
  if (!clean || !slug) throw new Error("Enter a category name.");
  const { data, error } = await supabase
    .from("categories")
    .update({ name: clean, slug })
    .eq("id", id)
    .select("*")
    .single();
  if (error) fail(error);
  return data as Category;
}

export async function deleteCategory(id: string) {
  assertConfigured();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) fail(error);
}

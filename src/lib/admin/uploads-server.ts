// Limpieza de fotos subidas desde el panel que ya no usa ninguna página, servicio o proyecto
import type { requireAdmin } from "@/lib/admin/auth";
import { SITE_IMAGES_BUCKET, bucketPath } from "@/lib/images";

type Supabase = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

// Todas las URLs de nuestro bucket dentro de un valor (texto, lista u objeto)
export function uploadedUrls(value: unknown): string[] {
  if (typeof value === "string") return bucketPath(value, SITE_IMAGES_BUCKET) !== null ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(uploadedUrls);
  if (value && typeof value === "object") return Object.values(value).flatMap(uploadedUrls);
  return [];
}

// Borra del bucket las fotos de "before" que ya no aparecen en "after" ni en ningún otro contenido guardado.
// Se llama después de guardar, así que las consultas ya reflejan el estado nuevo.
export async function removeUnusedUploads(supabase: Supabase, before: unknown, after: unknown = null) {
  const kept = new Set(uploadedUrls(after));
  const candidates = [...new Set(uploadedUrls(before))].filter((u) => !kept.has(u));
  if (!candidates.length) return;

  const results = await Promise.all([
    supabase.from("site_settings").select("value"),
    supabase.from("page_sections").select("content"),
    supabase.from("services").select("image, content"),
    supabase.from("gallery_projects").select("cover_image, images"),
  ]);
  if (results.some((r) => r.error)) return; // ante la duda, no se borra nada
  const used = JSON.stringify(results.map((r) => r.data));
  const unused = candidates.filter((u) => !used.includes(u)).map((u) => bucketPath(u, SITE_IMAGES_BUCKET)!);
  if (unused.length) await supabase.storage.from(SITE_IMAGES_BUCKET).remove(unused);
}

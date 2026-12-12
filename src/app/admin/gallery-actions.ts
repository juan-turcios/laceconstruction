"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { CONTENT_TAG } from "@/lib/content";
import { isAllowedImage } from "@/lib/images";
import { removeUnusedUploads } from "@/lib/admin/uploads-server";
import type { ActionResult } from "./actions";

const CATEGORIES = ["residential", "commercial", "additions"];

// Crea un proyecto vacío (oculto) y abre su editor
export async function createGalleryProject() {
  const { supabase } = await requireAdmin();
  const { data: last } = await supabase.from("gallery_projects").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
  const { data, error } = await supabase
    .from("gallery_projects")
    .insert({
      title: "New project",
      cover_image: "",
      images: [],
      categories: ["residential"],
      published: false,
      show_on_home: false,
      sort_order: (last?.sort_order ?? 0) + 1,
    })
    .select("id")
    .single();
  if (error || !data) throw new Error(`No se pudo crear el proyecto: ${error?.message}`);
  redirect(`/admin/gallery/${data.id}/`);
}

type ProjectInput = {
  title: string;
  categories: string[];
  published: boolean;
  show_on_home: boolean;
  sort_order: number;
  cover_image: string;
  images: string[];
};

// Guarda todos los datos del proyecto (textos, categorías, portada y fotos)
export async function saveGalleryProjectFull(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  let input: ProjectInput;
  try {
    input = JSON.parse(String(formData.get("project")));
  } catch {
    return { ok: false, message: "Datos inválidos." };
  }

  const title = String(input.title ?? "").trim().slice(0, 200);
  const images = [...new Set((input.images ?? []).map(String))].filter((u) => isAllowedImage(u)).slice(0, 100);
  const cover = String(input.cover_image ?? "");
  if (!title) return { ok: false, message: "El título no puede estar vacío." };
  if (cover && !isAllowedImage(cover)) return { ok: false, message: "La portada no es válida." };
  if (input.published && !cover) return { ok: false, message: "Elige o sube una portada antes de marcarlo como visible." };

  const { data: before } = await supabase.from("gallery_projects").select("cover_image, images").eq("id", id).maybeSingle();
  if (!before) return { ok: false, message: "El proyecto ya no existe." };

  const { error } = await supabase
    .from("gallery_projects")
    .update({
      title,
      categories: (input.categories ?? []).filter((c) => CATEGORIES.includes(c)),
      published: !!input.published,
      show_on_home: !!input.show_on_home,
      sort_order: Number.isFinite(Number(input.sort_order)) ? Math.trunc(Number(input.sort_order)) : 0,
      cover_image: cover,
      images,
    })
    .eq("id", id);
  if (error) return { ok: false, message: `No se pudo guardar: ${error.message}` };

  // Fotos subidas que se quitaron del proyecto: se borran del almacenamiento
  await removeUnusedUploads(supabase, before, { cover, images });

  updateTag(CONTENT_TAG);
  return { ok: true, message: "Guardado. La web ya muestra los cambios." };
}

// Borra el proyecto y sus fotos subidas desde el panel
export async function deleteGalleryProject(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const { data: project } = await supabase.from("gallery_projects").select("cover_image, images").eq("id", id).maybeSingle();
  const { error } = await supabase.from("gallery_projects").delete().eq("id", id);
  if (error) throw new Error(`No se pudo borrar: ${error.message}`);
  if (project) await removeUnusedUploads(supabase, project);
  updateTag(CONTENT_TAG);
  redirect("/admin/gallery/");
}

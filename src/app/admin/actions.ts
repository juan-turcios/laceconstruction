"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { CONTENT_TAG, SERVICE_DEFAULTS, SERVICE_SECTIONS, type ServiceSectionKey } from "@/lib/content";
import { IMAGE_KEYS, PAGE_SECTIONS } from "@/lib/admin/labels";
import { isAllowedImage } from "@/lib/images";
import { removeUnusedUploads } from "@/lib/admin/uploads-server";

export type ActionResult = { ok: boolean; message: string };

const OK: ActionResult = { ok: true, message: "Guardado. La web ya muestra los cambios." };
const fail = (message: string): ActionResult => ({ ok: false, message });

// Toda imagen del contenido debe ser un archivo local (/images/...) o una foto subida desde el panel
function imagesAreValid(value: unknown, key = ""): boolean {
  if (typeof value === "string") return !IMAGE_KEYS.has(key) || value === "" || isAllowedImage(value);
  if (Array.isArray(value)) return value.every((v) => imagesAreValid(v, key));
  if (value && typeof value === "object") return Object.entries(value).every(([k, v]) => imagesAreValid(v, k));
  return true;
}

function parseContent(formData: FormData) {
  try {
    const parsed = JSON.parse(String(formData.get("content") ?? ""));
    return parsed && typeof parsed === "object" && imagesAreValid(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

// Refresca el contenido cacheado de la web pública
function refreshSite() {
  updateTag(CONTENT_TAG);
}

export async function logout() {
  const { supabase } = await requireAdmin();
  await supabase.auth.signOut();
  redirect("/admin/login/");
}

// ---------- Textos generales (header, menú, footer...) ----------
export async function saveSite(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const content = parseContent(formData);
  if (!content) return fail("Contenido inválido o con una imagen no permitida.");
  const { data: before } = await supabase.from("site_settings").select("value").eq("key", "site").maybeSingle();
  const { error } = await supabase.from("site_settings").upsert({ key: "site", value: content });
  if (error) return fail(`No se pudo guardar: ${error.message}`);
  await removeUnusedUploads(supabase, before?.value, content);
  refreshSite();
  return OK;
}

// ---------- Secciones de una página ----------
const PAGE_TITLES = { home: "Home", about: "About", gallery: "Gallery", licenses: "Licenses", areas: "Areas we serve", contact: "Contact", privacy: "Privacy Policy", services: "Services", quote: "Request a Free Quote", review: "Review Services", search: "Search" } satisfies Record<keyof typeof PAGE_SECTIONS, string>;

export async function savePageSection(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const pageSlug = String(formData.get("page"));
  const sectionKey = String(formData.get("section"));
  const content = parseContent(formData);
  if (!content) return fail("Contenido inválido o con una imagen no permitida.");
  const sections = PAGE_SECTIONS[pageSlug as keyof typeof PAGE_SECTIONS] as readonly string[] | undefined;
  if (!sections) return fail("Página desconocida.");
  if (!sections.includes(sectionKey)) return fail("Sección desconocida.");

  // Asegura que la página exista
  const { data: page, error: pageError } = await supabase
    .from("pages")
    .upsert({ slug: pageSlug, title: PAGE_TITLES[pageSlug as keyof typeof PAGE_TITLES] }, { onConflict: "slug", ignoreDuplicates: false })
    .select("id")
    .single();
  if (pageError || !page) return fail(`No se pudo guardar la página: ${pageError?.message}`);

  if (sectionKey === "seo") {
    const { error } = await supabase
      .from("pages")
      .update({ seo_title: String(content.title ?? ""), seo_description: String(content.description ?? "") })
      .eq("id", page.id);
    if (error) return fail(`No se pudo guardar: ${error.message}`);
  }

  const { data: before } = await supabase.from("page_sections").select("content").eq("page_id", page.id).eq("section_key", sectionKey).maybeSingle();
  const { error } = await supabase.from("page_sections").upsert(
    { page_id: page.id, section_key: sectionKey, content, sort_order: sections.indexOf(sectionKey) },
    { onConflict: "page_id,section_key" }
  );
  if (error) return fail(`No se pudo guardar: ${error.message}`);
  await removeUnusedUploads(supabase, before?.content, content);
  refreshSite();
  return OK;
}

// ---------- Servicios ----------
export async function saveService(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return fail("El título no puede estar vacío.");
  const image = String(formData.get("image") ?? "");
  if (image && !isAllowedImage(image)) return fail("La imagen no es válida.");
  const { data: before } = await supabase.from("services").select("image").eq("id", id).maybeSingle();
  const { error } = await supabase
    .from("services")
    .update({
      title,
      ...(image ? { image } : {}),
      summary: String(formData.get("summary") ?? "").trim() || null,
      sort_order: Number(formData.get("sort_order") ?? 0),
      published: formData.get("published") === "on",
    })
    .eq("id", id);
  if (error) return fail(error.message);
  if (image) await removeUnusedUploads(supabase, before?.image, image);
  refreshSite();
  return { ok: true, message: "Guardado" };
}

// Guarda una sección de la página de un servicio (/services/<slug>/) dentro de services.content
export async function saveServiceSection(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const slug = String(formData.get("service"));
  const section = String(formData.get("section")) as ServiceSectionKey;
  const content = parseContent(formData);
  if (!content) return fail("Contenido inválido o con una imagen no permitida.");
  const index = SERVICE_DEFAULTS.findIndex((d) => d.slug === slug);
  if (index < 0) return fail("Servicio desconocido.");
  if (!SERVICE_SECTIONS.includes(section)) return fail("Sección desconocida.");

  const { data: row, error: readError } = await supabase.from("services").select("id, content").eq("slug", slug).maybeSingle();
  if (readError) return fail(`No se pudo leer el servicio: ${readError.message}`);

  const seo = section === "seo" ? { seo_title: String(content.title ?? ""), seo_description: String(content.description ?? "") } : {};
  const merged = { ...((row?.content as object) ?? {}), [section]: content };
  if (row) {
    const { error } = await supabase.from("services").update({ content: merged, ...seo }).eq("id", row.id);
    if (error) return fail(`No se pudo guardar: ${error.message}`);
    await removeUnusedUploads(supabase, (row.content as Record<string, unknown> | null)?.[section], content);
  } else {
    // El servicio aún no está en Supabase (no se cargó el seed): se crea con los datos por defecto
    const d = SERVICE_DEFAULTS[index];
    const { error } = await supabase.from("services").insert({
      category: d.category,
      title: d.title,
      slug: d.slug,
      image: d.image,
      summary: d.summary,
      audiences: d.audiences,
      sort_order: index,
      content: merged,
      ...seo,
    });
    if (error) return fail(`No se pudo guardar: ${error.message}`);
  }
  refreshSite();
  return OK;
}

// ---------- Reseñas ----------
export async function saveReview(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const author_name = String(formData.get("author_name") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!author_name || !body) return fail("Nombre y texto son obligatorios.");
  const row = {
    author_name,
    body,
    source: formData.get("source") === "thumbtack" ? "thumbtack" : "lace",
    review_date: String(formData.get("review_date") || new Date().toISOString().slice(0, 10)),
    rating: Math.min(5, Math.max(1, Number(formData.get("rating") ?? 5))),
    approved: formData.get("approved") === "on",
    sort_order: Number(formData.get("sort_order") ?? 0),
  };
  const { error } = id
    ? await supabase.from("reviews").update(row).eq("id", id)
    : await supabase.from("reviews").insert(row);
  if (error) return fail(error.message);
  refreshSite();
  return { ok: true, message: id ? "Guardado" : "Reseña agregada" };
}

export async function deleteReview(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("reviews").delete().eq("id", String(formData.get("id")));
  refreshSite();
}

// ---------- Mensajes ----------
export async function toggleMessageRead(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase
    .from("contact_messages")
    .update({ read: formData.get("read") === "true" })
    .eq("id", String(formData.get("id")));
  refresh();
}

export async function deleteMessage(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("contact_messages").delete().eq("id", String(formData.get("id")));
  refresh();
}

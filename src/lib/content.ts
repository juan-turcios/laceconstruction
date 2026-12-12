import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { isAllowedImage } from "@/lib/images";

import siteDefaults from "@/content/site.json";
import homeDefaults from "@/content/home.json";
import aboutDefaults from "@/content/about.json";
import galleryPageDefaults from "@/content/gallery-page.json";
import licensesDefaults from "@/content/licenses.json";
import areasDefaults from "@/content/areas.json";
import contactDefaults from "@/content/contact.json";
import privacyDefaults from "@/content/privacy.json";
import servicesDefaults from "@/content/services.json";
import servicesPageDefaults from "@/content/services-page.json";
import quoteDefaults from "@/content/quote.json";
import reviewPageDefaults from "@/content/review.json";
import searchDefaults from "@/content/search.json";
import galleryDefaults from "@/content/gallery.json";
import reviewsDefaults from "@/content/reviews.json";

// El contenido vive en Supabase. Los JSON de src/content son el respaldo
// (si Supabase no responde o la tabla está vacía) y la fuente del seed inicial.

export type SiteContent = typeof siteDefaults;
export type HomeContent = typeof homeDefaults;
export type AboutContent = typeof aboutDefaults;
export type GalleryPageContent = typeof galleryPageDefaults;
export type LicensesContent = typeof licensesDefaults;
export type AreasContent = typeof areasDefaults;
export type ContactContent = typeof contactDefaults;
export type PrivacyContent = typeof privacyDefaults;
export type ServicesPageContent = typeof servicesPageDefaults;
export type QuoteContent = typeof quoteDefaults;
export type ReviewPageContent = typeof reviewPageDefaults;
export type SearchContent = typeof searchDefaults;
export type AreaKey = "dc" | "maryland" | "virginia";
export type Area = AreasContent[AreaKey] & { comingSoonNote?: string };

// Grupos en los que se ordenan los servicios (menú, página /services/)
export type ServiceCategory = "remodeling" | "systems" | "interior" | "exterior";
export type ServiceAudience = "residential" | "commercial";
export type Service = {
  category: ServiceCategory;
  title: string;
  slug: string;
  image: string | null;
  summary: string | null;
  audiences: ServiceAudience[];
};

export type ServiceOffering = { tag: string; title: string; text: string; list: string[]; image: string };
// Secciones de la página de cada servicio (/services/<slug>/)
export type ServiceContent = {
  seo: { title: string; description: string };
  hero: { background: string; title: string };
  intro: { eyebrow: string; title: string; paragraphs: string[]; image: string; points: string[] };
  offerings: { eyebrow: string; title: string; blocks: ServiceOffering[] };
  photos: { eyebrow: string; title: string; photos: { image: string }[] };
};
export type ServiceSectionKey = keyof ServiceContent;
export const SERVICE_SECTIONS: ServiceSectionKey[] = ["seo", "hero", "intro", "offerings", "photos"];
export type ServiceDetail = Service & { content: ServiceContent };

// Respaldo local: lista completa con el contenido de cada página y las URLs antiguas de WordPress
export const SERVICE_DEFAULTS = servicesDefaults as (ServiceDetail & { legacySlugs: string[] })[];
const toListItem = ({ category, title, slug, image, summary, audiences }: ServiceDetail): Service => ({
  category,
  title,
  slug,
  image,
  summary,
  audiences,
});

export type GalleryProject = {
  title: string;
  cover_image: string;
  images?: string[];
  categories: string[];
};

export type Review = {
  source: "lace" | "thumbtack";
  author_name: string;
  review_date: string;
  rating: number;
  body: string;
  photos: string[];
};

export const CONTENT_TAG = "content";

export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);

  const supabase = createPublicClient();
  if (!supabase) return siteDefaults;
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "site")
    .maybeSingle();
  if (error || !data) return siteDefaults;
  return mergeSiteContent(data.value);
}

// Une lo guardado con los valores por defecto bloque a bloque: si un bloque gana campos nuevos,
// esos campos toman su valor por defecto aunque el bloque ya estuviera guardado
export function mergeSiteContent(saved: unknown): SiteContent {
  const s = (saved && typeof saved === "object" ? saved : {}) as Record<string, unknown>;
  const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
  const merged: Record<string, unknown> = { ...siteDefaults, ...s };
  for (const [k, d] of Object.entries(siteDefaults)) if (isObject(d) && isObject(s[k])) merged[k] = { ...d, ...s[k] };
  return merged as SiteContent;
}

// Contenido por defecto de cada página editable desde el panel (slug -> JSON)
export const PAGE_DEFAULTS = {
  home: homeDefaults,
  about: aboutDefaults,
  gallery: galleryPageDefaults,
  licenses: licensesDefaults,
  areas: areasDefaults,
  contact: contactDefaults,
  privacy: privacyDefaults,
  services: servicesPageDefaults,
  quote: quoteDefaults,
  review: reviewPageDefaults,
  search: searchDefaults,
} as const;
export type PageSlug = keyof typeof PAGE_DEFAULTS;

// Une las secciones guardadas en Supabase con el JSON por defecto de la página
// (solo recibe el slug: los argumentos forman parte de la clave de caché)
async function getPageContent<S extends PageSlug>(slug: S): Promise<(typeof PAGE_DEFAULTS)[S]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);

  const defaults = PAGE_DEFAULTS[slug];
  const supabase = createPublicClient();
  if (!supabase) return defaults;
  const { data, error } = await supabase
    .from("page_sections")
    .select("section_key, content, pages!inner(slug)")
    .eq("pages.slug", slug)
    .eq("published", true);
  if (error || !data?.length) return defaults;

  const merged: Record<string, unknown> = { ...defaults };
  for (const row of data) {
    const def = (defaults as Record<string, unknown>)[row.section_key];
    merged[row.section_key] =
      def && typeof def === "object" ? { ...def, ...(row.content as object) } : row.content;
  }
  return merged as (typeof PAGE_DEFAULTS)[S];
}

export function getHomeContent(): Promise<HomeContent> {
  return getPageContent("home");
}

export function getAboutContent(): Promise<AboutContent> {
  return getPageContent("about");
}

export function getGalleryPageContent(): Promise<GalleryPageContent> {
  return getPageContent("gallery");
}

export function getAreasContent(): Promise<AreasContent> {
  return getPageContent("areas");
}

export function getContactContent(): Promise<ContactContent> {
  return getPageContent("contact");
}

export function getPrivacyContent(): Promise<PrivacyContent> {
  return getPageContent("privacy");
}

export function getServicesPageContent(): Promise<ServicesPageContent> {
  return getPageContent("services");
}

export function getQuoteContent(): Promise<QuoteContent> {
  return getPageContent("quote");
}

export function getReviewPageContent(): Promise<ReviewPageContent> {
  return getPageContent("review");
}

export function getSearchContent(): Promise<SearchContent> {
  return getPageContent("search");
}

// Las licencias se editan en la página Licenses y también se muestran en About
export function getLicensesContent(): Promise<LicensesContent> {
  return getPageContent("licenses");
}

// Lista ligera de servicios (menú, Home, página /services/)
export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);

  const fallback = SERVICE_DEFAULTS.map(toListItem);
  const supabase = createPublicClient();
  if (!supabase) return fallback;
  const { data, error } = await supabase
    .from("services")
    .select("category, title, slug, image, summary, audiences")
    .eq("published", true)
    .order("sort_order");
  // Solo los servicios que tienen página (evita filas antiguas si aún no se aplicó la migración)
  const rows = (data ?? []).filter((r) => SERVICE_DEFAULTS.some((d) => d.slug === r.slug));
  if (error || !rows.length) return fallback;
  return rows.map((r) => {
    const d = SERVICE_DEFAULTS.find((x) => x.slug === r.slug)!;
    return { ...toListItem(d), ...r, summary: r.summary ?? d.summary, audiences: r.audiences?.length ? r.audiences : d.audiences } as Service;
  });
}

// Página completa de un servicio: JSON por defecto + lo editado en el panel (sección por sección)
export async function getService(slug: string): Promise<ServiceDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);

  const defaults = SERVICE_DEFAULTS.find((s) => s.slug === slug);
  if (!defaults) return null;
  const base: ServiceDetail = { ...toListItem(defaults), content: defaults.content };
  const supabase = createPublicClient();
  if (!supabase) return base;
  const { data, error } = await supabase
    .from("services")
    .select("title, image, summary, audiences, content, published")
    .eq("slug", slug)
    .maybeSingle();
  if (error || !data) return base;
  if (!data.published) return null;
  const saved = (data.content ?? {}) as Partial<Record<ServiceSectionKey, object>>;
  const content = Object.fromEntries(
    SERVICE_SECTIONS.map((key) => [key, { ...defaults.content[key], ...(saved[key] ?? {}) }])
  ) as ServiceContent;
  return {
    ...base,
    title: data.title || base.title,
    image: data.image ?? base.image,
    summary: data.summary ?? base.summary,
    audiences: data.audiences?.length ? data.audiences : base.audiences,
    content,
  };
}

export async function getGalleryProjects(onlyHome = false): Promise<GalleryProject[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);

  const supabase = createPublicClient();
  if (!supabase) return galleryDefaults;
  let query = supabase
    .from("gallery_projects")
    .select("title, cover_image, images, categories")
    .eq("published", true)
    .order("sort_order");
  if (onlyHome) query = query.eq("show_on_home", true);
  const { data, error } = await query;
  if (error || !data?.length) return galleryDefaults;
  // Solo proyectos con portada y fotos válidas (locales o de nuestro bucket)
  return (data as GalleryProject[])
    .filter((p) => p.cover_image && isAllowedImage(p.cover_image))
    .map((p) => ({ ...p, images: (p.images ?? []).filter((u) => isAllowedImage(u)) }));
}

export async function getReviews(): Promise<Review[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);

  const supabase = createPublicClient();
  if (!supabase) return reviewsDefaults as Review[];
  const { data, error } = await supabase
    .from("reviews")
    .select("source, author_name, review_date, rating, body, photos")
    .eq("approved", true)
    .order("sort_order")
    .order("review_date", { ascending: false });
  if (error || !data?.length) return reviewsDefaults as Review[];
  // Solo fotos locales o de nuestro bucket de reseñas (next/image rechaza otros dominios)
  const bucket = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/review-photos/`;
  return (data as Review[]).map((r) => ({ ...r, photos: (r.photos ?? []).filter((p) => p.startsWith("/") || p.startsWith(bucket)) }));
}

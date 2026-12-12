import { cacheLife, cacheTag } from "next/cache";
import {
  CONTENT_TAG,
  getAboutContent,
  getAreasContent,
  getContactContent,
  getGalleryPageContent,
  getGalleryProjects,
  getHomeContent,
  getLicensesContent,
  getPrivacyContent,
  getQuoteContent,
  getReviewPageContent,
  getService,
  getServices,
  getServicesPageContent,
} from "@/lib/content";
import { AREAS, areaHref, serviceHref } from "@/lib/links";

export type SearchType = "service" | "page" | "project";
export type SearchResult = { type: SearchType; title: string; href: string; snippet: string; image: string | null };
// "parts": cada párrafo o frase por separado (el fragmento del resultado sale de uno solo)
type Entry = { type: SearchType; title: string; href: string; parts: string[]; image: string | null };

// Quita tildes, ** y mayúsculas para comparar
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\*\*/g, "")
    .toLowerCase();
const plain = (s: string) => s.replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
const pageTitle = (seoTitle: string) => seoTitle.replace(/\s*[-|–]\s*LACE Construction.*$/i, "").trim();

// Índice de todo el contenido buscable (se arma con el mismo contenido que muestra la web, incluido lo editado en el panel)
async function getSearchIndex(): Promise<Entry[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);

  const [services, projects, home, about, gallery, licenses, areas, contact, privacy, servicesPage, quote, review] = await Promise.all([
    getServices(),
    getGalleryProjects(),
    getHomeContent(),
    getAboutContent(),
    getGalleryPageContent(),
    getLicensesContent(),
    getAreasContent(),
    getContactContent(),
    getPrivacyContent(),
    getServicesPageContent(),
    getQuoteContent(),
    getReviewPageContent(),
  ]);
  const details = await Promise.all(services.map((s) => getService(s.slug)));

  const serviceEntries: Entry[] = details.flatMap((d) => {
    if (!d) return [];
    const { intro, offerings } = d.content;
    const parts = [
      d.summary ?? "",
      intro.title,
      ...intro.paragraphs,
      ...intro.points,
      ...offerings.blocks.flatMap((b) => [b.tag, b.title, b.text, ...b.list]),
      d.audiences.join(" "),
    ];
    return [{ type: "service" as const, title: d.title, href: serviceHref(d.slug), parts, image: d.image }];
  });

  const page = (title: string, href: string, ...parts: string[]): Entry => ({ type: "page", title, href, parts, image: null });
  const pageEntries: Entry[] = [
    page("Home", "/", home.seo.description, home.hero.title, ...home.hero.paragraphs),
    page("About Us", "/about-lace-construction/", about.seo.description, about.intro.title, about.intro.text),
    page(pageTitle(servicesPage.seo.title), "/services/", servicesPage.seo.description, ...servicesPage.intro.paragraphs),
    page(pageTitle(gallery.seo.title), "/gallery/", gallery.seo.description, gallery.projects.title),
    page(pageTitle(licenses.seo.title), "/licenses/", licenses.seo.description, licenses.intro.title, licenses.intro.text),
    page(pageTitle(areas.seo.title), "/areas-we-serve/", areas.seo.description, areas.intro.title, areas.intro.text),
    ...AREAS.map(({ key, slug }) => {
      const area = areas[key];
      return page(area.heroTitle, areaHref(slug), area.summary, area.title, ...area.paragraphs, ...area.cities);
    }),
    page(pageTitle(quote.seo.title), "/request-a-free-quote/", quote.seo.description, "estimate quote free consultation"),
    page(pageTitle(contact.seo.title), "/contact/", contact.seo.description, contact.form.title, ...contact.info.addressLines),
    page(pageTitle(review.seo.title), "/review-services/", review.seo.description, "review rating feedback"),
    page(pageTitle(privacy.seo.title), "/privacy-policy/", privacy.seo.description, ...privacy.content.paragraphs),
  ];

  const projectEntries: Entry[] = projects.map((p) => ({
    type: "project",
    title: p.title,
    href: "/gallery/",
    parts: [`${p.title} — ${p.categories.join(", ")} project`, "project gallery"],
    image: p.cover_image,
  }));

  return [...serviceEntries, ...pageEntries, ...projectEntries];
}

// Fragmento del párrafo donde aparece la primera palabra buscada (o el primero, si solo coincide el título)
function snippet(parts: string[], terms: string[], size = 170) {
  const texts = parts.map(plain).filter((p) => p.length > 0);
  const matching = texts.filter((p) => terms.some((t) => normalize(p).includes(t)));
  // Se prefiere un párrafo completo antes que un elemento corto de una lista
  const clean = matching.find((p) => p.length > 60) ?? matching[0] ?? texts[0] ?? "";
  const lower = normalize(clean);
  const hit = Math.min(...terms.map((t) => lower.indexOf(t)).filter((i) => i >= 0));
  if (!Number.isFinite(hit) || hit < 60) return clean.length > size ? `${clean.slice(0, size).trimEnd()}…` : clean;
  const start = clean.lastIndexOf(" ", hit - 50) + 1;
  const part = clean.slice(start, start + size).trimEnd();
  return `…${part}${start + size < clean.length ? "…" : ""}`;
}

// Busca todas las palabras de la consulta (en el título pesan más). Solo recibe el texto: es la clave de caché.
export async function searchSite(query: string): Promise<SearchResult[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);

  const terms = [...new Set(normalize(query).split(/[^a-z0-9]+/).filter((t) => t.length >= 2))].slice(0, 8);
  if (!terms.length) return [];
  const index = await getSearchIndex();

  return index
    .map((entry) => {
      const title = normalize(entry.title);
      const text = normalize(entry.parts.join(" "));
      let score = 0;
      for (const t of terms) {
        const inTitle = title.includes(t);
        const inText = text.includes(t);
        if (!inTitle && !inText) return null; // todas las palabras deben aparecer
        score += (inTitle ? 10 : 0) + (inText ? 1 + Math.min(3, text.split(t).length - 2) : 0);
      }
      if (entry.type === "service") score += 2;
      return { entry, score };
    })
    .filter((r): r is { entry: Entry; score: number } => r !== null)
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => ({
      type: entry.type,
      title: entry.title,
      href: entry.href,
      image: entry.image,
      snippet: snippet(entry.parts, terms),
    }));
}

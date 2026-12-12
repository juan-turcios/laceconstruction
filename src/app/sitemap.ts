import type { MetadataRoute } from "next";
import { getServices } from "@/lib/content";
import { AREAS, areaHref, serviceHref } from "@/lib/links";
import { absoluteUrl } from "@/lib/seo";

// Mapa del sitio para Google: todas las páginas públicas, los servicios visibles y las zonas
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = await getServices();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({ url: absoluteUrl(path), priority });
  return [
    page("/", 1),
    page("/services/", 0.9),
    ...services.map((s) => page(serviceHref(s.slug), 0.8)),
    page("/areas-we-serve/", 0.7),
    ...AREAS.map((a) => page(areaHref(a.slug), 0.7)),
    page("/request-a-free-quote/", 0.7),
    page("/gallery/", 0.6),
    page("/about-lace-construction/", 0.6),
    page("/licenses/", 0.5),
    page("/contact/", 0.6),
    page("/review-services/", 0.3),
    page("/privacy-policy/", 0.1),
  ];
}

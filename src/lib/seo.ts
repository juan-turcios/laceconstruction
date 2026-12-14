// SEO compartido: metadatos de cada página y datos estructurados (JSON-LD) para Google
import type { Metadata } from "next";
import type { SiteContent } from "@/lib/content";

// Dirección pública del sitio (en producción se puede cambiar con NEXT_PUBLIC_SITE_URL)
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://laceconstructionllc.com").replace(/\/$/, "");
export const SITE_NAME = "LACE Construction";
export const BUSINESS_ID = `${SITE_URL}/#business`;

export const absoluteUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

type Seo = { title: string; description: string };

// Título, descripción, URL canónica y vista previa al compartir (Facebook, WhatsApp, X...)
export function pageMetadata(seo: Seo, path: string, image?: string, extra: Metadata = {}): Metadata {
  const images = image ? [{ url: image, alt: seo.title }] : undefined;
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      url: path,
      title: seo.title,
      description: seo.description,
      images,
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: image ? [image] : undefined },
    ...extra,
  };
}

// ---------- Datos estructurados ----------

// Negocio local (contratista general): nombre, dirección, teléfono, zonas, redes. Va en todas las páginas.
export function businessJsonLd(site: SiteContent) {
  const b = site.business;
  // Perfiles en otros sitios (Google, Yelp, Thumbtack...): le confirman a Google que todos son la misma empresa
  const sameAs = [...new Set([site.topbar.facebook, site.topbar.instagram, ...(b.profiles ?? [])].map((u) => u?.trim()).filter(Boolean))];
  return {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    "@id": BUSINESS_ID,
    name: b.name,
    // Variantes del nombre con que la gente busca la empresa
    alternateName: [SITE_NAME, "Lace Construction LLC"].filter((n) => n !== b.name),
    description: b.description,
    url: `${SITE_URL}/`,
    logo: absoluteUrl(b.logo),
    image: absoluteUrl(b.image),
    telephone: site.header.phoneTel,
    email: site.topbar.emails[0],
    priceRange: b.priceRange || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: b.streetAddress,
      addressLocality: b.city,
      addressRegion: b.region,
      postalCode: b.postalCode,
      addressCountry: b.country,
    },
    areaServed: b.areaServed.filter(Boolean).map((name) => ({ "@type": "AdministrativeArea", name })),
    openingHours: b.openingHours.filter(Boolean).length ? b.openingHours.filter(Boolean) : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  };
}

// Sitio web (solo en el Home): ayuda a Google a mostrar el nombre del sitio
export function websiteJsonLd(site: SiteContent) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: site.business.name,
    url: `${SITE_URL}/`,
    publisher: { "@id": BUSINESS_ID },
  };
}

// Migas de pan (Home > Services > Kitchen Remodeling) que Google muestra sobre el resultado
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: absoluteUrl(item.path) })),
  };
}

// Un servicio ofrecido por el negocio, en las zonas donde trabaja
export function serviceJsonLd(service: { name: string; description: string; path: string; image?: string; areas: string[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    serviceType: service.name,
    description: service.description,
    url: absoluteUrl(service.path),
    image: service.image ? absoluteUrl(service.image) : undefined,
    provider: { "@id": BUSINESS_ID },
    areaServed: service.areas.filter(Boolean).map((name) => ({ "@type": "AdministrativeArea", name })),
  };
}

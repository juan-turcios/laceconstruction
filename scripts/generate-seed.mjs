// Genera supabase/seed.sql a partir de los JSON de src/content.
// Uso: npm run seed:generate   (luego pegar supabase/seed.sql en el SQL Editor de Supabase)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => JSON.parse(readFileSync(join(root, "src/content", f), "utf8").replace(/^﻿/, ""));

const site = read("site.json");
const home = read("home.json");
const about = read("about.json");
const galleryPage = read("gallery-page.json");
const licenses = read("licenses.json");
const areas = read("areas.json");
const contact = read("contact.json");
const privacy = read("privacy.json");
const services = read("services.json");
const servicesPage = read("services-page.json");
const quote = read("quote.json");
const reviewPage = read("review.json");
const search = read("search.json");
const gallery = read("gallery.json");
const reviews = read("reviews.json");

const str = (v) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const json = (v) => `${str(JSON.stringify(v))}::jsonb`;
const arr = (a) => (a.length ? `array[${a.map(str).join(", ")}]` : "'{}'::text[]");

const out = [];
out.push("-- Generado por scripts/generate-seed.mjs — no editar a mano.");
out.push("-- Se puede ejecutar varias veces: actualiza lo que ya existe.");
out.push("begin;");
out.push("");

// Configuración global
out.push("-- Configuración global");
out.push(
  `insert into public.site_settings (key, value) values ('site', ${json(site)})\n  on conflict (key) do update set value = excluded.value;`
);
out.push("");

// Páginas y sus secciones
const pages = [
  { slug: "home", title: "Home", content: home },
  { slug: "about", title: "About", content: about },
  { slug: "gallery", title: "Gallery", content: galleryPage },
  { slug: "licenses", title: "Licenses", content: licenses },
  { slug: "areas", title: "Areas we serve", content: areas },
  { slug: "contact", title: "Contact", content: contact },
  { slug: "privacy", title: "Privacy Policy", content: privacy },
  { slug: "services", title: "Services", content: servicesPage },
  { slug: "quote", title: "Request a Free Quote", content: quote },
  { slug: "review", title: "Review Services", content: reviewPage },
  { slug: "search", title: "Search", content: search },
];
pages.forEach(({ slug, title, content: page }, order) => {
  out.push(`-- Página ${title} y sus secciones`);
  out.push(
    `insert into public.pages (slug, title, seo_title, seo_description, sort_order) values (${str(slug)}, ${str(title)}, ${str(page.seo.title)}, ${str(page.seo.description)}, ${order})
  on conflict (slug) do update set seo_title = excluded.seo_title, seo_description = excluded.seo_description;`
  );
  Object.entries(page)
    .filter(([key]) => key !== "seo")
    .forEach(([key, content], i) => {
      out.push(
        `insert into public.page_sections (page_id, section_key, sort_order, content)
  select id, ${str(key)}, ${i}, ${json(content)} from public.pages where slug = ${str(slug)}
  on conflict (page_id, section_key) do update set content = excluded.content, sort_order = excluded.sort_order;`
      );
    });
  // Quita secciones que ya no existen en el JSON (ej. "licenses" se movió de About a su propia página)
  const keys = Object.keys(page); // incluye "seo", que el panel también guarda como sección
  out.push(
    `delete from public.page_sections where page_id = (select id from public.pages where slug = ${str(slug)}) and section_key not in (${keys.map(str).join(", ")});`
  );
  out.push("");
});

// Servicios: 17 páginas (requiere la migración 20261208000000_servicios_reestructurados.sql)
out.push("-- Servicios");
out.push(`delete from public.services where slug not in (${services.map((s) => str(s.slug)).join(", ")});`);
services.forEach((s, i) => {
  out.push(
    `insert into public.services (category, title, slug, image, summary, audiences, content, seo_title, seo_description, sort_order) values (${str(s.category)}, ${str(s.title)}, ${str(s.slug)}, ${str(s.image)}, ${str(s.summary)}, ${arr(s.audiences)}, ${json(s.content)}, ${str(s.content.seo.title)}, ${str(s.content.seo.description)}, ${i})
  on conflict (slug) do update set category = excluded.category, title = excluded.title, image = excluded.image, summary = excluded.summary, audiences = excluded.audiences, content = excluded.content, seo_title = excluded.seo_title, seo_description = excluded.seo_description, sort_order = excluded.sort_order;`
  );
});
out.push("");

// Galería (se reemplaza completa)
out.push("-- Galería de proyectos");
out.push("delete from public.gallery_projects;");
gallery.forEach((g, i) => {
  out.push(
    `insert into public.gallery_projects (title, cover_image, images, categories, sort_order) values (${str(g.title)}, ${str(g.cover_image)}, ${arr(g.images ?? [])}, ${arr(g.categories)}, ${i});`
  );
});
out.push("");

// Reseñas (se reemplazan las aprobadas; las pendientes enviadas por clientes se conservan)
out.push("-- Reseñas");
out.push("delete from public.reviews where approved = true;");
reviews.forEach((r, i) => {
  out.push(
    `insert into public.reviews (source, author_name, review_date, rating, body, photos, approved, sort_order) values (${str(r.source)}, ${str(r.author_name)}, ${str(r.review_date)}, ${r.rating}, ${str(r.body)}, ${arr(r.photos)}, true, ${i});`
  );
});
out.push("");
out.push("commit;");

writeFileSync(join(root, "supabase/seed.sql"), out.join("\n") + "\n", "utf8");
console.log("supabase/seed.sql generado");

// ---------- supabase/seo-update.sql: actualiza SOLO los títulos y descripciones para Google ----------
// Sirve cuando el seed ya se cargó y no se quiere sobrescribir el resto de textos editados en el panel.
const seo = [];
seo.push("-- Generado por scripts/generate-seed.mjs — no editar a mano.");
seo.push("-- Actualiza solo el SEO (título y descripción para Google). No toca el resto del contenido.");
seo.push("begin;");
pages.forEach(({ slug, content: page }) => {
  seo.push(`update public.pages set seo_title = ${str(page.seo.title)}, seo_description = ${str(page.seo.description)} where slug = ${str(slug)};`);
  seo.push(
    `update public.page_sections set content = ${json(page.seo)} where section_key = 'seo' and page_id = (select id from public.pages where slug = ${str(slug)});`
  );
});
for (const key of ["dc", "maryland", "virginia"]) {
  seo.push(
    `update public.page_sections set content = jsonb_set(content, '{seo}', ${json(areas[key].seo)}) where section_key = ${str(key)} and page_id = (select id from public.pages where slug = 'areas');`
  );
}
services.forEach((sv) => {
  seo.push(
    `update public.services set content = jsonb_set(coalesce(content, '{}'::jsonb), '{seo}', ${json(sv.content.seo)}), seo_title = ${str(sv.content.seo.title)}, seo_description = ${str(sv.content.seo.description)} where slug = ${str(sv.slug)};`
  );
});
seo.push("commit;");
writeFileSync(join(root, "supabase/seo-update.sql"), seo.join("\n") + "\n", "utf8");
console.log("supabase/seo-update.sql generado");

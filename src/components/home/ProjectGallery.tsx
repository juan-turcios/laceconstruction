"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { FaImages, FaSearch } from "react-icons/fa";
import type { GalleryProject } from "@/lib/content";
import Button, { chipClass } from "@/components/ui/Button";
import Lightbox from "@/components/ui/Lightbox";

type Data = {
  eyebrow?: string;
  title?: string;
  searchPlaceholder: string;
  noResults?: string;
  filters: { label: string; value: string }[];
  button?: { label: string; href: string };
};
/** "home": sección del Home (1 columna en móvil). "page": página Gallery (2 columnas en móvil, más ancha). */
type Props = { data: Data; projects: GalleryProject[]; layout?: "home" | "page" };

export default function ProjectGallery({ data, projects, layout = "home" }: Props) {
  const isPage = layout === "page";
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [lightbox, setLightbox] = useState<{ project: GalleryProject; index: number } | null>(null);

  const visible = useMemo(
    () =>
      projects.filter(
        (p) =>
          (filter === "all" || p.categories.includes(filter)) &&
          p.title.toLowerCase().includes(search.trim().toLowerCase())
      ),
    [projects, filter, search]
  );

  // Fotos del visor: las del proyecto o, si no tiene, solo la portada
  const photos = lightbox ? (lightbox.project.images?.length ? lightbox.project.images : [lightbox.project.cover_image]) : [];

  return (
    <section className={isPage ? "bg-white px-4 py-[70px]" : "bg-[#fafafa] px-4 pb-[40px] pt-[45px]"}>
      {data.title && (
        <div className="text-center">
          {data.eyebrow && <p className="eyebrow text-[13px]">{data.eyebrow}</p>}
          <h2 className="mt-[18px] font-inter text-[32px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
            {data.title}
          </h2>
        </div>
      )}

      <div className={`mx-auto max-w-[1200px] ${data.title ? "mt-8" : ""}`}>
        {/* Buscador + filtros con el estilo de botones del sitio */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <label className="relative block w-full md:w-[340px]">
            <span className="sr-only">Search projects</span>
            <FaSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[14px] text-primary" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={data.searchPlaceholder}
              className="h-[46px] w-full rounded-full border border-border bg-white pl-11 pr-4 font-vietnam text-[15px] text-dark shadow-card placeholder:text-[#9aa3b2] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
            {data.filters.map((f) => {
              const active = filter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.value)}
                  className={chipClass(active)}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <ul data-reveal="stagger" className={`mt-8 grid grid-cols-2 gap-3 sm:gap-[18px] lg:grid-cols-3`}>
          {visible.map((p) => {
            const count = p.images?.length || 1;
            return (
              <li key={p.title}>
                <button
                  type="button"
                  onClick={() => setLightbox({ project: p, index: 0 })}
                  className="group block w-full overflow-hidden rounded-[10px] bg-white text-left shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgb(0_0_0/0.12)]"
                >
                  <span className={`relative block overflow-hidden ${isPage ? "aspect-[4/3]" : "aspect-[4/3] sm:aspect-auto sm:h-[277px]"}`}>
                    <Image
                      src={p.cover_image}
                      alt={p.title}
                      fill
                      sizes="(max-width: 1024px) 50vw, 390px"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 font-vietnam text-[12px] sm:bottom-3 sm:right-3 sm:px-3 text-white backdrop-blur-sm">
                      <FaImages aria-hidden /> {count}
                    </span>
                  </span>
                  <span className="block px-3 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">
                    <span className="block font-vietnam text-[11px] font-semibold uppercase tracking-wide text-primary sm:text-[12px]">
                      {p.categories.join(" · ")}
                    </span>
                    <span className="mt-1 block font-inter text-[15px] font-semibold leading-[1.3] text-heading sm:text-[18px]">{p.title}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {visible.length === 0 && <p className="py-10 text-center font-vietnam text-lg text-[#666]">{data.noResults ?? "No projects found."}</p>}

        {data.button && (
          <div className="mt-[68px] text-center">
            <Button href={data.button.href}>{data.button.label}</Button>
          </div>
        )}
      </div>

      {lightbox && (
        <Lightbox
          photos={photos}
          index={lightbox.index}
          title={lightbox.project.title}
          onClose={() => setLightbox(null)}
          onChange={(index) => setLightbox({ ...lightbox, index })}
        />
      )}
    </section>
  );
}

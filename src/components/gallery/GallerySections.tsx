"use client";

import { useState } from "react";
import Image from "next/image";
import { FaExpand } from "react-icons/fa";
import Carousel from "@/components/home/Carousel";
import Lightbox from "@/components/ui/Lightbox";

type Photo = { image: string };
type Section = { eyebrow?: string; title: string; photos: Photo[] };

// Encabezado con el mismo estilo que las secciones del Home
function SectionHeading({ eyebrow, title }: { eyebrow?: string; title: string }) {
  return (
    <div className="text-center">
      {eyebrow && <p className="eyebrow text-[13px]">{eyebrow}</p>}
      <h2 className="mt-[18px] font-inter text-[32px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
        {title}
      </h2>
    </div>
  );
}

// Estado del visor compartido por los bloques de fotos
function usePhotoViewer(photos: Photo[], title: string) {
  const [index, setIndex] = useState<number | null>(null);
  const viewer =
    index === null ? null : (
      <Lightbox photos={photos.map((p) => p.image)} index={index} title={title} onClose={() => setIndex(null)} onChange={setIndex} />
    );
  return { open: setIndex, viewer };
}

// Capa que aparece al pasar el mouse sobre una foto
function HoverOverlay() {
  return (
    <span className="absolute inset-0 flex items-center justify-center bg-primary/0 text-[22px] text-white opacity-0 transition duration-300 group-hover:bg-primary/45 group-hover:opacity-100">
      <span className="flex size-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
        <FaExpand aria-hidden />
      </span>
    </span>
  );
}

// ---------- Carrusel de fotos (3 por vista en escritorio, 2 en tablet, 1 en móvil) ----------
export function PhotoCarousel({ data, portrait = false }: { data: Section; portrait?: boolean }) {
  const { open, viewer } = usePhotoViewer(data.photos, data.title);
  return (
    <div>
      <SectionHeading eyebrow={data.eyebrow} title={data.title} />
      <div className="mt-8">
        <Carousel autoplayMs={5000} arrows="overlay" label="photo" trackClassName="gap-[18px]">
          {data.photos.map((p, i) => (
            <button
              key={p.image + i}
              type="button"
              onClick={() => open(i)}
              className={`group relative w-full shrink-0 snap-start overflow-hidden rounded-[10px] shadow-card sm:w-[calc((100%-18px)/2)] lg:w-[calc((100%-36px)/3)] ${
                portrait ? "aspect-[3/4]" : "aspect-[4/3]"
              }`}
            >
              <Image
                src={p.image}
                alt={`${data.title} ${i + 1}`}
                fill
                sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <HoverOverlay />
            </button>
          ))}
        </Carousel>
      </div>
      {viewer}
    </div>
  );
}

// ---------- Mosaico de fotos (3 columnas, 2 en tablet, 1 en móvil) ----------
export function PhotoGrid({ data }: { data: Section }) {
  const { open, viewer } = usePhotoViewer(data.photos, data.title);
  return (
    <div>
      <SectionHeading eyebrow={data.eyebrow} title={data.title} />
      <ul data-reveal="stagger" className="mt-8 columns-2 gap-3 sm:gap-[18px] lg:columns-3">
        {data.photos.map((p, i) => (
          <li key={p.image + i} className="mb-3 break-inside-avoid sm:mb-[18px]">
            <button type="button" onClick={() => open(i)} className="group relative block w-full overflow-hidden rounded-[10px] shadow-card">
              <Image
                src={p.image}
                alt={`${data.title} ${i + 1}`}
                width={800}
                height={600}
                sizes="(min-width: 1024px) 380px, 50vw"
                className="h-auto w-full transition duration-500 group-hover:scale-105"
              />
              <HoverOverlay />
            </button>
          </li>
        ))}
      </ul>
      {viewer}
    </div>
  );
}

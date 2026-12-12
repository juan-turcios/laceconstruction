"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { FaChevronLeft, FaChevronRight, FaTimes } from "react-icons/fa";

type Props = {
  photos: string[];
  index: number;
  title?: string;
  onClose: () => void;
  onChange: (index: number) => void;
};

// Visor de fotos a pantalla completa (Esc cierra, flechas del teclado navegan)
export default function Lightbox({ photos, index, title, onClose, onChange }: Props) {
  const count = photos.length;
  const go = (dir: 1 | -1) => onChange((index + dir + count) % count);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChange((index + 1) % count);
      if (e.key === "ArrowLeft") onChange((index - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [index, count, onClose, onChange]);

  // Se dibuja directo en <body> para quedar por encima de todo (botones flotantes, secciones animadas)
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={title ?? "Photo"} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" onClick={onClose}>
      <button type="button" aria-label="Close" className="absolute right-5 top-5 z-10 text-3xl text-white" onClick={onClose}>
        <FaTimes />
      </button>
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            className="absolute left-4 z-10 text-4xl text-white"
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
          >
            <FaChevronLeft />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            className="absolute right-4 z-10 text-4xl text-white"
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
          >
            <FaChevronRight />
          </button>
        </>
      )}
      <figure className="relative h-[80vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <Image src={photos[index]} alt={title ?? ""} fill sizes="100vw" className="object-contain" />
        <figcaption className="absolute -bottom-8 left-0 right-0 text-center font-vietnam text-white">
          {title}
          {count > 1 && <span className="ml-2 text-white/60">{`${index + 1} / ${count}`}</span>}
        </figcaption>
      </figure>
    </div>,
    document.body,
  );
}

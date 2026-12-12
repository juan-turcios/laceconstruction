"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

type Props = {
  children: ReactNode;
  autoplayMs?: number;
  /**
   * "lace": flechas ‹ › a los lados (reseñas propias). "thumbtack": botón redondo solo a la derecha.
   * "overlay": botones redondos blancos encima de las fotos (carruseles de la galería).
   */
  arrows: "lace" | "thumbtack" | "overlay";
  label?: string;
  trackClassName?: string;
};

// Carrusel con scroll-snap: avanza una tarjeta por clic y en bucle con autoplay
export default function Carousel({ children, autoplayMs, arrows, trackClassName = "", label = "review" }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  const step = useCallback((dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const width = (slide?.offsetWidth ?? track.clientWidth) + gap;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;
    const atStart = track.scrollLeft <= 5;
    if (dir === 1 && atEnd) track.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir === -1 && atStart) track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
    else track.scrollBy({ left: dir * width, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (!autoplayMs) return;
    const id = setInterval(() => {
      if (!pausedRef.current) step(1);
    }, autoplayMs);
    return () => clearInterval(id);
  }, [autoplayMs, step]);

  const laceArrow = "flex size-12 shrink-0 items-center justify-center rounded-[18px] bg-white/15 text-[20px] text-white transition hover:bg-white/30";

  return (
    <div
      className="relative flex items-center gap-4"
      onMouseEnter={() => (pausedRef.current = true)}
      onMouseLeave={() => (pausedRef.current = false)}
      onFocus={() => (pausedRef.current = true)}
      onBlur={() => (pausedRef.current = false)}
    >
      {arrows === "lace" && (
        <button type="button" onClick={() => step(-1)} aria-label={`Previous ${label}`} className={laceArrow}>
          <FaChevronLeft aria-hidden />
        </button>
      )}
      <div ref={trackRef} className={`no-scrollbar flex flex-1 snap-x snap-mandatory overflow-x-auto ${trackClassName}`}>
        {children}
      </div>
      {arrows === "overlay" && (
        <>
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label={`Previous ${label}`}
            className="absolute left-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[15px] text-primary shadow-card transition hover:bg-primary hover:text-white"
          >
            <FaChevronLeft />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label={`Next ${label}`}
            className="absolute right-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[15px] text-primary shadow-card transition hover:bg-primary hover:text-white"
          >
            <FaChevronRight />
          </button>
        </>
      )}
      {arrows === "lace" ? (
        <button type="button" onClick={() => step(1)} aria-label={`Next ${label}`} className={laceArrow}>
          <FaChevronRight aria-hidden />
        </button>
      ) : arrows === "thumbtack" ? (
        <button
          type="button"
          onClick={() => step(1)}
          aria-label={`Next ${label}`}
          className="absolute -right-3 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[12px] text-[#555] shadow"
        >
          <FaChevronRight />
        </button>
      ) : null}
    </div>
  );
}

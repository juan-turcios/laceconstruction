"use client";

import { useEffect, useRef, useState } from "react";

// Cuenta desde 0 hasta el número la primera vez que aparece en pantalla ("20+" → 0, 1, 2… 20+).
// Si el texto no empieza con un número, o el usuario pidió reducir movimiento, se muestra tal cual.
export default function CountUp({ value, duration = 1400 }: { value: string; duration?: number }) {
  const match = /^(\d+)(.*)$/.exec(value.trim());
  const target = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : "";
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (target === null || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Si ya está a la vista al cargar, no se anima (evita que el número salte)
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return;

    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 4);
          setShown(t < 1 ? Math.round(eased * target) : null);
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    // Arranca en 0 mientras está fuera de pantalla
    frame = requestAnimationFrame(() => setShown(0));
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {shown === null ? value : `${shown}${suffix}`}
    </span>
  );
}

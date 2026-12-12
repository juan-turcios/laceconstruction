"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FaCalculator, FaCommentDots, FaEnvelope, FaPhoneAlt, FaTimes, FaWhatsapp } from "react-icons/fa";
import type { SiteContent } from "@/lib/content";

// Botones de contacto.
// Escritorio: columna fija a la derecha (plugin "Float Menu" del sitio original), con texto al pasar el mouse.
// Móvil: un botón flotante "Contact Us" que al tocarlo despliega las 4 opciones (así no tapa el contenido).
export default function FloatingMenu({ menu }: { menu: SiteContent["floatingMenu"] }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const items = [
    { label: menu.emailLabel, href: menu.email, icon: FaEnvelope, external: true },
    { label: menu.estimateLabel, href: menu.estimate, icon: FaCalculator, external: false },
    { label: menu.phoneLabel, href: menu.phone, icon: FaPhoneAlt, external: true },
    { label: menu.whatsappLabel, href: menu.whatsapp, icon: FaWhatsapp, external: true, iconClass: "wa" },
  ];

  // Cierra el menú móvil con Escape o al tocar fuera de él
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const renderLink = (
    { label, href, icon: Icon, external, iconClass }: (typeof items)[number],
    className: string,
    content: React.ReactNode,
    iconWrapClass?: string,
  ) => {
    // En móvil el icono va dentro de su propio círculo (poner fondo y padding al SVG lo deforma)
    const icon = iconWrapClass ? (
      <span className={iconWrapClass}>
        <Icon aria-hidden className={iconClass} />
      </span>
    ) : (
      <Icon aria-hidden />
    );
    return external ? (
      <a
        href={href}
        aria-label={label}
        className={className}
        onClick={() => setOpen(false)}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {icon}
        {content}
      </a>
    ) : (
      <Link href={href} aria-label={label} className={className} onClick={() => setOpen(false)}>
        {icon}
        {content}
      </Link>
    );
  };

  return (
    <>
      {/* Escritorio */}
      <ul className="fixed right-0.5 top-1/2 z-50 hidden -translate-y-1/2 space-y-0.5 md:block">
        {items.map((item) => (
          <li key={item.label}>
            {renderLink(
              item,
              "group relative flex size-12 items-center justify-center bg-primary text-[22px] text-white transition-colors hover:bg-accent",
              <span className="pointer-events-none absolute right-full mr-0.5 whitespace-nowrap bg-primary px-3 py-[13px] font-inter text-sm text-white opacity-0 transition group-hover:bg-accent group-hover:opacity-100">
                {item.label}
              </span>,
            )}
          </li>
        ))}
      </ul>

      {/* Móvil */}
      <div
        ref={rootRef}
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-50 md:hidden [body[data-menu-open]_&]:hidden"
      >
        <ul
          id="floating-contact-options"
          className={`absolute bottom-full right-0 mb-3 w-64 overflow-hidden rounded-xl bg-white origin-bottom-right shadow-[0_8px_30px_rgba(0,0,0,0.2)] transition-[opacity,scale,translate,visibility] ease-[var(--ease-out)] ${
            open ? "visible translate-y-0 scale-100 opacity-100 duration-300" : "invisible translate-y-2 scale-95 opacity-0 duration-150"
          }`}
        >
          {items.map((item) => (
            <li key={item.label} className="border-b border-black/5 last:border-0">
              {renderLink(
                item,
                "flex items-center gap-3 px-4 py-3.5 font-inter text-[15px] font-semibold text-dark transition-colors hover:bg-primary/5",
                <span>{item.label}</span>,
                "flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-[18px] text-white [&:has(.wa)]:text-[22px]",
              )}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="floating-contact-options"
          className="flex h-12 items-center gap-2 rounded-full bg-primary px-5 font-inter text-[15px] font-semibold text-white shadow-[0_6px_20px_rgba(0,0,0,0.25)] transition duration-200 active:scale-[0.96] active:bg-accent"
        >
          {open ? <FaTimes aria-hidden className="text-[16px]" /> : <FaCommentDots aria-hidden className="text-[18px]" />}
          {menu.toggleLabel}
        </button>
      </div>
    </>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "accent" | "primary" | "secondary" | "navy";

const COLORS: Record<Variant, string> = {
  accent: "bg-accent",
  primary: "bg-primary",
  secondary: "bg-secondary",
  navy: "bg-navy",
};

// Estilos compartidos para que todos los botones del sitio se vean iguales (también los <button> de formularios)
export function buttonClass(variant: Variant = "primary", size: "sm" | "md" = "md") {
  const sizes =
    size === "sm"
      ? "px-[17px] py-[10px] text-[14px] leading-[15px] rounded-[18px]"
      : "px-6 py-3 text-[16px] leading-[17px] rounded-[18px]";
  return `inline-flex items-center justify-center gap-2 font-inter font-semibold text-white transition duration-200 ease-[var(--ease-out)] hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] active:duration-75 disabled:opacity-60 disabled:hover:translate-y-0 disabled:active:scale-100 ${COLORS[variant]} ${sizes}`;
}

// Botón secundario con borde (fondo blanco)
export const outlineButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-[18px] border border-border bg-white px-5 py-3 font-inter text-[14px] font-semibold leading-[15px] text-heading transition duration-200 hover:border-primary hover:text-primary active:scale-[0.97]";

// Filtros y opciones seleccionables (Gallery, Services, sugerencias de búsqueda...)
export function chipClass(active = false) {
  return `inline-flex items-center gap-2 rounded-[18px] px-5 py-[11px] font-inter text-[14px] font-semibold leading-none transition duration-200 active:scale-[0.96] ${
    active ? "bg-primary text-white shadow-card" : "bg-light text-heading hover:bg-primary/10 hover:text-primary"
  }`;
}

type Props = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: "sm" | "md";
  className?: string;
};

// Botón de Inter con esquinas redondeadas, usado en todo el sitio
export default function Button({ href, children, variant = "primary", size = "md", className = "" }: Props) {
  const cls = `${buttonClass(variant, size)} ${className}`;

  if (/^(tel:|mailto:|https?:)/.test(href)) {
    return (
      <a href={href} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

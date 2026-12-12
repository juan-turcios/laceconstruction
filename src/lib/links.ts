// Utilidades sin dependencias de servidor (se pueden usar en componentes cliente)
export function serviceHref(slug: string) {
  return `/services/${slug}/`;
}

// Orden de los grupos de servicios en el menú y en /services/
export const SERVICE_GROUPS = ["remodeling", "systems", "interior", "exterior"] as const;

// Zonas de servicio: clave de la sección en el contenido -> dirección de su página
export const AREAS = [
  { key: "dc", slug: "washington-dc" },
  { key: "maryland", slug: "maryland" },
  { key: "virginia", slug: "virginia" },
] as const;

export function areaHref(slug: string) {
  return `/areas-we-serve/${slug}/`;
}

// Opción de un submenú: antes eran solo textos ("DC"), ahora pueden tener enlace
export type NavChild = string | { label: string; href: string };
export function navChild(child: NavChild) {
  return typeof child === "string" ? { label: child, href: null } : child;
}

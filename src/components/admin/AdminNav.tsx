"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaCog, FaComments, FaEnvelopeOpenText, FaHome, FaIdCard, FaImages, FaAddressCard, FaCertificate, FaMapMarkedAlt, FaPhotoVideo, FaShieldAlt, FaStar, FaTachometerAlt, FaThList, FaFileSignature, FaCommentDots, FaSearch, FaTools } from "react-icons/fa";

const LINKS = [
  { href: "/admin/", label: "Inicio", icon: FaTachometerAlt },
  { href: "/admin/general/", label: "Textos generales", icon: FaCog },
  { href: "/admin/home/", label: "Página Home", icon: FaHome },
  { href: "/admin/about/", label: "Página About", icon: FaIdCard },
  { href: "/admin/gallery-page/", label: "Página Gallery", icon: FaPhotoVideo },
  { href: "/admin/licenses/", label: "Página Licenses", icon: FaCertificate },
  { href: "/admin/areas/", label: "Areas we serve", icon: FaMapMarkedAlt },
  { href: "/admin/contact/", label: "Página Contact", icon: FaAddressCard },
  { href: "/admin/quote/", label: "Request a Quote", icon: FaFileSignature },
  { href: "/admin/review-page/", label: "Review Services", icon: FaCommentDots },
  { href: "/admin/search/", label: "Buscador", icon: FaSearch },
  { href: "/admin/privacy/", label: "Privacy Policy", icon: FaShieldAlt },
  { href: "/admin/services-page/", label: "Página Services", icon: FaThList },
  { href: "/admin/services/", label: "Servicios", icon: FaTools },
  { href: "/admin/gallery/", label: "Proyectos de galería", icon: FaImages },
  { href: "/admin/reviews/", label: "Reseñas", icon: FaStar },
  { href: "/admin/messages/", label: "Mensajes", icon: FaEnvelopeOpenText },
];

type Badges = Record<string, number>;

// Menú con la opción actual resaltada (lee la URL, por eso va dentro de <Suspense>)
// badges: número junto a una opción del menú (href → cantidad), ej. mensajes sin leer
export default function AdminNav({ badges }: { badges?: Badges }) {
  const pathname = usePathname();
  return <NavLinks current={pathname.endsWith("/") ? pathname : `${pathname}/`} badges={badges} />;
}

// Menú sin leer la URL: sirve como versión provisional mientras carga el de arriba
export function NavLinks({ current = "", badges = {} }: { current?: string; badges?: Badges }) {
  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col">
      {LINKS.map(({ href, label, icon: Icon }) => {
        const count = badges[href] ?? 0;
        const active = href === "/admin/" ? current === href : current.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm transition ${
              active ? "bg-white/15 font-semibold text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="text-base" aria-hidden />
            {label}
            {count > 0 && (
              <span
                className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold leading-none text-white"
                aria-label={`${count} pendiente(s)`}
              >
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
        );
      })}
      <a href="/" target="_blank" className="flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm text-white/75 hover:bg-white/10 hover:text-white">
        <FaComments className="text-base" aria-hidden />
        Ver la web ↗
      </a>
    </nav>
  );
}

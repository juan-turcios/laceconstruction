"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaCaretDown } from "react-icons/fa";
import type { Service, SiteContent } from "@/lib/content";
import { SERVICE_GROUPS, navChild, serviceHref } from "@/lib/links";

type Props = { site: SiteContent; services: Service[] };

export function isActive(pathname: string, href: string) {
  // Los enlaces a una sección (#Licenses) no marcan la opción como activa, igual que en el original
  if (href.includes("#")) return false;
  const path = href;
  if (path === "/") return pathname === "/";
  return pathname === path || pathname === path.replace(/\/$/, "");
}

export default function MainNav({ site, services }: Props) {
  const pathname = usePathname();
  // Submenú recién usado: se cierra al elegir una opción y no se vuelve a abrir hasta que el mouse sale de él
  const [dismissed, setDismissed] = useState<string | null>(null);

  const closeOnPick = (label: string) => (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest("a")) return;
    setDismissed(label);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  // Clases del submenú: abierto al pasar el mouse o con el teclado, salvo si se acaba de elegir una opción
  const dropdownState = (label: string) =>
    dismissed === label
      ? "invisible opacity-0"
      : "invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100";

  return (
    <nav aria-label="Main" className="relative hidden h-11 bg-primary px-3 md:block">
      <ul className="mx-auto flex h-full max-w-[1200px] items-center justify-center">
        {site.nav.map((item) => {
          // Una opción con submenú queda activa también en sus subpáginas (ej. /areas-we-serve/maryland/)
          const active =
            isActive(pathname, item.href) || (("children" in item || "mega" in item) && item.href !== "/" && pathname.startsWith(item.href));
          const hasDropdown = "mega" in item || "children" in item;
          return (
            <li
              key={item.label}
              className={`group flex h-full items-center ${"mega" in item ? "static" : "relative"}`}
              onMouseLeave={() => dismissed === item.label && setDismissed(null)}
            >
              <Link
                href={item.href}
                className={`flex h-full items-center gap-1 px-[17px] font-inter text-base font-semibold leading-6 transition-colors hover:text-accent ${
                  active ? "text-accent" : "text-white"
                }`}
              >
                {item.label}
                {hasDropdown && <FaCaretDown className="text-[13px]" aria-hidden />}
              </Link>

              {"mega" in item && (
                <div
                  onClick={closeOnPick(item.label)}
                  className={`absolute inset-x-0 top-full z-50 translate-y-2 px-3 transition-all duration-200 group-hover:translate-y-0 group-focus-within:translate-y-0 ${dropdownState(item.label)}`}
                >
                  <div className="mx-auto max-w-[1200px] border-t-4 border-accent bg-white p-8 shadow-header">
                    <div className="grid grid-cols-4 gap-8">
                      {SERVICE_GROUPS.map((group) => {
                        const list = services.filter((s) => s.category === group);
                        return (
                          <div key={group}>
                            <p className="mb-3 border-b border-border pb-2 font-inter text-[17px] font-semibold text-primary">
                              {site.megaMenuTitles[group]}
                            </p>
                            <ul>
                              {list.map((s) => (
                                <li key={s.slug} className="break-inside-avoid">
                                  <Link
                                    href={serviceHref(s.slug)}
                                    className="block py-[5px] font-vietnam text-[14px] text-text transition-colors hover:text-primary"
                                  >
                                    {s.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-6 border-t border-border pt-4 text-center">
                      <Link href="/services/" className="font-inter text-[15px] font-semibold text-primary hover:underline">
                        {site.megaMenuTitles.allLabel} →
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {"children" in item && item.children && (
                <ul
                  onClick={closeOnPick(item.label)}
                  className={`absolute left-0 top-full z-50 min-w-[200px] bg-white py-2 shadow-header transition-all duration-200 ${dropdownState(item.label)}`}
                >
                  {item.children.map((c) => {
                    const child = navChild(c);
                    return (
                      <li key={child.label}>
                        {child.href ? (
                          <Link
                            href={child.href}
                            className={`block px-5 py-2 font-vietnam text-[15px] transition hover:bg-light hover:text-primary ${isActive(pathname, child.href) ? "text-primary" : "text-text"}`}
                          >
                            {child.label}
                          </Link>
                        ) : (
                          <span className="block px-5 py-2 font-vietnam text-[15px] text-text">{child.label}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

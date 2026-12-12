"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaBars, FaChevronDown, FaPhoneAlt, FaTimes } from "react-icons/fa";
import type { Service, SiteContent } from "@/lib/content";
import { SERVICE_GROUPS, navChild, serviceHref } from "@/lib/links";
import { isActive } from "./MainNav";

type Props = { site: SiteContent; services: Service[] };

export default function MobileMenu({ site, services }: Props) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    // Oculta los botones flotantes (FloatingMenu) para que no tapen el menú
    document.body.toggleAttribute("data-menu-open", open);
    return () => {
      document.body.style.overflow = "";
      document.body.removeAttribute("data-menu-open");
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="flex items-center gap-3 md:hidden">
      <a href={`tel:${site.header.phoneTel}`} aria-label="Call" className="flex size-10 items-center justify-center rounded-full bg-primary text-white">
        <FaPhoneAlt />
      </a>
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex size-10 items-center justify-center rounded bg-primary text-xl text-white"
      >
        {open ? <FaTimes /> : <FaBars />}
      </button>

      {open && (
        <div className="fixed inset-x-0 bottom-0 top-[88px] z-50 animate-[drop-in_.45s_var(--ease-out)] overflow-y-auto bg-primary pb-10 motion-reduce:animate-[fadeIn_.2s_ease]">
          <ul>
            {site.nav.map((item, i) => {
              const isMega = "mega" in item;
              const children = "children" in item && item.children ? item.children.map(navChild) : [];
              const expandable = isMega || children.length > 0;
              return (
                <li
                  key={item.label}
                  className="animate-[rise-soft_.5s_var(--ease-out)_backwards] border-b border-white/15 motion-reduce:animate-none"
                  style={{ animationDelay: `${80 + i * 40}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <Link
                      href={item.href}
                      onClick={close}
                      className={`block flex-1 px-6 py-3.5 font-inter text-base font-semibold ${isActive(pathname, item.href) ? "text-accent" : "text-white"}`}
                    >
                      {item.label}
                    </Link>
                    {expandable && (
                      <button
                        type="button"
                        aria-label={`Open ${item.label}`}
                        onClick={() => setExpanded(expanded === item.label ? null : item.label)}
                        className="px-6 py-3.5 text-white"
                      >
                        <FaChevronDown className={`transition ${expanded === item.label ? "rotate-180" : ""}`} />
                      </button>
                    )}
                  </div>
                  {children.length > 0 && expanded === item.label && (
                    <ul className="animate-[drop-in_.35s_var(--ease-out)] bg-white px-6 py-2 motion-reduce:animate-none">
                      {children.map((child) => (
                        <li key={child.label}>
                          {child.href ? (
                            <Link href={child.href} onClick={close} className="block py-2 font-vietnam text-sm text-text">
                              {child.label}
                            </Link>
                          ) : (
                            <span className="block py-2 font-vietnam text-sm text-text">{child.label}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  {isMega && expanded === item.label && (
                    <div className="animate-[drop-in_.35s_var(--ease-out)] bg-white px-6 py-4 motion-reduce:animate-none">
                      {SERVICE_GROUPS.map((cat) => (
                        <div key={cat} className="mb-4">
                          <p className="mb-1 font-inter font-semibold text-primary">{site.megaMenuTitles[cat]}</p>
                          <ul>
                            {services
                              .filter((s) => s.category === cat)
                              .map((s) => (
                                <li key={s.slug}>
                                  <Link href={serviceHref(s.slug)} onClick={close} className="block py-1.5 font-vietnam text-sm text-text">
                                    {s.title}
                                  </Link>
                                </li>
                              ))}
                          </ul>
                        </div>
                      ))}
                      <Link href="/services/" onClick={close} className="block py-1.5 font-inter text-sm font-semibold text-primary">
                        {site.megaMenuTitles.allLabel} →
                      </Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-col items-center gap-3 px-6">
            <Link href={site.header.residential.href} onClick={close} className="w-full rounded-[18px] bg-accent py-3 text-center font-vietnam font-medium uppercase text-white">
              {site.header.residential.label}
            </Link>
            <Link href={site.header.commercial.href} onClick={close} className="w-full rounded-[18px] bg-white py-3 text-center font-vietnam font-medium uppercase text-primary">
              {site.header.commercial.label}
            </Link>
            <Link href={site.header.estimate.href} onClick={close} className="w-full rounded-[18px] bg-accent py-3 text-center font-inter text-sm font-semibold text-white">
              {site.header.estimate.label}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

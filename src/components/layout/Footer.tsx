import Image from "next/image";
import Link from "next/link";
import { FaCaretDown, FaFacebookF, FaInstagram } from "react-icons/fa";
import type { SiteContent } from "@/lib/content";
import DevCredit from "./DevCredit";

export default function Footer({ site }: { site: SiteContent }) {
  const f = site.footer;
  return (
    <footer>
      <div className="bg-footer-bg px-4 py-6 md:px-[57px]">
        <div className="mx-auto grid max-w-[1200px] gap-8 md:grid-cols-[528px_192px_222px_1fr]">
          {/* Logo + texto */}
          <div className="flex flex-col gap-4 sm:flex-row md:pr-24">
            <Image src={site.business.logo} alt={site.business.name} width={180} height={123} className="h-[123px] w-[180px] shrink-0 object-contain" />
            <p className="font-vietnam text-[14px] leading-[22px] text-footer-text">{f.about}</p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="mb-4 font-inter text-[15px] font-semibold uppercase leading-[15px] text-primary">{f.quickLinksTitle}</h3>
            <ul className="space-y-0 md:space-y-1.5">
              {f.quickLinks.map((link) => (
                <li key={link.label} className="group relative">
                  <Link href={link.href} className="inline-flex items-center gap-1 py-2 font-vietnam text-[15px] leading-5 text-footer-text hover:text-primary md:py-0">
                    {link.label}
                    {"children" in link && <FaCaretDown className="text-xs" aria-hidden />}
                  </Link>
                  {"children" in link && link.children && (
                    <ul className="invisible absolute left-0 top-full z-10 min-w-[200px] bg-white py-2 opacity-0 shadow-header transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                      {link.children.map((c) => (
                        <li key={c.label}>
                          <Link href={c.href} className="block px-4 py-2 font-vietnam text-[14px] text-footer-text hover:text-primary">
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Get in touch */}
          <div>
            <h3 className="mb-4 font-inter text-[15px] font-semibold uppercase leading-[15px] text-primary">{f.contactTitle}</h3>
            <ul className="space-y-0 font-vietnam text-[15px] text-footer-text md:space-y-2">
              <li>
                <a href={`mailto:${f.email}`} className="inline-block py-2 hover:text-primary md:py-0">Email: {f.email}</a>
              </li>
              <li>
                <a href={`tel:${f.phoneTel}`} className="inline-block py-2 hover:text-primary md:py-0">Phone: {f.phoneDisplay}</a>
              </li>
            </ul>
          </div>

          {/* Redes */}
          <div className="flex items-start gap-5 md:justify-center">
            {site.topbar.facebook && (
              <a href={site.topbar.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="-m-2 p-2 text-primary hover:opacity-80">
                <FaFacebookF className="text-[23px]" />
              </a>
            )}
            <a href={site.topbar.instagram || "#"} target={site.topbar.instagram ? "_blank" : undefined} rel="noopener noreferrer" aria-label="Instagram" className="-m-2 p-2 text-primary hover:opacity-80">
              <FaInstagram className="text-[23px]" />
            </a>
          </div>
        </div>
      </div>
      <div className="flex min-h-[45px] flex-col items-center justify-center gap-1 bg-primary px-4 pb-[calc(5rem+env(safe-area-inset-bottom))] pt-3 text-center md:relative md:py-2">
        <p className="font-vietnam text-base font-light leading-6 text-[#c8d5dc]">{f.copyright}</p>
        {/* En escritorio va a la derecha, sin mover el copyright del centro */}
        <DevCredit className="md:absolute md:right-6 md:top-1/2 md:-translate-y-1/2" />
      </div>
    </footer>
  );
}

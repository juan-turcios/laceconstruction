import Image from "next/image";
import Link from "next/link";
import { FaChevronRight, FaPhoneAlt } from "react-icons/fa";
import type { Service, SiteContent } from "@/lib/content";
import TopBar from "./TopBar";
import MainNav from "./MainNav";
import MobileMenu from "./MobileMenu";

type Props = { site: SiteContent; services: Service[] };

function PillButton({ href, label, color }: { href: string; label: string; color: "accent" | "primary" }) {
  return (
    <Link
      href={href}
      className={`inline-flex h-12 w-40 items-center justify-center gap-3 rounded-[72px] font-vietnam text-[15px] font-medium uppercase text-white transition hover:scale-105 ${
        color === "accent" ? "bg-accent" : "bg-primary"
      }`}
    >
      {label}
      <FaChevronRight className="text-[11px]" aria-hidden />
    </Link>
  );
}

export default function Header({ site, services }: Props) {
  const h = site.header;
  return (
    <header className="relative z-40">
      <TopBar topbar={site.topbar} searchPlaceholder={site.searchBox.placeholder} />

      <div className="relative z-20 bg-white shadow-header">
        <div className="mx-auto flex h-[88px] max-w-[1200px] items-center justify-between px-4 md:h-32 md:px-0">
          {/* Teléfono */}
          <a href={`tel:${h.phoneTel}`} className="hidden w-[300px] items-center gap-3 p-2.5 lg:flex">
            <span className="flex h-[39px] w-[37px] items-center justify-center rounded-full bg-primary text-white">
              <FaPhoneAlt className="text-[17px]" aria-hidden />
            </span>
            <span className="font-inter text-[17px] leading-tight">
              <span className="block font-semibold text-primary">{h.phoneLabel}</span>
              <span className="block font-medium text-black">{h.phoneDisplay}</span>
            </span>
          </a>

          {/* Residential */}
          <div className="hidden w-[199px] flex-col items-center p-2.5 text-center md:flex">
            <PillButton href={h.residential.href} label={h.residential.label} color="accent" />
            <p className="mt-2 font-vietnam text-[13px] font-light leading-4 text-text">{h.licensedText}</p>
            <p className="font-vietnam text-[13px] text-accent">{h.licensedAreas}</p>
          </div>

          {/* Logo */}
          <Link href="/" className="shrink-0" aria-label="LACE Construction - Home">
            <Image
              src={site.business.logo}
              alt={site.business.name}
              width={185}
              height={126}
              className="h-[80px] w-auto object-contain md:h-[126px]"
              preload
            />
          </Link>

          {/* Commercial */}
          <div className="hidden w-[199px] flex-col items-center p-2.5 text-center md:flex">
            <PillButton href={h.commercial.href} label={h.commercial.label} color="primary" />
            <p className="mt-2 font-vietnam text-[13px] font-light leading-4 text-text">{h.licensedText}</p>
            <p className="font-vietnam text-[13px] text-primary">{h.licensedAreas}</p>
          </div>

          {/* Estimado */}
          <div className="hidden w-[294px] justify-center p-2.5 lg:flex">
            <Link
              href={h.estimate.href}
              className="inline-flex h-[50px] w-[260px] items-center justify-center gap-3 rounded-[31px] bg-accent px-4 font-inter text-[13px] font-semibold text-white transition hover:brightness-95"
            >
              {h.estimate.label}
              <FaChevronRight className="text-[10px]" aria-hidden />
            </Link>
          </div>

          <MobileMenu site={site} services={services} />
        </div>

        <MainNav site={site} services={services} />
      </div>
    </header>
  );
}

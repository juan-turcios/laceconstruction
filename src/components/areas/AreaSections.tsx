import Image from "next/image";
import Link from "next/link";
import { FaArrowRight, FaClock, FaMapMarkerAlt, FaRegCheckCircle, FaShieldAlt } from "react-icons/fa";
import type { Area, AreasContent } from "@/lib/content";
import { AREAS, areaHref } from "@/lib/links";
import Button, { chipClass } from "@/components/ui/Button";
import RichText from "@/components/ui/RichText";
import ExperienceBadge from "@/components/ui/ExperienceBadge";

// Encabezado con el estilo de las secciones del Home
function Heading({ eyebrow, title, className = "" }: { eyebrow?: string; title: string; className?: string }) {
  return (
    <div className={`text-center ${className}`}>
      {eyebrow && <p className="eyebrow text-[13px]">{eyebrow}</p>}
      <h2 className="mx-auto mt-[18px] max-w-[900px] font-inter text-[30px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
        {title}
      </h2>
    </div>
  );
}

// Etiqueta de estado: verde "Licensed & Insured" o ámbar "Coming Soon"
function StatusPill({ area, className = "" }: { area: Area; className?: string }) {
  const Icon = area.comingSoon ? FaClock : FaShieldAlt;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-vietnam text-[12px] font-semibold uppercase tracking-wide ${
        area.comingSoon ? "bg-[#fff4d6] text-[#9a6a00]" : "bg-accent/10 text-[#078a10]"
      } ${className}`}
    >
      <Icon aria-hidden /> {area.statusLabel}
    </span>
  );
}

// ================= Página principal /areas-we-serve/ =================

export function AreasIntro({ data }: { data: AreasContent["intro"] }) {
  return (
    <section className="bg-[#fdfdfd] px-4 pb-4 pt-[70px]">
      <Heading eyebrow={data.eyebrow} title={data.title} />
      <p className="mx-auto mt-6 max-w-[820px] text-center font-vietnam text-base font-light leading-[1.7] text-dark">
        <RichText text={data.text} strongClassName="font-semibold" />
      </p>
    </section>
  );
}

export function AreaCards({ header, areas }: { header: AreasContent["regionsHeader"]; areas: (Area & { slug: string })[] }) {
  return (
    <section className="bg-[#fdfdfd] px-4 pb-[70px] pt-[40px]">
      <Heading eyebrow={header.eyebrow} title={header.title} />
      <ul data-reveal="stagger" className="mx-auto mt-10 grid max-w-[1200px] gap-[24px] md:grid-cols-3">
        {areas.map((area) => (
          <li key={area.slug}>
            <Link
              href={areaHref(area.slug)}
              className="group flex h-full flex-col overflow-hidden rounded-[10px] bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgb(0_0_0/0.12)]"
            >
              <span className="relative block aspect-[4/3] overflow-hidden">
                <Image src={area.image} alt={area.name} fill sizes="(min-width: 768px) 390px, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute inset-0 bg-linear-to-t from-navy/80 via-navy/10 to-transparent" />
                <span className="absolute bottom-4 left-5 flex items-center gap-2 font-inter text-[28px] font-semibold text-white">
                  <FaMapMarkerAlt className="text-[22px] text-accent" aria-hidden />
                  {area.name}
                </span>
              </span>
              <span className="flex flex-1 flex-col px-6 pb-6 pt-5">
                <StatusPill area={area} className="self-start" />
                <span className="mt-3 block flex-1 font-vietnam text-base font-light leading-[1.6] text-text">{area.summary}</span>
                <span className="mt-5 inline-flex items-center gap-2 font-inter text-[16px] font-semibold text-primary">
                  {header.buttonLabel}
                  <FaArrowRight className="text-[13px] transition group-hover:translate-x-1" aria-hidden />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ================= Página de cada zona =================

export function AreaIntro({ area }: { area: Area }) {
  return (
    <section className="bg-[#fdfdfd] px-4 py-[70px]">
      <div className="mx-auto grid max-w-[1100px] items-center gap-12 md:grid-cols-2 md:gap-[70px]">
        <div>
          <p className="eyebrow eyebrow--left !text-[15px] font-vietnam">{area.eyebrow}</p>
          <h2 className="mt-[17px] font-inter text-[32px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
            {area.title}
          </h2>
          <StatusPill area={area} className="mt-4" />
          <div className="mt-6 space-y-4 font-vietnam text-base font-light leading-[1.7] text-dark">
            {area.paragraphs.map((p) => (
              <p key={p}>
                <RichText text={p} strongClassName="font-semibold" />
              </p>
            ))}
          </div>
          <Button href={area.button.href} variant="accent" className="mt-8">
            {area.button.label}
          </Button>
        </div>
        <div className="relative">
          <div data-reveal="clip" className="relative aspect-[4/3] overflow-hidden rounded-[10px] shadow-card">
            <Image src={area.image} alt={area.name} fill loading="eager" sizes="(min-width: 768px) 520px, 100vw" className="object-cover" />
          </div>
          <ExperienceBadge />
        </div>
      </div>
    </section>
  );
}

export function AreaHighlights({ area }: { area: Area }) {
  return (
    <section className="bg-light px-4 py-[70px]">
      <ul data-reveal="stagger" className="mx-auto grid max-w-[1100px] gap-[24px] md:grid-cols-3">
        {area.highlights.map((h) => (
          <li key={h.title} className="rounded-[10px] bg-white p-7 shadow-card">
            <FaRegCheckCircle className="text-[40px] text-primary" aria-hidden />
            <h3 className="mt-4 font-vietnam text-[26px] leading-[1.2] text-primary">{h.title}</h3>
            <p className="mt-3 font-vietnam text-base font-light leading-[1.6] text-text">
              <RichText text={h.text} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AreaCities({ area }: { area: Area }) {
  return (
    <section className="bg-white px-4 py-[70px]">
      <Heading eyebrow={area.citiesEyebrow} title={area.citiesTitle} />
      <ul data-reveal="stagger" className="mx-auto mt-8 flex max-w-[1000px] flex-wrap justify-center gap-3">
        {area.cities.map((city) => (
          <li
            key={city}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-2.5 font-vietnam text-[15px] text-dark shadow-card"
          >
            <FaMapMarkerAlt className="text-primary" aria-hidden />
            {city}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AreaComingSoon({ note }: { note: string }) {
  return (
    <section className="bg-light px-4 py-[50px]">
      <p className="mx-auto flex max-w-[760px] items-start gap-3 rounded-[10px] border border-dashed border-[#e0b84c] bg-[#fffaf0] px-6 py-5 font-vietnam text-base font-light leading-[1.6] text-dark">
        <FaClock className="mt-1 shrink-0 text-[#9a6a00]" aria-hidden />
        <span>
          <RichText text={note} strongClassName="font-semibold text-[#9a6a00]" />
        </span>
      </p>
    </section>
  );
}

// Enlaces a las otras zonas, al final de cada página
export function OtherAreas({ current, areas, label }: { current: string; areas: (Area & { slug: string })[]; label: string }) {
  const others = areas.filter((a) => a.slug !== current);
  return (
    <section className="bg-white px-4 py-[50px]">
      <div className="mx-auto flex max-w-[1100px] flex-col items-center gap-4 md:flex-row md:justify-center md:gap-6">
        <p className="font-inter text-[18px] font-semibold text-heading">{label}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {others.map((a) => (
            <Link
              key={a.slug}
              href={areaHref(a.slug)}
              className={chipClass()}
            >
              <FaMapMarkerAlt aria-hidden /> {a.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// Lista de zonas con su dirección, en el orden del menú
export function areasWithSlugs(content: AreasContent) {
  return AREAS.map(({ key, slug }) => ({ ...(content[key] as Area), slug }));
}

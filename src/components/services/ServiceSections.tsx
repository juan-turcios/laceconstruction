import Image from "next/image";
import Link from "next/link";
import { FaArrowRight, FaCheck, FaPhoneAlt, FaRegCheckCircle } from "react-icons/fa";
import type { Service, ServiceContent, ServicesPageContent } from "@/lib/content";
import Button from "@/components/ui/Button";
import RichText from "@/components/ui/RichText";
import ExperienceBadge from "@/components/ui/ExperienceBadge";
import ServiceCard, { AudienceTags } from "./ServiceCard";

type Detail = ServicesPageContent["detail"];

// Encabezado con el estilo de las secciones del Home
export function Heading({ eyebrow, title, className = "" }: { eyebrow?: string; title: string; className?: string }) {
  return (
    <div className={`text-center ${className}`}>
      {eyebrow && <p className="eyebrow text-[13px]">{eyebrow}</p>}
      <h2 className="mx-auto mt-[18px] max-w-[900px] font-inter text-[30px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
        {title}
      </h2>
    </div>
  );
}

// ================= Página principal /services/ =================

export function ServicesIntro({ data }: { data: ServicesPageContent["intro"] }) {
  return (
    <div className="mx-auto max-w-[860px] text-center">
      <Heading eyebrow={data.eyebrow} title={data.title} />
      <div className="mt-6 space-y-3 font-vietnam text-base font-light leading-[1.7] text-text md:text-[17px]">
        {data.paragraphs.map((p) => (
          <p key={p}>
            <RichText text={p} strongClassName="font-semibold text-heading" />
          </p>
        ))}
      </div>
    </div>
  );
}

// Pasos del proceso de trabajo (se repite en /services/ y en cada servicio)
export function ServiceProcess({ data, className = "bg-white" }: { data: ServicesPageContent["process"]; className?: string }) {
  return (
    <section className={`px-4 py-[70px] ${className}`}>
      <Heading eyebrow={data.eyebrow} title={data.title} />
      <ol data-reveal="stagger" className="mx-auto mt-10 grid max-w-[1140px] gap-[24px] sm:grid-cols-2 lg:grid-cols-4">
        {data.steps.map((step, i) => (
          <li key={step.title} className="relative rounded-[10px] bg-white p-7 shadow-card">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary font-inter text-[20px] font-bold text-white">
              {i + 1}
            </span>
            <h3 className="mt-5 font-inter text-[20px] font-semibold leading-[1.3] text-heading">{step.title}</h3>
            <p className="mt-2 font-vietnam text-[15px] font-light leading-[1.6] text-text">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ================= Página de cada servicio /services/<slug>/ =================

export function ServiceIntro({ service, data, detail }: { service: Service; data: ServiceContent["intro"]; detail: Detail }) {
  return (
    <section className="bg-white px-4 py-[70px]">
      <div className="mx-auto grid max-w-[1140px] items-center gap-12 md:grid-cols-2 md:gap-[70px]">
        <div>
          <p className="eyebrow eyebrow--left !text-[15px] font-vietnam">{data.eyebrow}</p>
          <h2 className="mt-[17px] font-inter text-[32px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
            {data.title}
          </h2>
          <AudienceTags
            audiences={service.audiences}
            labels={{ residential: detail.residentialTag, commercial: detail.commercialTag }}
            className="mt-4"
          />
          <div className="mt-6 space-y-4 font-vietnam text-base font-light leading-[1.7] text-dark">
            {data.paragraphs.map((p) => (
              <p key={p}>
                <RichText text={p} strongClassName="font-semibold" />
              </p>
            ))}
          </div>
          {data.points.length > 0 && (
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {data.points.map((point) => (
                <li key={point} className="flex items-start gap-2.5 font-vietnam text-[15px] text-heading">
                  <FaRegCheckCircle className="mt-[3px] shrink-0 text-[17px] text-accent" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button href={`${detail.quoteHref}?service=${service.slug}`} variant="accent">
              {detail.quoteLabel}
            </Button>
            <a href={detail.callHref} className="inline-flex items-center gap-2 py-2.5 font-inter text-[15px] font-semibold text-primary hover:underline">
              <FaPhoneAlt aria-hidden /> {detail.callLabel}
            </a>
          </div>
        </div>
        <div className="relative">
          <div data-reveal="clip" className="relative aspect-[4/3] overflow-hidden rounded-[10px] shadow-card">
            <Image src={data.image} alt={service.title} fill loading="eager" sizes="(min-width: 768px) 535px, 100vw" className="object-cover" />
          </div>
          <ExperienceBadge />
        </div>
      </div>
    </section>
  );
}

// Bloques "Residential" / "Commercial" (o sub-servicios) con foto alternando a cada lado
export function ServiceOfferings({ data }: { data: ServiceContent["offerings"] }) {
  if (!data.blocks.length) return null;
  return (
    <section className="bg-light px-4 py-[70px]">
      <Heading eyebrow={data.eyebrow} title={data.title} />
      <div className="mx-auto mt-12 max-w-[1140px] space-y-[30px]">
        {data.blocks.map((item, i) => {
          const commercial = item.tag.toLowerCase().startsWith("commercial");
          return (
            <article
              key={item.title}
              className="grid overflow-hidden rounded-[10px] bg-white shadow-card md:grid-cols-2"
            >
              <div data-reveal="clip" className={`relative min-h-[260px] ${i % 2 ? "md:order-2" : ""}`}>
                <Image src={item.image} alt={item.title} fill sizes="(min-width: 768px) 570px, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-col justify-center p-7 md:p-10">
                <span
                  className={`self-start rounded-full px-3 py-1 font-vietnam text-[12px] font-semibold uppercase tracking-wide ${
                    commercial ? "bg-accent/10 text-[#078a10]" : "bg-primary/10 text-primary"
                  }`}
                >
                  {item.tag}
                </span>
                <h3 className="mt-4 font-inter text-[24px] font-semibold leading-[1.3] text-heading md:text-[28px]">{item.title}</h3>
                <p className="mt-3 font-vietnam text-base font-light leading-[1.7] text-text">
                  <RichText text={item.text} strongClassName="font-semibold" />
                </p>
                {item.list.length > 0 && (
                  <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                    {item.list.map((li) => (
                      <li key={li} className="flex items-start gap-2.5 font-vietnam text-[15px] text-heading">
                        <span className="mt-[3px] flex size-[18px] shrink-0 items-center justify-center rounded-full bg-primary text-[9px] text-white">
                          <FaCheck aria-hidden />
                        </span>
                        {li}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

// Otros servicios del mismo grupo
export function RelatedServices({
  services,
  detail,
  buttonLabel,
  className = "bg-light",
}: {
  services: Service[];
  detail: Detail;
  buttonLabel: string;
  className?: string;
}) {
  if (!services.length) return null;
  return (
    <section className={`px-4 py-[70px] ${className}`}>
      <Heading eyebrow={detail.relatedEyebrow} title={detail.relatedTitle} />
      <ul data-reveal="stagger" className="mx-auto mt-10 grid max-w-[1140px] gap-[24px] sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <li key={s.slug}>
            <ServiceCard service={s} labels={{ residential: detail.residentialTag, commercial: detail.commercialTag, button: buttonLabel }} />
          </li>
        ))}
      </ul>
      <div className="mt-10 text-center">
        <Link href="/services/" className="inline-flex items-center gap-2 py-2.5 font-inter text-[16px] font-semibold text-primary hover:underline">
          {detail.allServicesLabel} <FaArrowRight className="text-[12px]" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

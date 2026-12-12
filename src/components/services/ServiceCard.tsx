import Image from "next/image";
import Link from "next/link";
import { FaArrowRight, FaBuilding, FaHome } from "react-icons/fa";
import type { Service } from "@/lib/content";
import { serviceHref } from "@/lib/links";

type Labels = { residential: string; commercial: string; button: string };

// Etiquetas "Residential" / "Commercial" de un servicio
export function AudienceTags({ audiences, labels, className = "" }: { audiences: Service["audiences"]; labels: Omit<Labels, "button">; className?: string }) {
  return (
    <span className={`flex flex-wrap gap-2 ${className}`}>
      {audiences.includes("residential") && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 font-vietnam text-[11px] sm:px-3 sm:text-[12px] font-semibold uppercase tracking-wide text-primary">
          <FaHome aria-hidden /> {labels.residential}
        </span>
      )}
      {audiences.includes("commercial") && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-1 font-vietnam text-[11px] sm:px-3 sm:text-[12px] font-semibold uppercase tracking-wide text-[#078a10]">
          <FaBuilding aria-hidden /> {labels.commercial}
        </span>
      )}
    </span>
  );
}

// Tarjeta de un servicio (página /services/ y "servicios relacionados").
// En móvil es una fila compacta (foto a la izquierda) para que la lista de 17 servicios no sea interminable.
export default function ServiceCard({ service, labels }: { service: Service; labels: Labels }) {
  return (
    <Link
      href={serviceHref(service.slug)}
      className="group flex h-full overflow-hidden rounded-[10px] bg-white shadow-card sm:flex-col transition duration-300 hover:-translate-y-1"
    >
      <span className="relative block w-[110px] shrink-0 overflow-hidden bg-light sm:aspect-[16/10] sm:w-auto">
        {service.image && (
          <Image
            src={service.image}
            alt={service.title}
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 110px"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col p-4 sm:p-6">
        <AudienceTags audiences={service.audiences} labels={labels} />
        <span className="mt-2.5 block font-inter text-[17px] font-semibold sm:mt-4 sm:text-[21px] leading-[1.3] text-heading transition-colors group-hover:text-primary">
          {service.title}
        </span>
        {service.summary && <span className="mt-1.5 line-clamp-2 block flex-1 font-vietnam text-[14px] font-light leading-[1.5] text-text sm:mt-2 sm:line-clamp-none sm:text-[15px] sm:leading-[1.6]">{service.summary}</span>}
        <span className="mt-3 inline-flex items-center gap-2 font-inter text-[14px] font-semibold text-primary sm:mt-5 sm:text-[15px]">
          {labels.button}
          <FaArrowRight className="text-[12px] transition group-hover:translate-x-1" aria-hidden />
        </span>
      </span>
    </Link>
  );
}

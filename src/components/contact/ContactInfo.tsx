import type { ReactNode } from "react";
import { FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";
import type { ContactContent } from "@/lib/content";

function InfoCard({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-4 rounded-[10px] bg-white px-5 py-7 shadow-card sm:gap-5 sm:px-7 sm:py-8">
      <span className="flex size-11 shrink-0 sm:size-12 items-center justify-center rounded-full bg-secondary/10 text-[22px] text-secondary">{icon}</span>
      <div className="min-w-0">
        <h3 className="font-inter text-[20px] font-medium text-heading">{title}</h3>
        <div className="mt-3 font-vietnam text-[16px] font-semibold leading-[1.6] text-[#444]">{children}</div>
      </div>
    </div>
  );
}

// Tarjetas de dirección, correos y teléfonos
export default function ContactInfo({ data }: { data: ContactContent["info"] }) {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.addressLines.join(" "))}`;
  return (
    <div className="flex flex-col gap-6">
      <InfoCard icon={<FaMapMarkerAlt aria-hidden />} title={data.addressTitle}>
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary">
          {data.addressLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </a>
      </InfoCard>
      <InfoCard icon={<FaEnvelope aria-hidden />} title={data.emailTitle}>
        {data.emails.map((email) => (
          <a key={email} href={`mailto:${email}`} className="block py-1.5 text-[15px] [overflow-wrap:anywhere] hover:text-primary">
            {email}
          </a>
        ))}
      </InfoCard>
      <InfoCard icon={<FaPhoneAlt aria-hidden />} title={data.phoneTitle}>
        <div className="space-y-4">
          {data.phones.map((p) => (
            <p key={p.tel}>
              <span className="block">{p.label}</span>
              <a href={`tel:${p.tel}`} className="inline-block py-1.5 hover:text-primary">
                {p.display}
              </a>
            </p>
          ))}
        </div>
      </InfoCard>
    </div>
  );
}

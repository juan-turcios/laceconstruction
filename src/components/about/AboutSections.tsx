import Image from "next/image";
import { FaCheckCircle, FaCog, FaHome, FaRegCheckCircle } from "react-icons/fa";
import type { AboutContent, LicensesContent } from "@/lib/content";
import Button from "@/components/ui/Button";
import RichText from "@/components/ui/RichText";
import LicenseList from "./LicenseList";

// ---------- Experiencia + "Why Choose LACE Construction LLC?" ----------
const BADGE_ICONS = [FaCheckCircle, FaCog, FaHome];

export function AboutIntro({ data }: { data: AboutContent["intro"] }) {
  return (
    <section className="relative bg-white py-[80px] pb-[50px] md:py-[2%]">
      <div
        className="absolute inset-0 opacity-[0.55]"
        style={{ backgroundImage: "url(/images/about/pattern-bg.png)", backgroundSize: "cover", backgroundPosition: "0 0", backgroundRepeat: "no-repeat" }}
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-[1140px] gap-10 px-5 md:grid-cols-2 md:gap-[10px] md:px-0 md:py-[30px]">
        {/* Columna izquierda */}
        <div className="flex flex-col gap-[17px] md:px-[10px]">
          <p className="eyebrow eyebrow--left font-vietnam">{data.eyebrow}</p>
          <h2 className="max-w-[92.5%] font-inter text-[32px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
            {data.title}
          </h2>
          <ul className="flex flex-col gap-0">
            {data.badges.map((badge, i) => {
              const Icon = BADGE_ICONS[i % BADGE_ICONS.length];
              return (
                <li key={badge} className="flex items-center gap-[8px] font-inter text-[13px] font-semibold uppercase leading-[16px] text-dark">
                  <Icon className="shrink-0 text-[14px] text-primary" aria-hidden />
                  {badge}
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-left md:text-justify font-vietnam text-base font-normal leading-[20px] text-text md:max-w-[77%]">
            <RichText text={data.text} strongClassName="font-semibold" />
          </p>
        </div>

        {/* Columna derecha */}
        <div className="flex flex-col justify-center md:px-[10px]">
          <h3 className="text-center font-inter text-[28px] font-semibold leading-[1.6em] text-heading md:text-left md:leading-[53px]">
            {data.whyTitleLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h3>
          <ul className="mt-[3px] flex flex-col gap-[3px]">
            {data.features.map((f) => (
              <li
                key={f.title}
                className="flex flex-col items-center gap-[18px] border-b-2 border-border p-[10px] pb-[20px] pt-[45px] text-center md:flex-row md:text-left"
              >
                <FaRegCheckCircle className="shrink-0 text-[40px] text-primary" aria-hidden />
                <div>
                  <h4 className="mb-[11px] font-vietnam text-[29px] leading-[1.2] text-primary">{f.title}</h4>
                  <p className="font-vietnam text-base font-light leading-[20px] text-text">
                    <RichText text={f.text} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// ---------- Franja azul "Our team at work" ----------
export function AboutTeam({ data }: { data: AboutContent["team"] | LicensesContent["cta"] }) {
  return (
    <section className="relative overflow-hidden bg-primary px-4 py-[80px] pb-[50px] md:py-[10px]">
      <Image src={data.background} alt="" fill sizes="100vw" className="object-cover opacity-[0.14]" />
      <div className="relative mx-auto flex max-w-[1440px] flex-col items-center gap-4 py-4">
        <p className="eyebrow !text-white">{data.eyebrow}</p>
        <h2 className="text-left font-inter text-[30px] font-semibold leading-[1.3] text-white md:text-center md:text-[40px] md:leading-[53px]">
          {data.title}
        </h2>
        <p className="w-[93%] text-left font-vietnam text-base font-light leading-[20px] text-white md:text-center">{data.text}</p>
        <div className="mt-2 flex w-full flex-col items-center justify-center gap-5 sm:flex-row sm:gap-10">
          {data.buttons.map((b, i) => (
            <Button
              key={b.label}
              href={b.href}
              variant={b.variant as "accent" | "secondary"}
              className={i === 0 ? "w-full max-w-[254px]" : ""}
            >
              {b.label}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- Licencias y certificaciones ----------
export function AboutLicenses({ data }: { data: LicensesContent["licenses"] }) {
  return (
    <section id="Licenses" className="scroll-mt-24 bg-white px-[5px] py-4 md:px-0 md:py-[43px]">
      <div className="mx-auto flex max-w-[1140px] flex-col gap-4">
        <p className="eyebrow eyebrow--plain mx-auto">{data.eyebrow}</p>
        {data.groups.map((group) => (
          <div key={group.title} className="flex flex-col gap-4">
            <h2 className="mx-auto max-w-[960px] text-left font-inter text-[30px] font-semibold leading-[1.3] text-heading md:text-center md:text-[40px] md:leading-[53px]">
              {group.title}
            </h2>
            <LicenseList items={group.items} />
          </div>
        ))}
      </div>
    </section>
  );
}

// ---------- Virginia (Coming Soon) ----------
export function AboutVirginia({ data }: { data: AboutContent["virginia"] }) {
  return (
    <section className="bg-light px-4 py-[3%]">
      <div className="mx-auto grid max-w-[1140px] items-center gap-6 py-6 md:grid-cols-2 md:gap-[20px] md:py-0">
        <div className="flex justify-center md:px-[10px]">
          <div className="flex aspect-square w-full max-w-[502px] items-center justify-center rounded-full bg-white">
            <Image src={data.image} alt="Lace Construction Maryland license, Washington D.C. license." width={500} height={403} sizes="(min-width: 768px) 470px, 90vw" className="h-auto w-[93%]" />
          </div>
        </div>
        <div className="flex flex-col gap-5 md:px-[10px]">
          <p className="eyebrow eyebrow--left font-vietnam">{data.eyebrow}</p>
          <h2 className="max-w-[92.5%] font-inter text-[30px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
            {data.title}
          </h2>
          <div className="space-y-4 font-vietnam text-base font-light leading-[20px] text-dark">
            {data.paragraphs.map((p) => (
              <p key={p}>
                <RichText text={p} />
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

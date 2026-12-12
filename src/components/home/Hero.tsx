import Image from "next/image";
import type { CSSProperties } from "react";
import type { HomeContent } from "@/lib/content";
import ImageCard from "@/components/ui/ImageCard";

// Retraso de cada pieza de la entrada (segundos)
const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default function Hero({ hero }: { hero: HomeContent["hero"] }) {
  return (
    // Entrada del Home: la foto se asienta, las líneas del eyebrow se dibujan,
    // el título aparece enfocándose y las tarjetas suben una tras otra.
    <section data-hero className="relative overflow-hidden bg-white pb-[100px] pt-[29px]">
      <Image src={hero.background} alt="" fill preload sizes="100vw" className="motion-settle object-cover object-bottom opacity-[0.36]" />
      <div className="relative mx-auto max-w-[1440px] px-4 text-center md:px-[35px]">
        <p className="eyebrow motion-lines motion-rise mt-5">{hero.eyebrow}</p>
        <h1
          className="motion-rise mx-auto mt-6 max-w-[1309px] font-inter text-[36px] font-semibold leading-[1.1] text-primary md:text-[56px] md:leading-[60px]"
          style={delay(0.1)}
        >
          {hero.title}
        </h1>
        <div className="motion-rise mx-auto mt-8 max-w-[1072px] space-y-[16px] font-vietnam text-base font-light leading-[26px] text-text" style={delay(0.25)}>
          {hero.paragraphs.map((p) => (
            <p key={p.slice(0, 20)} className="mx-auto max-w-[1000px]">
              {p}
            </p>
          ))}
        </div>
        <h2
          className="motion-rise mt-[22px] font-inter text-[22px] font-semibold leading-[1.4] text-heading md:text-[24px] md:leading-[53px]"
          style={delay(0.35)}
        >
          {hero.subtitle}
        </h2>

        <div className="mx-auto mt-[38px] grid max-w-[1365px] grid-cols-2 gap-x-3 gap-y-8 sm:gap-10 lg:grid-cols-5 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2 max-lg:[&>*:last-child:nth-child(odd)]:mx-auto max-lg:[&>*:last-child:nth-child(odd)]:w-1/2">
          {hero.cards.map((card, i) => (
            <div key={card.title} className="motion-rise" style={delay(0.45 + i * 0.08)}>
              <ImageCard
                title={card.title}
                image={card.image}
                href={card.href}
                buttonLabel={hero.buttonLabel}
                sizes="(max-width: 1024px) 50vw, 260px"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

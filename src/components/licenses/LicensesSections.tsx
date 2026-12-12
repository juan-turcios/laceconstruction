"use client";

import { useState } from "react";
import Image from "next/image";
import { FaExpand, FaRegCheckCircle } from "react-icons/fa";
import type { LicensesContent } from "@/lib/content";
import Lightbox from "@/components/ui/Lightbox";
import RichText from "@/components/ui/RichText";

// Los títulos del original vienen con mayúsculas mezcladas ("Maryland LICENSE"): se normalizan
const titleCase = (s: string) => s.toLowerCase().replace(/(^|[\s.,(])(\p{L})/gu, (_, p: string, c: string) => p + c.toUpperCase());

// ---------- Introducción: texto + 3 puntos clave (mismo estilo que "Experience" del Home) ----------
export function LicensesIntro({ data }: { data: LicensesContent["intro"] }) {
  return (
    <section className="bg-[#fdfdfd] px-4 py-[70px]">
      <div className="mx-auto grid max-w-[1100px] gap-12 md:grid-cols-[1fr_1fr] md:gap-[90px]">
        <div>
          <p className="eyebrow eyebrow--left !text-[15px] font-vietnam">{data.eyebrow}</p>
          <h2 className="mt-[17px] font-inter text-[32px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
            {data.title}
          </h2>
          <p className="mt-[26px] font-vietnam text-base font-light leading-[1.6] text-dark">
            <RichText text={data.text} strongClassName="font-semibold" />
          </p>
        </div>
        <ul>
          {data.highlights.map((h) => (
            <li key={h.title} className="flex gap-[18px] border-b border-[#d9dbe0] py-[25px] first:pt-[17px]">
              <FaRegCheckCircle className="mt-1 shrink-0 text-[40px] text-primary" aria-hidden />
              <div>
                <h3 className="font-vietnam text-[26px] leading-[1.2] text-primary md:text-[29px]">{h.title}</h3>
                <p className="mt-[12px] font-vietnam text-base font-light text-text">
                  <RichText text={h.text} />
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------- Documentos de un estado (tarjetas que se abren en grande) ----------
type Group = LicensesContent["licenses"]["groups"][number];

export function LicenseGroup({ group, viewLabel, shaded }: { group: Group; viewLabel: string; shaded: boolean }) {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <section className={`px-4 py-[70px] ${shaded ? "bg-light" : "bg-white"}`}>
      <div className="mx-auto max-w-[1100px]">
        <div className="text-center">
          <p className="eyebrow text-[13px]">{group.eyebrow}</p>
          <h2 className="mx-auto mt-[18px] max-w-[900px] font-inter text-[30px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
            {group.title}
          </h2>
        </div>
        <ul data-reveal="stagger" className="mt-10 flex flex-wrap justify-center gap-[24px]">
          {group.items.map((item, i) => (
            <li key={item.image + i} className="w-full sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)]">
              <button
                type="button"
                onClick={() => setIndex(i)}
                className="group flex h-full w-full flex-col overflow-hidden rounded-[10px] bg-white text-left shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgb(0_0_0/0.12)]"
              >
                <span className="relative block aspect-[4/5] overflow-hidden bg-[#eef1f6] p-5">
                  <span className="relative block size-full">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      sizes="(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw"
                      className="object-contain drop-shadow-md transition duration-500 group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="absolute inset-0 flex items-center justify-center bg-primary/0 opacity-0 transition duration-300 group-hover:bg-primary/45 group-hover:opacity-100">
                    <span className="flex items-center gap-2 rounded-[18px] bg-white px-4 py-2 font-inter text-[15px] font-semibold text-primary">
                      <FaExpand aria-hidden /> {viewLabel}
                    </span>
                  </span>
                </span>
                <span className="flex flex-1 items-center gap-3 px-5 py-4">
                  <FaRegCheckCircle className="shrink-0 text-[22px] text-accent" aria-hidden />
                  <span className="font-inter text-[18px] font-semibold leading-[1.3] text-heading">{titleCase(item.title)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {index !== null && (
        <Lightbox
          photos={group.items.map((it) => it.image)}
          index={index}
          title={titleCase(group.items[index].title)}
          onClose={() => setIndex(null)}
          onChange={setIndex}
        />
      )}
    </section>
  );
}

export function LicenseGroups({ data }: { data: LicensesContent["licenses"] }) {
  return (
    <>
      {data.groups.map((group, i) => (
        <LicenseGroup key={group.title} group={group} viewLabel={data.viewLabel} shaded={i % 2 === 0} />
      ))}
      {data.note && (
        <div className="bg-white px-4 pb-[60px]">
          <p className="mx-auto max-w-[760px] rounded-[10px] border border-dashed border-primary/40 bg-primary/[0.04] px-6 py-4 text-center font-vietnam text-base font-light text-dark">
            <RichText text={data.note} strongClassName="font-semibold text-primary" />
          </p>
        </div>
      )}
    </>
  );
}

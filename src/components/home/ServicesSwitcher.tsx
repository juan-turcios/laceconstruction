"use client";

import { useState } from "react";
import { FaBuilding, FaHome, FaRegCheckCircle } from "react-icons/fa";
import type { HomeContent, Service } from "@/lib/content";
import { serviceHref } from "@/lib/links";
import ImageCard from "@/components/ui/ImageCard";
import Button from "@/components/ui/Button";

// exclude: enlaces de servicios que ya se muestran en otra parte de la página (no se repiten aquí)
type Props = { data: HomeContent["services"]; services: Service[]; exclude?: string[] };

export default function ServicesSwitcher({ data, services, exclude = [] }: Props) {
  const [tab, setTab] = useState<"residential" | "commercial">("residential");
  const isCommercial = tab === "commercial";
  // Solo una muestra (data.limit, editable en el panel); el resto está en la página de servicios
  const list = services
    .filter((s) => s.audiences.includes(tab) && !exclude.includes(serviceHref(s.slug)))
    .slice(0, data.limit > 0 ? data.limit : undefined);

  return (
    <section className="bg-white pt-[43px]">
      <div className="text-center">
        <p className="eyebrow text-[13px]">{data.eyebrow}</p>
        <h2 className="mt-[18px] font-inter text-[32px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
          {data.title}
        </h2>

        <div className="mt-[14px] flex items-center justify-center gap-3 font-inter text-[15px] font-semibold">
          <button
            type="button"
            onClick={() => setTab("residential")}
            className={`flex items-center gap-2 py-2.5 ${!isCommercial ? "text-primary" : "text-[#8c8c8c]"}`}
          >
            {data.residentialLabel}
            <FaHome aria-hidden />
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={isCommercial}
            aria-label="Switch between residential and commercial services"
            onClick={() => setTab(isCommercial ? "residential" : "commercial")}
            className={`relative h-[22px] w-[50px] rounded-full transition-colors before:absolute before:-inset-x-1 before:-inset-y-3 before:content-[''] ${isCommercial ? "bg-accent" : "bg-primary"}`}
          >
            <span
              className={`absolute top-[4px] size-[14px] rounded-full bg-white transition-all ${isCommercial ? "left-[32px]" : "left-[4px]"}`}
            />
          </button>
          <button
            type="button"
            onClick={() => setTab("commercial")}
            className={`flex items-center gap-2 py-2.5 ${isCommercial ? "text-accent" : "text-[#8c8c8c]"}`}
          >
            {data.commercialLabel}
            <FaBuilding aria-hidden />
          </button>
        </div>
      </div>

      <div className="mt-[14px] border border-primary/70 bg-white px-4 pb-[70px] pt-[55px]">
        {isCommercial && (
          <div className="mb-10 text-center">
            <FaRegCheckCircle className="mx-auto text-[40px] text-primary" aria-hidden />
            <h3 className="mt-6 font-vietnam text-[29px] text-primary">{data.commercialIntroTitle}</h3>
            <p className="mt-3 font-vietnam text-base font-light text-text">{data.commercialIntroText}</p>
          </div>
        )}
        <div key={tab} data-reveal="stagger" className="mx-auto grid max-w-[1100px] grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-10 sm:gap-y-[56px] lg:grid-cols-3">
          {list.map((s) => (
            <ImageCard
              key={s.slug}
              title={s.title}
              image={s.image}
              href={serviceHref(s.slug)}
              buttonLabel={data.buttonLabel}
              buttonVariant={isCommercial ? "accent" : "primary"}
              imageHeight={225}
              bodyClassName="bg-white"
              titleClassName="text-[15px] sm:text-[19px]"
              sizes="(max-width: 1024px) 50vw, 340px"
            />
          ))}
        </div>
        <div className="mt-12 text-center sm:mt-[56px]">
          <Button href={data.viewAllHref} variant={isCommercial ? "accent" : "primary"}>
            {data.viewAllLabel}
          </Button>
        </div>
      </div>
    </section>
  );
}

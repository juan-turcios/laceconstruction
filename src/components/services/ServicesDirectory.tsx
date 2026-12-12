"use client";

import { useSyncExternalStore } from "react";
import { FaBuilding, FaHome, FaThLarge } from "react-icons/fa";
import type { Service, ServiceAudience, ServicesPageContent } from "@/lib/content";
import { SERVICE_GROUPS } from "@/lib/links";
import ServiceCard from "./ServiceCard";
import { chipClass } from "@/components/ui/Button";

type Filter = "all" | ServiceAudience;
const FILTERS: Filter[] = ["all", "residential", "commercial"];
const ICONS = { all: FaThLarge, residential: FaHome, commercial: FaBuilding };

// El filtro vive en la URL: #residential o #commercial (enlaces del header y del footer)
// Next.js cambia el #hash de sus <Link> sin disparar "hashchange" (ej. el botón "Commercial" del header
// estando ya en /services/) y lo hace un momento después del clic, así que se revisa la URL varias veces.
function subscribe(onChange: () => void) {
  const afterClick = () => [0, 100, 300].forEach((ms) => setTimeout(onChange, ms));
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  document.addEventListener("click", afterClick);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
    document.removeEventListener("click", afterClick);
  };
}
function filterFromHash(): Filter {
  const hash = window.location.hash.slice(1);
  return hash === "residential" || hash === "commercial" ? hash : "all";
}

export default function ServicesDirectory({ data, services }: { data: ServicesPageContent["groups"]; services: Service[] }) {
  const filter = useSyncExternalStore(subscribe, filterFromHash, () => "all" as Filter);

  function choose(next: Filter) {
    // Cambia la URL sin saltar a otra posición de la página y avisa al componente
    history.replaceState(null, "", next === "all" ? window.location.pathname : `#${next}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  const labels = { all: data.allLabel, residential: data.residentialLabel, commercial: data.commercialLabel };
  const visible = services.filter((s) => filter === "all" || s.audiences.includes(filter));

  return (
    <div id="services-list" className="scroll-mt-28">
      <div role="group" aria-label="Filter services" className="flex flex-wrap justify-center gap-3">
        {FILTERS.map((f) => {
          const Icon = ICONS[f];
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => choose(f)}
              className={chipClass(active)}
            >
              <Icon aria-hidden /> {labels[f]}
            </button>
          );
        })}
      </div>

      <div className="mt-12 space-y-[70px]">
        {SERVICE_GROUPS.map((group) => {
          const list = visible.filter((s) => s.category === group);
          if (!list.length) return null;
          return (
            <section key={group} aria-labelledby={`group-${group}`}>
              <div className="mb-8 flex flex-col gap-2 border-l-4 border-primary pl-5">
                <h2 id={`group-${group}`} className="font-inter text-[26px] font-semibold leading-[1.3] text-heading md:text-[30px]">
                  {data[group].title}
                </h2>
                <p className="font-vietnam text-base font-light text-text">{data[group].text}</p>
              </div>
              <ul key={filter} data-reveal="stagger" className="grid gap-3 sm:grid-cols-2 sm:gap-[24px] lg:grid-cols-3">
                {list.map((s) => (
                  <li key={s.slug}>
                    <ServiceCard
                      service={s}
                      labels={{ residential: data.residentialLabel, commercial: data.commercialLabel, button: data.buttonLabel }}
                    />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

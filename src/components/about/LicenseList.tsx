"use client";

import { useState } from "react";
import Image from "next/image";
import { FaSearchPlus } from "react-icons/fa";
import type { LicensesContent } from "@/lib/content";
import Lightbox from "@/components/ui/Lightbox";

type Item = LicensesContent["licenses"]["groups"][number]["items"][number];

// Licencias de la página About: al tocar una se abre en grande dentro de la misma web
// (con flechas para pasar a las demás del grupo), en lugar de abrir otra pestaña.
export default function LicenseList({ items }: { items: Item[] }) {
  const [index, setIndex] = useState<number | null>(null);

  return (
    <>
      <ul data-reveal="stagger" className="flex flex-wrap justify-center gap-5">
        {items.map((item, i) => (
          <li
            key={item.image + i}
            className="flex w-full flex-col items-center border border-border p-[10px] md:w-[calc((100%-40px)/3)] md:nth-4:w-[39%]"
          >
            <h3 className="w-[92.5%] text-left font-inter text-[28px] font-semibold leading-[38px] text-secondary md:text-center">
              {item.title}
            </h3>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`View ${item.title}`}
              className="group relative mt-[10px] block w-[76%] cursor-zoom-in overflow-hidden"
            >
              <Image src={item.image} alt={item.alt} width={600} height={780} sizes="(min-width: 768px) 280px, 76vw" className="h-auto w-full" />
              <span className="absolute inset-0 flex items-center justify-center bg-primary/0 text-[26px] text-white opacity-0 transition duration-300 group-hover:bg-primary/40 group-hover:opacity-100 group-focus-visible:bg-primary/40 group-focus-visible:opacity-100">
                <FaSearchPlus aria-hidden />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {index !== null && (
        <Lightbox
          photos={items.map((it) => it.image)}
          index={index}
          title={items[index].title}
          onClose={() => setIndex(null)}
          onChange={setIndex}
        />
      )}
    </>
  );
}

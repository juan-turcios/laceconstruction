import Image from "next/image";
import type { HomeContent } from "@/lib/content";
import Button from "@/components/ui/Button";

export function CtaDream({ data }: { data: HomeContent["ctaDream"] }) {
  return (
    <section className="relative overflow-hidden bg-primary">
      <Image src={data.background} alt="" fill sizes="100vw" className="object-cover opacity-[0.14]" />
      <div className="relative grid min-h-[204px] items-center gap-6 px-6 py-10 md:grid-cols-[62%_1fr] md:py-0 md:pl-[23px]">
        <h2 className="max-w-[801px] font-inter text-[30px] font-semibold leading-[1.3] text-white md:text-[40px] md:leading-[53px]">
          {data.title}
        </h2>
        <div>
          <Button href={data.button.href} variant="accent">
            {data.button.label}
          </Button>
        </div>
      </div>
    </section>
  );
}

export function CtaReady({ data }: { data: HomeContent["ctaReady"] }) {
  return (
    <section className="bg-primary px-6 py-[50px] text-center">
      <h2 className="font-inter text-[30px] font-semibold leading-[1.3] text-white md:text-[40px] md:leading-[53px]">
        {data.titleLines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h2>
      <div className="mt-[36px] flex flex-wrap items-center justify-center gap-[30px]">
        {data.buttons.map((b) => (
          <Button key={b.label} href={b.href} variant={b.variant as "accent" | "secondary"}>
            {b.label}
          </Button>
        ))}
      </div>
    </section>
  );
}

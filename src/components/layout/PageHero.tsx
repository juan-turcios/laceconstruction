import Image from "next/image";

// Portada de las páginas internas: título azul sobre foto con velo blanco (About, Gallery...)
// Al cargar, la foto se asienta y el título aparece enfocándose.
export default function PageHero({ data }: { data: { background: string; title: string } }) {
  return (
    <section data-hero className="relative overflow-hidden px-4 pb-[4%] pt-[3%]">
      <Image src={data.background} alt="" fill preload sizes="100vw" className="motion-settle object-cover" />
      <div className="absolute inset-0 bg-white/[0.76]" />
      <div className="relative flex flex-col items-center py-4 md:py-0">
        <h1 className="motion-rise text-center font-inter text-[34px] font-bold leading-[1.2] text-primary md:text-[46px]">{data.title}</h1>
      </div>
    </section>
  );
}

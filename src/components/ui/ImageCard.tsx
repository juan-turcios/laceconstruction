import Image from "next/image";
import type { CSSProperties } from "react";
import Button from "./Button";

type Props = {
  title: string;
  image: string | null;
  href: string;
  buttonLabel: string;
  buttonVariant?: "accent" | "primary";
  imageHeight?: number;
  sizes?: string;
  bodyClassName?: string;
  titleClassName?: string;
};

// Tarjeta de imagen + caja blanca con título y botón (widget "Image Box" de ElementsKit)
export default function ImageCard({
  title,
  image,
  href,
  buttonLabel,
  buttonVariant = "accent",
  imageHeight = 161,
  sizes = "(max-width: 768px) 100vw, 260px",
  bodyClassName = "bg-white/90",
  titleClassName = "text-[16px] sm:text-[22px]",
}: Props) {
  return (
    <div className="group flex h-full flex-col text-center">
      {/* En móvil la tarjeta va en 2 columnas: imagen de 130px; desde tablet, la altura indicada */}
      <div className="relative h-[130px] overflow-hidden rounded-[6px] sm:h-[var(--image-h)]" style={{ "--image-h": `${imageHeight}px` } as CSSProperties}>
        {image && <Image src={image} alt={title} fill sizes={sizes} className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.06]" />}
      </div>
      <div
        className={`relative z-10 -mt-5 flex flex-1 flex-col items-center justify-center gap-3 rounded-[10px] sm:gap-4 border-b-2 border-primary px-[5px] pb-[14px] pt-[17px] shadow-card ${bodyClassName}`}
      >
        <h3 className={`font-inter font-semibold leading-tight text-black ${titleClassName}`}>{title}</h3>
        <Button href={href} variant={buttonVariant} size="sm">
          {buttonLabel}
        </Button>
      </div>
    </div>
  );
}

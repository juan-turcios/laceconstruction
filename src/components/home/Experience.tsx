import { FaCheckCircle, FaCog, FaHome, FaRegCheckCircle } from "react-icons/fa";
import type { HomeContent } from "@/lib/content";
import Button from "@/components/ui/Button";
import RichText from "@/components/ui/RichText";

const BADGE_ICONS = [FaCheckCircle, FaCog, FaHome];

export default function Experience({ data }: { data: HomeContent["experience"] }) {
  return (
    <section className="bg-[#fdfdfd] py-[70px]">
      <div className="mx-auto grid max-w-[1100px] gap-12 px-4 md:grid-cols-[486px_1fr] md:gap-[157px] md:px-0">
        <div>
          <p className="eyebrow eyebrow--left !text-[15px] font-vietnam">{data.eyebrow}</p>
          <h2 className="mt-[17px] font-inter text-[32px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
            {data.title}
          </h2>
          <ul data-reveal="stagger" className="mt-[18px] flex flex-wrap gap-x-[33px] gap-y-2">
            {data.badges.map((badge, i) => {
              const Icon = BADGE_ICONS[i % BADGE_ICONS.length];
              return (
                <li key={badge} className="flex items-center gap-[7px] font-inter text-[13px] font-semibold uppercase text-dark">
                  <Icon className="text-[13px] text-primary" aria-hidden />
                  {badge}
                </li>
              );
            })}
          </ul>
          <p className="mt-[30px] max-w-[404px] font-vietnam text-base font-light text-dark">{data.text}</p>
          <Button href={data.button.href} className="mt-[42px]">
            {data.button.label}
          </Button>
        </div>

        <ul data-reveal="stagger">
          {data.features.map((f) => (
            <li key={f.title} className="flex gap-[18px] border-b border-[#d9dbe0] py-[25px] first:pt-[17px]">
              <FaRegCheckCircle className="mt-1 shrink-0 text-[40px] text-primary" aria-hidden />
              <div>
                <h3 className="font-vietnam text-[29px] leading-[1.2] text-primary">{f.title}</h3>
                <p className="mt-[14px] font-vietnam text-base font-light text-text">
                  <RichText text={f.text} />
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import { getSiteContent } from "@/lib/content";
import CountUp from "@/components/motion/CountUp";

// Insignia azul "20+ Years of experience" sobre las fotos (se edita en Textos generales)
export default async function ExperienceBadge() {
  const { experienceBadge: badge } = await getSiteContent();
  return (
    <div className="absolute -bottom-6 left-6 flex items-center gap-3 rounded-[10px] bg-primary px-5 py-4 text-white shadow-card">
      <span className="font-inter text-[34px] font-bold leading-none">
        <CountUp value={badge.number} />
      </span>
      <span className="font-vietnam text-[13px] font-semibold uppercase leading-tight">
        {badge.line1}
        <br />
        {badge.line2}
      </span>
    </div>
  );
}

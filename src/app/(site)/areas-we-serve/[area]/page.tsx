import { Suspense } from "react";
import type { Metadata } from "next";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import { notFound } from "next/navigation";
import PageHero from "@/components/layout/PageHero";
import { AboutTeam } from "@/components/about/AboutSections";
import ServicesSwitcher from "@/components/home/ServicesSwitcher";
import { LicenseGroup } from "@/components/licenses/LicensesSections";
import {
  AreaCities,
  AreaComingSoon,
  AreaHighlights,
  AreaIntro,
  OtherAreas,
  areasWithSlugs,
} from "@/components/areas/AreaSections";
import { getAreasContent, getHomeContent, getLicensesContent, getServices } from "@/lib/content";
import { AREAS, areaHref } from "@/lib/links";

// Se generan las zonas definidas (D.C., Maryland, Virginia); cualquier otra dirección da 404 con notFound()
export function generateStaticParams() {
  return AREAS.map(({ slug }) => ({ area: slug }));
}

async function findArea(slug: string) {
  const page = await getAreasContent();
  const areas = areasWithSlugs(page);
  return { page, areas, area: areas.find((a) => a.slug === slug) };
}

export async function generateMetadata({ params }: PageProps<"/areas-we-serve/[area]">): Promise<Metadata> {
  const { area } = await findArea((await params).area);
  if (!area) return {};
  return pageMetadata(area.seo, areaHref(area.slug), area.image);
}

// Los params se leen dentro de <Suspense> para que la navegación sea instantánea (Cache Components)
export default function AreaPage({ params }: PageProps<"/areas-we-serve/[area]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#fdfdfd]" aria-busy="true" />}>
      {params.then(({ area }) => (
        <AreaContent slug={area} />
      ))}
    </Suspense>
  );
}

async function AreaContent({ slug }: { slug: string }) {
  const { page, areas, area } = await findArea(slug);
  if (!area) notFound();

  const [home, services, licenses] = await Promise.all([getHomeContent(), getServices(), getLicensesContent()]);
  const licenseGroup = licenses.licenses.groups.find((g) => area.licenseGroup && g.eyebrow === area.licenseGroup);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: page.hero.title, path: "/areas-we-serve/" },
          { name: area.name, path: areaHref(area.slug) },
        ])}
      />
      <PageHero data={{ background: area.image, title: area.heroTitle }} />
      <AreaIntro area={area} />
      <AreaHighlights area={area} />
      <AreaCities area={area} />
      <div className="pb-[60px]">
        <ServicesSwitcher data={{ ...home.services, eyebrow: area.servicesEyebrow, title: area.servicesTitle }} services={services} />
      </div>
      {licenseGroup ? (
        <LicenseGroup group={licenseGroup} viewLabel={licenses.licenses.viewLabel} shaded />
      ) : (
        area.comingSoonNote && <AreaComingSoon note={area.comingSoonNote} />
      )}
      <OtherAreas current={area.slug} areas={areas} label={page.regionsHeader.otherAreasLabel} />
      <AboutTeam data={page.cta} />
    </>
  );
}

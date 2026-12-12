import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/layout/PageHero";
import { AboutTeam } from "@/components/about/AboutSections";
import { AreaCards, AreasIntro, areasWithSlugs } from "@/components/areas/AreaSections";
import { getAreasContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getAreasContent();
  return pageMetadata(page.seo, "/areas-we-serve/", page.hero.background);
}

export default async function AreasPage() {
  const page = await getAreasContent();
  return (
    <>
      <PageHero data={page.hero} />
      <AreasIntro data={page.intro} />
      <AreaCards header={page.regionsHeader} areas={areasWithSlugs(page)} />
      <AboutTeam data={page.cta} />
    </>
  );
}

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/layout/PageHero";
import { AboutTeam } from "@/components/about/AboutSections";
import { LicenseGroups, LicensesIntro } from "@/components/licenses/LicensesSections";
import { getLicensesContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getLicensesContent();
  return pageMetadata(page.seo, "/licenses/", page.hero.background);
}

export default async function LicensesPage() {
  const page = await getLicensesContent();
  return (
    <>
      <PageHero data={page.hero} />
      <LicensesIntro data={page.intro} />
      <LicenseGroups data={page.licenses} />
      <AboutTeam data={page.cta} />
    </>
  );
}

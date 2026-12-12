import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/layout/PageHero";
import { AboutIntro, AboutLicenses, AboutTeam, AboutVirginia } from "@/components/about/AboutSections";
import Reviews from "@/components/home/Reviews";
import { getAboutContent, getLicensesContent, getReviews } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAboutContent();
  return pageMetadata(about.seo, "/about-lace-construction/", about.hero.background);
}

export default async function AboutPage() {
  const [about, licenses, reviews] = await Promise.all([getAboutContent(), getLicensesContent(), getReviews()]);

  return (
    <>
      <PageHero data={about.hero} />
      <AboutIntro data={about.intro} />
      <AboutTeam data={about.team} />
      <AboutLicenses data={licenses.licenses} />
      <AboutVirginia data={about.virginia} />
      <Reviews data={about.reviews} reviews={reviews} />
    </>
  );
}

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/layout/PageHero";
import { AboutTeam } from "@/components/about/AboutSections";
import { ServiceProcess, ServicesIntro } from "@/components/services/ServiceSections";
import ServicesDirectory from "@/components/services/ServicesDirectory";
import { getServices, getServicesPageContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getServicesPageContent();
  return pageMetadata(page.seo, "/services/", page.hero.background);
}

export default async function ServicesPage() {
  const [page, services] = await Promise.all([getServicesPageContent(), getServices()]);
  return (
    <>
      <PageHero data={page.hero} />
      <section className="bg-[#fdfdfd] px-4 py-[70px]">
        <ServicesIntro data={page.intro} />
        <div className="mx-auto mt-12 max-w-[1140px]">
          <ServicesDirectory data={page.groups} services={services} />
        </div>
      </section>
      <ServiceProcess data={page.process} className="bg-light" />
      <AboutTeam data={page.cta} />
    </>
  );
}

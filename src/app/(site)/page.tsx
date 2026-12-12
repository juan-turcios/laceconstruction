import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Hero from "@/components/home/Hero";
import Experience from "@/components/home/Experience";
import { CtaDream, CtaReady } from "@/components/home/CtaBanners";
import ServicesSwitcher from "@/components/home/ServicesSwitcher";
import ProjectGallery from "@/components/home/ProjectGallery";
import EstimateForm from "@/components/home/EstimateForm";
import Reviews from "@/components/home/Reviews";
import { getGalleryProjects, getHomeContent, getReviews, getServices, getSiteContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHomeContent();
  return pageMetadata(home.seo, "/", home.hero.background);
}

export default async function HomePage() {
  const [home, services, projects, reviews, site] = await Promise.all([
    getHomeContent(),
    getServices(),
    getGalleryProjects(true),
    getReviews(),
    getSiteContent(),
  ]);

  return (
    <>
      <Hero hero={home.hero} />
      <Experience data={home.experience} />
      <CtaDream data={home.ctaDream} />
      {/* "More services": no repite los servicios que ya salen en las tarjetas de arriba */}
      <ServicesSwitcher data={home.services} services={services} exclude={home.hero.cards.map((c) => c.href)} />
      <CtaReady data={home.ctaReady} />
      <ProjectGallery data={home.gallery} projects={projects} />
      <EstimateForm data={home.estimate} messages={site.formMessages} />
      <Reviews data={home.reviews} reviews={reviews} />
    </>
  );
}

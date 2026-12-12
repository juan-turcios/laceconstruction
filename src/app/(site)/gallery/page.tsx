import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/layout/PageHero";
import ProjectGallery from "@/components/home/ProjectGallery";
import { PhotoCarousel, PhotoGrid } from "@/components/gallery/GallerySections";
import { getGalleryPageContent, getGalleryProjects } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getGalleryPageContent();
  return pageMetadata(page.seo, "/gallery/", page.hero.background);
}

// Secciones con fondos alternos, igual que el Home
const SECTION = "px-4 py-[70px]";
const INNER = "mx-auto max-w-[1200px]";

export default async function GalleryPage() {
  const [page, projects] = await Promise.all([getGalleryPageContent(), getGalleryProjects()]);

  return (
    <>
      <PageHero data={page.hero} />
      <ProjectGallery data={page.projects} projects={projects} layout="page" />
      <section id="wip" className={`scroll-mt-24 bg-light ${SECTION}`}>
        <div className={INNER}>
          <PhotoCarousel data={page.workInProgress} />
        </div>
      </section>
      <section className={`bg-white ${SECTION}`}>
        <div className={INNER}>
          <PhotoGrid data={page.additions} />
        </div>
      </section>
      <section className={`bg-light ${SECTION}`}>
        <div className={INNER}>
          <PhotoCarousel data={page.luxuryBathrooms} portrait />
        </div>
      </section>
    </>
  );
}

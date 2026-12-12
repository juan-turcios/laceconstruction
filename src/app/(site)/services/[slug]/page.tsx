import { Suspense } from "react";
import type { Metadata } from "next";
import { breadcrumbJsonLd, pageMetadata, serviceJsonLd } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import { notFound } from "next/navigation";
import PageHero from "@/components/layout/PageHero";
import { AboutTeam } from "@/components/about/AboutSections";
import { PhotoGrid } from "@/components/gallery/GallerySections";
import { RelatedServices, ServiceIntro, ServiceOfferings, ServiceProcess } from "@/components/services/ServiceSections";
import { SERVICE_DEFAULTS, getService, getServices, getServicesPageContent, getSiteContent } from "@/lib/content";
import { serviceHref } from "@/lib/links";

// Se generan los 17 servicios definidos; cualquier otra dirección da 404 con notFound()
export function generateStaticParams() {
  return SERVICE_DEFAULTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const service = await getService((await params).slug);
  if (!service) return {};
  return pageMetadata(service.content.seo, serviceHref(service.slug), service.content.hero.background);
}

// Los params se leen dentro de <Suspense> para que la navegación sea instantánea (Cache Components)
export default function ServicePage({ params }: PageProps<"/services/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-white" aria-busy="true" />}>
      {params.then(({ slug }) => (
        <ServiceContent slug={slug} />
      ))}
    </Suspense>
  );
}

async function ServiceContent({ slug }: { slug: string }) {
  const [service, services, page, site] = await Promise.all([getService(slug), getServices(), getServicesPageContent(), getSiteContent()]);
  if (!service) notFound();

  const { content } = service;
  const hasPhotos = content.photos.photos.length > 0;
  // Primero los del mismo grupo; si hay pocos, se completa con otros servicios
  const others = services.filter((s) => s.slug !== service.slug);
  const related = [...others.filter((s) => s.category === service.category), ...others.filter((s) => s.category !== service.category)].slice(0, 3);

  const path = serviceHref(service.slug);
  return (
    <>
      <JsonLd
        data={[
          serviceJsonLd({ name: service.title, description: content.seo.description, path, image: content.hero.background, areas: site.business.areaServed }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: page.hero.title, path: "/services/" },
            { name: service.title, path },
          ]),
        ]}
      />
      <PageHero data={content.hero} />
      <ServiceIntro service={service} data={content.intro} detail={page.detail} />
      <ServiceOfferings data={content.offerings} />
      {hasPhotos && (
        <section className="bg-white px-4 py-[70px]">
          <div className="mx-auto max-w-[1140px]">
            <PhotoGrid data={content.photos} />
          </div>
        </section>
      )}
      <ServiceProcess data={page.process} className={hasPhotos ? "bg-light" : "bg-white"} />
      <RelatedServices services={related} detail={page.detail} buttonLabel={page.groups.buttonLabel} className={hasPhotos ? "bg-white" : "bg-light"} />
      <AboutTeam data={page.cta} />
    </>
  );
}

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingMenu from "@/components/layout/FloatingMenu";
import JsonLd from "@/components/seo/JsonLd";
import RevealObserver from "@/components/motion/RevealObserver";
import { Analytics } from "@vercel/analytics/next";
import { getServices, getSiteContent } from "@/lib/content";
import { businessJsonLd, websiteJsonLd } from "@/lib/seo";

// Layout del sitio público (header, footer y botones flotantes)
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [site, services] = await Promise.all([getSiteContent(), getServices()]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Datos del negocio para Google (dirección, teléfono, zonas): se editan en Textos generales > Datos del negocio */}
      <JsonLd data={[businessJsonLd(site), websiteJsonLd(site)]} />
      <Header site={site} services={services} />
      <main className="flex-1">{children}</main>
      <Footer site={site} />
      <FloatingMenu menu={site.floatingMenu} />
      <RevealObserver />
      {/* Visitas del sitio público en Vercel (el panel /admin no se cuenta) */}
      <Analytics />
    </div>
  );
}

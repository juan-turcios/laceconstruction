import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { FaCheck, FaEnvelope, FaPhoneAlt } from "react-icons/fa";
import PageHero from "@/components/layout/PageHero";
import QuoteForm from "@/components/quote/QuoteForm";
import { ServiceProcess } from "@/components/services/ServiceSections";
import { getQuoteContent, getServices, getServicesPageContent, getSiteContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getQuoteContent();
  return pageMetadata(page.seo, "/request-a-free-quote/", page.hero.background);
}

export default async function RequestQuotePage() {
  const [page, services, servicesPage, site] = await Promise.all([getQuoteContent(), getServices(), getServicesPageContent(), getSiteContent()]);
  const { info } = page;
  return (
    <>
      <PageHero data={page.hero} />
      <section className="bg-light px-4 py-[70px]">
        <div className="mx-auto grid max-w-[1140px] items-start gap-8 lg:grid-cols-[1fr_380px]">
          <QuoteForm data={page.form} services={services.map(({ slug, title }) => ({ slug, title }))} messages={site.formMessages} />

          <aside className="space-y-6 lg:sticky lg:top-6">
            <div className="rounded-[10px] bg-primary p-7 text-white shadow-card">
              <p className="font-vietnam text-[13px] font-semibold uppercase tracking-[0.12em] text-white/80">{info.eyebrow}</p>
              <h2 className="mt-2 font-inter text-[26px] font-semibold leading-[1.3]">{info.title}</h2>
              <ul className="mt-5 space-y-3">
                {info.points.map((p) => (
                  <li key={p} className="flex items-start gap-3 font-vietnam text-[15px]">
                    <span className="mt-[2px] flex size-[20px] shrink-0 items-center justify-center rounded-full bg-accent text-[10px]">
                      <FaCheck aria-hidden />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[10px] bg-white p-7 shadow-card">
              <h3 className="font-inter text-[20px] font-semibold text-heading">{info.callTitle}</h3>
              <p className="mt-1 font-vietnam text-[15px] font-light text-text">{info.callText}</p>
              <a
                href={`tel:${info.phoneTel}`}
                className="mt-4 flex items-center gap-3 font-inter text-[20px] font-semibold text-primary hover:underline"
              >
                <span className="flex size-11 items-center justify-center rounded-full bg-primary/10">
                  <FaPhoneAlt aria-hidden />
                </span>
                {info.phoneDisplay}
              </a>
              <p className="mt-5 font-vietnam text-[14px] text-[#6b7280]">{info.emailTitle}</p>
              <a
                href={`mailto:${info.email}`}
                className="mt-1 flex items-center gap-3 font-vietnam text-[15px] text-primary [overflow-wrap:anywhere] hover:underline"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <FaEnvelope aria-hidden />
                </span>
                {info.email}
              </a>
            </div>
          </aside>
        </div>
      </section>
      <ServiceProcess data={servicesPage.process} />
    </>
  );
}

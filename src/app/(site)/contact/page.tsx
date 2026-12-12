import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/layout/PageHero";
import ContactForm from "@/components/contact/ContactForm";
import ContactInfo from "@/components/contact/ContactInfo";
import { getContactContent, getSiteContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getContactContent();
  return pageMetadata(page.seo, "/contact/", page.hero.background);
}

export default async function ContactPage() {
  const [page, site] = await Promise.all([getContactContent(), getSiteContent()]);
  return (
    <>
      <PageHero data={page.hero} />
      <section className="bg-white px-4 py-[70px]">
        <div className="mx-auto grid max-w-[1140px] gap-10 lg:grid-cols-[1fr_390px] lg:gap-[70px]">
          <ContactForm data={page.form} messages={site.formMessages} />
          <div className="lg:pt-[4px]">
            <ContactInfo data={page.info} />
          </div>
        </div>
      </section>
    </>
  );
}

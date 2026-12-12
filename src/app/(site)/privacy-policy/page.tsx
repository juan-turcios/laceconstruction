import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { FaEnvelope, FaShieldAlt } from "react-icons/fa";
import PageHero from "@/components/layout/PageHero";
import { getPrivacyContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPrivacyContent();
  return pageMetadata(page.seo, "/privacy-policy/", page.hero.background);
}

export default async function PrivacyPolicyPage() {
  const page = await getPrivacyContent();
  const { content } = page;
  return (
    <>
      <PageHero data={page.hero} />
      <section className="bg-[#fdfdfd] px-4 py-[70px]">
        <div className="mx-auto max-w-[860px]">
          <div className="mb-8 text-center">
            <p className="eyebrow text-[13px]">{content.eyebrow}</p>
            <h2 className="mt-[18px] font-inter text-[32px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
              {content.title}
            </h2>
          </div>

          <article className="rounded-[10px] bg-white p-6 shadow-card md:p-10">
            <div className="mb-6 flex h-[56px] w-[56px] items-center justify-center rounded-full bg-light text-primary">
              <FaShieldAlt className="text-[24px]" aria-hidden />
            </div>
            <div className="space-y-5 font-vietnam text-[16px] leading-[1.75] text-text md:text-[17px]">
              {content.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="mt-8 rounded-[10px] border-l-4 border-primary bg-light p-5 md:p-6">
              <p className="mb-2 text-[16px] text-text">{content.contactIntro}</p>
              <p className="font-inter text-[18px] font-semibold text-heading">{content.company}</p>
              <a
                href={`mailto:${content.email}`}
                className="mt-2 inline-flex items-center gap-2 text-[16px] text-primary [overflow-wrap:anywhere] hover:underline"
              >
                <FaEnvelope aria-hidden />
                <span>
                  {content.emailLabel}: {content.email}
                </span>
              </a>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}

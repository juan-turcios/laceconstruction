import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { FaArrowRight, FaFileAlt, FaImages, FaSearch, FaTools } from "react-icons/fa";
import PageHero from "@/components/layout/PageHero";
import { getSearchContent, type SearchContent } from "@/lib/content";
import { searchSite, type SearchType } from "@/lib/search";
import { buttonClass, chipClass } from "@/components/ui/Button";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSearchContent();
  return pageMetadata(page.seo, "/search/", page.hero.background, {
    // Las páginas de resultados no se indexan en Google
    robots: { index: false, follow: true },
  });
}

type Labels = SearchContent["labels"];
const ICONS = { service: FaTools, page: FaFileAlt, project: FaImages };

function SearchForm({ labels, query = "" }: { labels: Labels; query?: string }) {
  return (
    <form action="/search/" role="search" className="flex overflow-hidden rounded-full bg-white shadow-card ring-1 ring-border focus-within:ring-2 focus-within:ring-primary">
      <label className="flex flex-1 items-center gap-3 pl-5">
        <FaSearch className="shrink-0 text-primary" aria-hidden />
        <span className="sr-only">{labels.placeholder}</span>
        <input
          key={query}
          name="q"
          type="search"
          defaultValue={query}
          placeholder={labels.placeholder}
          className="h-[56px] w-full bg-transparent font-vietnam text-[16px] text-text placeholder:text-[#9aa0a6] focus:outline-none"
        />
      </label>
      <button type="submit" className={`${buttonClass("primary")} m-1.5`}>
        {labels.button}
      </button>
    </form>
  );
}

function Suggestions({ labels, text }: { labels: Labels; text: string }) {
  return (
    <div className="mt-10 text-center">
      <p className="font-vietnam text-base font-light text-text">{text}</p>
      <ul className="mt-5 flex flex-wrap justify-center gap-3">
        {labels.suggestions.map((s) => (
          <li key={s}>
            <Link
              href={`/search/?q=${encodeURIComponent(s)}`}
              className={chipClass()}
            >
              {s}
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/services/" className="mt-8 inline-flex items-center gap-2 font-inter text-[16px] font-semibold text-primary hover:underline">
        {labels.browseLabel} <FaArrowRight className="text-[12px]" aria-hidden />
      </Link>
    </div>
  );
}

async function Results({ labels, query }: { labels: Labels; query: string }) {
  const q = query.trim().slice(0, 100);
  if (!q) {
    return (
      <>
        <SearchForm labels={labels} />
        <Suggestions labels={labels} text={labels.noQuery} />
      </>
    );
  }

  const results = await searchSite(q);
  const typeLabel: Record<SearchType, string> = { service: labels.serviceType, page: labels.pageType, project: labels.projectType };
  return (
    <>
      <SearchForm labels={labels} query={q} />
      <p className="mt-8 font-vietnam text-[15px] text-[#6b7280]" aria-live="polite">
        {labels.resultsFor} <strong className="font-semibold text-heading">“{q}”</strong> · {results.length} {labels.resultCount}
      </p>
      {results.length === 0 ? (
        <Suggestions labels={labels} text={labels.noResults} />
      ) : (
        <ul className="mt-5 space-y-4">
          {results.map((r) => {
            const Icon = ICONS[r.type];
            return (
              <li key={r.type + r.href + r.title}>
                <Link href={r.href} className="group flex gap-5 rounded-[10px] bg-white p-4 shadow-card transition hover:-translate-y-0.5 md:p-5">
                  <span className="relative flex size-[84px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-light text-[26px] text-primary md:size-[96px]">
                    {r.image ? <Image src={r.image} alt="" fill sizes="96px" className="object-cover" /> : <Icon aria-hidden />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 font-vietnam text-[12px] font-semibold uppercase tracking-wide text-primary">
                      <Icon aria-hidden /> {typeLabel[r.type]}
                    </span>
                    <span className="mt-1.5 block font-inter text-[19px] font-semibold leading-[1.3] text-heading transition-colors group-hover:text-primary">
                      {r.title}
                    </span>
                    <span className="mt-1 block font-vietnam text-[14px] font-light leading-[1.6] text-text">{r.snippet}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const page = await getSearchContent();
  return (
    <>
      <PageHero data={page.hero} />
      <section className="min-h-[50vh] bg-[#fdfdfd] px-4 py-[70px]">
        <div className="mx-auto max-w-[860px]">
          {/* La búsqueda depende de la URL (?q=): se resuelve dentro de Suspense para que la página cargue al instante */}
          <Suspense fallback={<SearchForm labels={page.labels} />}>
            {searchParams.then(({ q }) => (
              <Results labels={page.labels} query={typeof q === "string" ? q : ""} />
            ))}
          </Suspense>
        </div>
      </section>
    </>
  );
}

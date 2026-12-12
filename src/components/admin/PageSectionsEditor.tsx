import { FaChevronDown, FaExternalLinkAlt } from "react-icons/fa";
import { requireAdmin } from "@/lib/admin/auth";
import AdminPage from "@/components/admin/AdminPage";
import ContentEditor from "@/components/admin/ContentEditor";
import { ui } from "@/components/admin/ui";
import { PAGE_DEFAULTS, type PageSlug } from "@/lib/content";
import { HELP, PAGE_HELP, PAGE_SECTIONS, labelFor } from "@/lib/admin/labels";
import { savePageSection } from "@/app/admin/actions";

async function Sections({ slug }: { slug: PageSlug }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("page_sections")
    .select("section_key, content, pages!inner(slug)")
    .eq("pages.slug", slug);
  const saved = Object.fromEntries((data ?? []).map((r) => [r.section_key, r.content as object]));
  const defaults = PAGE_DEFAULTS[slug] as Record<string, object>;
  const help = PAGE_HELP[slug] ?? HELP;

  return (
    <div className="space-y-3">
      {PAGE_SECTIONS[slug].map((key, i) => {
        const value = { ...defaults[key], ...(saved[key] ?? {}) } as Record<string, unknown>;
        return (
          <details key={key} className={`${ui.card} group !p-0`}>
            <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 hover:bg-[#fafbfd]">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-inter text-base font-semibold text-heading">{labelFor(key, slug)}</span>
                <span className="mt-0.5 block text-[13px] text-[#6b7280]">{help[key]}</span>
              </span>
              <span className="hidden shrink-0 text-sm font-medium text-primary sm:inline group-open:hidden">Editar</span>
              <FaChevronDown className="shrink-0 text-[#9aa3b2] transition group-open:rotate-180" aria-hidden />
            </summary>
            <div className="border-t border-[#e3e7ee] px-5 py-5">
              <ContentEditor initial={value} action={savePageSection} hiddenFields={{ page: slug, section: key }} />
            </div>
          </details>
        );
      })}
    </div>
  );
}

// Editor de todas las secciones de una página (Home, About...)
export default function PageSectionsEditor({ slug, title, url }: { slug: PageSlug; title: string; url: string }) {
  return (
    <AdminPage title={title} description="Las secciones están en el mismo orden que en la web. Abre una, cambia los textos y pulsa Guardar cambios.">
      <a href={url} target="_blank" className={`${ui.btnGhost} mb-4`}>
        <FaExternalLinkAlt aria-hidden /> Ver la página
      </a>
      <Sections slug={slug} />
    </AdminPage>
  );
}

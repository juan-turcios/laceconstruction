import Link from "next/link";
import { notFound } from "next/navigation";
import { FaArrowLeft, FaChevronDown, FaExternalLinkAlt } from "react-icons/fa";
import { requireAdmin } from "@/lib/admin/auth";
import AdminPage from "@/components/admin/AdminPage";
import ContentEditor from "@/components/admin/ContentEditor";
import { ui } from "@/components/admin/ui";
import { SERVICE_DEFAULTS, SERVICE_SECTIONS, type ServiceSectionKey } from "@/lib/content";
import { labelFor } from "@/lib/admin/labels";
import { serviceHref } from "@/lib/links";
import { saveServiceSection } from "@/app/admin/actions";

const HELP: Record<ServiceSectionKey, string> = {
  seo: "Lo que muestra Google en los resultados de búsqueda y la pestaña del navegador.",
  hero: "Franja superior con la foto de fondo y el título grande.",
  intro: "Texto principal junto a la foto, con los puntos destacados.",
  offerings: "Bloques con foto: qué incluye el servicio para casas (Residential) y negocios (Commercial).",
  photos: "Fotos de proyectos reales. Si la lista queda vacía, la sección no se muestra.",
};

async function ServiceSections({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const defaults = SERVICE_DEFAULTS.find((d) => d.slug === slug);
  if (!defaults) notFound();

  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("services").select("title, content").eq("slug", slug).maybeSingle();
  const saved = (data?.content ?? {}) as Partial<Record<ServiceSectionKey, object>>;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="mr-auto font-inter text-xl font-semibold text-primary">{data?.title ?? defaults.title}</h2>
        <Link href="/admin/services/" className={ui.btnGhost}>
          <FaArrowLeft aria-hidden /> Todos los servicios
        </Link>
        <a href={serviceHref(slug)} target="_blank" className={ui.btnGhost}>
          <FaExternalLinkAlt aria-hidden /> Ver la página
        </a>
      </div>
      <div className="space-y-3">
        {SERVICE_SECTIONS.map((key, i) => {
          const value = { ...defaults.content[key], ...(saved[key] ?? {}) } as Record<string, unknown>;
          return (
            <details key={key} className={`${ui.card} group !p-0`}>
              <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 hover:bg-[#fafbfd]">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-inter text-base font-semibold text-heading">{labelFor(key, "service")}</span>
                  <span className="mt-0.5 block text-[13px] text-[#6b7280]">{HELP[key]}</span>
                </span>
                <span className="hidden shrink-0 text-sm font-medium text-primary sm:inline group-open:hidden">Editar</span>
                <FaChevronDown className="shrink-0 text-[#9aa3b2] transition group-open:rotate-180" aria-hidden />
              </summary>
              <div className="border-t border-[#e3e7ee] px-5 py-5">
                <ContentEditor initial={value} action={saveServiceSection} hiddenFields={{ service: slug, section: key }} />
              </div>
            </details>
          );
        })}
      </div>
    </>
  );
}

// Editor de la página de un servicio (/services/<slug>/), sección por sección
export default function ServiceEditorPage({ params }: PageProps<"/admin/services/[slug]">) {
  return (
    <AdminPage title="Página de servicio" description="Las secciones están en el mismo orden que en la web. Abre una, cambia los textos y pulsa Guardar cambios.">
      <ServiceSections params={params} />
    </AdminPage>
  );
}

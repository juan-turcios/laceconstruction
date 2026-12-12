import Link from "next/link";
import { FaEdit, FaExternalLinkAlt } from "react-icons/fa";
import { ui } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import AdminPage, { EmptyNotice } from "@/components/admin/AdminPage";
import AdminForm from "@/components/admin/AdminForm";
import ImagePicker from "@/components/admin/ImagePicker";
import { SERVICE_DEFAULTS } from "@/lib/content";
import { serviceHref } from "@/lib/links";
import { saveService } from "../../actions";

const GROUPS = [
  { key: "remodeling", title: "Remodeling & Additions" },
  { key: "systems", title: "Structure & Systems" },
  { key: "interior", title: "Interior Finishes" },
  { key: "exterior", title: "Exterior & Outdoor" },
];
const MIGRATION = "20261208000000_servicios_reestructurados.sql";

async function ServicesList() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("services")
    .select("id, category, title, slug, image, summary, sort_order, published")
    .order("sort_order");
  // Si la migración nueva no se aplicó, la columna "summary" no existe o quedan los 39 servicios antiguos
  const rows = (data ?? []).filter((s) => SERVICE_DEFAULTS.some((d) => d.slug === s.slug));
  if (error || !rows.length) return <EmptyNotice table="services" migration={MIGRATION} />;

  return (
    <div className="space-y-8">
      {GROUPS.map((g) => (
        <section key={g.key}>
          <h2 className="mb-3 font-inter text-lg font-semibold text-primary">{g.title}</h2>
          <div className="space-y-2">
            {rows
              .filter((s) => s.category === g.key)
              .map((s) => (
                <AdminForm key={s.id} action={saveService} className={`${ui.card} flex flex-wrap items-end gap-4 !py-3`}>
                  <input type="hidden" name="id" value={s.id} />
                  <ImagePicker name="image" defaultValue={s.image ?? ""} compact />
                  <label className="min-w-[200px] flex-1">
                    <span className={ui.label}>Nombre</span>
                    <input name="title" defaultValue={s.title} required className={ui.input} />
                  </label>
                  <label className="min-w-[260px] flex-[2]">
                    <span className={ui.label}>Resumen (tarjeta)</span>
                    <input name="summary" defaultValue={s.summary ?? ""} className={ui.input} />
                  </label>
                  <label>
                    <span className={ui.label}>Orden</span>
                    <input name="sort_order" type="number" defaultValue={s.sort_order} className={`${ui.input} !w-20`} />
                  </label>
                  <label className="flex items-center gap-2 pb-2 text-sm">
                    <input name="published" type="checkbox" defaultChecked={s.published} /> Visible
                  </label>
                  <div className="flex w-full items-center gap-4 text-sm">
                    <Link href={`/admin/services/${s.slug}/`} className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
                      <FaEdit aria-hidden /> Editar página
                    </Link>
                    <a href={serviceHref(s.slug)} target="_blank" className="inline-flex items-center gap-1.5 text-[#6b7280] hover:underline">
                      <FaExternalLinkAlt aria-hidden /> {serviceHref(s.slug)}
                    </a>
                  </div>
                </AdminForm>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function ServicesAdminPage() {
  return (
    <AdminPage
      title="Servicios"
      description="Cambia el nombre, el resumen de la tarjeta, el orden (número menor = primero) o desmarca 'Visible' para ocultarlo. Pulsa 'Editar página' para cambiar los textos y fotos de cada servicio."
    >
      <ServicesList />
    </AdminPage>
  );
}

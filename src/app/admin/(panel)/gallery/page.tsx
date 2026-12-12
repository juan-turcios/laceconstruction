import Image from "next/image";
import Link from "next/link";
import { FaEdit, FaEyeSlash, FaHome, FaImages, FaPlus } from "react-icons/fa";
import { ui } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import AdminPage from "@/components/admin/AdminPage";
import { createGalleryProject } from "../../gallery-actions";

async function GalleryList() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("gallery_projects")
    .select("id, title, cover_image, images, categories, sort_order, published, show_on_home")
    .order("sort_order");
  if (error) return <p className={`${ui.card} text-sm text-red-600`}>No se pudieron cargar los proyectos: {error.message}</p>;

  return (
    <>
      <form action={createGalleryProject} className="mb-5">
        <button type="submit" className={ui.btn}>
          <FaPlus aria-hidden /> Nuevo proyecto
        </button>
      </form>
      {!data?.length ? (
        <p className={`${ui.card} text-sm`}>Todavía no hay proyectos. Pulsa “Nuevo proyecto” para crear el primero.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/gallery/${p.id}/`} className={`${ui.card} group block !p-0 overflow-hidden transition hover:shadow-md`}>
                <div className="relative h-44 bg-[#eef1f6]">
                  {p.cover_image ? (
                    <Image src={p.cover_image} alt="" fill sizes="360px" className="object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-sm text-[#6b7280]">Sin portada</span>
                  )}
                  <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white">
                    <FaImages aria-hidden /> {(p.images ?? []).length} fotos
                  </span>
                </div>
                <div className="p-4">
                  <p className="font-inter text-base font-semibold text-heading group-hover:text-primary">{p.title}</p>
                  <p className="mt-1 text-xs capitalize text-[#6b7280]">{(p.categories ?? []).join(" · ") || "Sin categoría"}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    {!p.published && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800">
                        <FaEyeSlash aria-hidden /> Oculto
                      </span>
                    )}
                    {p.show_on_home && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
                        <FaHome aria-hidden /> En el Home
                      </span>
                    )}
                    <span className="ml-auto inline-flex items-center gap-1 font-medium text-primary">
                      <FaEdit aria-hidden /> Editar
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function GalleryAdminPage() {
  return (
    <AdminPage
      title="Proyectos de galería"
      description="Crea, edita u oculta proyectos. En cada uno puedes cambiar el título, los filtros, la portada y subir, quitar u ordenar sus fotos."
    >
      <GalleryList />
    </AdminPage>
  );
}

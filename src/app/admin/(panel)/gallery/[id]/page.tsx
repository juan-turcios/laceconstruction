import Link from "next/link";
import { notFound } from "next/navigation";
import { FaArrowLeft, FaExternalLinkAlt } from "react-icons/fa";
import { requireAdmin } from "@/lib/admin/auth";
import AdminPage from "@/components/admin/AdminPage";
import GalleryProjectEditor from "@/components/admin/GalleryProjectEditor";
import { ui } from "@/components/admin/ui";

async function ProjectEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[\w-]{1,64}$/.test(id)) notFound();
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("gallery_projects")
    .select("id, title, cover_image, images, categories, sort_order, published, show_on_home")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="mr-auto font-inter text-xl font-semibold text-primary">{data.title}</h2>
        <Link href="/admin/gallery/" className={ui.btnGhost}>
          <FaArrowLeft aria-hidden /> Todos los proyectos
        </Link>
        <a href="/gallery/" target="_blank" className={ui.btnGhost}>
          <FaExternalLinkAlt aria-hidden /> Ver la galería
        </a>
      </div>
      <GalleryProjectEditor
        key={data.id}
        project={{
          id: String(data.id),
          title: data.title ?? "",
          cover_image: data.cover_image ?? "",
          images: data.images ?? [],
          categories: data.categories ?? [],
          sort_order: data.sort_order ?? 0,
          published: !!data.published,
          show_on_home: !!data.show_on_home,
        }}
      />
    </>
  );
}

// Editor completo de un proyecto de la galería
export default function GalleryProjectPage({ params }: PageProps<"/admin/gallery/[id]">) {
  return (
    <AdminPage title="Proyecto de galería" description="Cambia los datos del proyecto, sube u ordena sus fotos y pulsa Guardar cambios.">
      <ProjectEditor params={params} />
    </AdminPage>
  );
}

import { ui } from "@/components/admin/ui";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import AdminPage from "@/components/admin/AdminPage";

async function Summary() {
  const { supabase } = await requireAdmin();
  const [messages, pending] = await Promise.all([
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("read", false),
    supabase.from("reviews").select("id", { count: "exact", head: true }).eq("approved", false),
  ]);

  const cards = [
    { href: "/admin/general/", title: "Textos generales", text: "Barra superior, encabezado, menú, botones flotantes y pie de página." },
    { href: "/admin/home/", title: "Página Home", text: "Todos los textos de cada sección del inicio." },
    { href: "/admin/about/", title: "Página About", text: "Textos de la empresa, licencias, sección Virginia y reseñas." },
    { href: "/admin/gallery-page/", title: "Página Gallery", text: "Título, filtros y las fotos de 'Work in progress', 'Additions' y 'Luxury bathrooms'." },
    { href: "/admin/licenses/", title: "Página Licenses", text: "Licencias y seguros de Maryland y Washington D.C. (también aparecen en About)." },
    { href: "/admin/areas/", title: "Areas we serve", text: "Página principal de zonas y las páginas de Washington D.C., Maryland y Virginia." },
    { href: "/admin/contact/", title: "Página Contact", text: "Textos del formulario de contacto, dirección, correos y teléfonos." },
    { href: "/admin/quote/", title: "Request a Free Quote", text: "Textos del formulario de estimado y de las tarjetas de contacto." },
    { href: "/admin/review-page/", title: "Review Services", text: "Textos del formulario donde los clientes dejan su reseña." },
    { href: "/admin/search/", title: "Buscador", text: "Textos de la página de resultados y búsquedas sugeridas." },
    { href: "/admin/privacy/", title: "Privacy Policy", text: "Texto de la política de privacidad y correo de contacto." },
    { href: "/admin/services-page/", title: "Página Services", text: "Introducción, grupos, pasos de trabajo y franja final de la página de servicios." },
    { href: "/admin/services/", title: "Servicios", text: "Los 17 servicios: nombre, resumen, orden, visibilidad y los textos y fotos de cada página." },
    { href: "/admin/gallery/", title: "Proyectos de galería", text: "Crear y borrar proyectos; título, filtros, portada, y subir, quitar u ordenar fotos." },
    {
      href: "/admin/reviews/",
      title: "Reseñas",
      text: "Agregar, editar, aprobar u ocultar reseñas.",
      badge: pending.count ? `${pending.count} pendiente(s)` : undefined,
    },
    {
      href: "/admin/messages/",
      title: "Mensajes",
      text: "Solicitudes de estimado recibidas desde la web.",
      badge: messages.count ? `${messages.count} sin leer` : undefined,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => (
        <Link key={c.href} href={c.href} className={`${ui.card} transition hover:border-primary hover:shadow-card`}>
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-inter font-semibold text-primary">{c.title}</h2>
            {c.badge && <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-white">{c.badge}</span>}
          </div>
          <p className="mt-2 text-sm text-[#5b6577]">{c.text}</p>
        </Link>
      ))}
    </div>
  );
}

export default function AdminHome() {
  return (
    <AdminPage title="Panel de administración" description="Elige qué quieres editar. Los cambios se ven en la web al guardar.">
      <Summary />
    </AdminPage>
  );
}

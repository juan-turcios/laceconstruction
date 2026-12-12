import { ui } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import AdminPage from "@/components/admin/AdminPage";
import { deleteMessage, toggleMessageRead } from "../../actions";

async function MessagesList() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) return <p className={`${ui.card} text-sm text-red-600`}>No se pudieron cargar los mensajes: {error.message}</p>;
  if (!data?.length) return <p className={`${ui.card} text-sm`}>Todavía no hay mensajes.</p>;

  return (
    <div className="space-y-3">
      {data.map((m) => (
        <article key={m.id} className={`${ui.card} ${m.read ? "opacity-75" : "border-l-4 border-l-accent"}`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-inter font-semibold text-heading">
                {m.name} {!m.read && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[11px] text-white">Nuevo</span>}
              </h2>
              <p className="text-xs text-[#8b93a3]">
                {new Date(m.created_at).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" })}
                {m.form === "estimate" ? " · Solicitud de estimado" : " · Contacto"}
                {m.source_page ? ` · desde ${m.source_page}` : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <form action={toggleMessageRead}>
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="read" value={String(!m.read)} />
                <button type="submit" className={ui.btnGhost}>
                  {m.read ? "Marcar como no leído" : "Marcar como leído"}
                </button>
              </form>
              <form action={deleteMessage}>
                <input type="hidden" name="id" value={m.id} />
                <button type="submit" className={ui.btnDanger}>
                  Eliminar
                </button>
              </form>
            </div>
          </div>
          <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
            <div>
              <dt className="inline font-semibold">Correo: </dt>
              <dd className="inline">
                <a href={`mailto:${m.email}`} className="text-primary hover:underline">{m.email}</a>
              </dd>
            </div>
            {m.phone && (
              <div>
                <dt className="inline font-semibold">Teléfono: </dt>
                <dd className="inline">
                  <a href={`tel:${m.phone}`} className="text-primary hover:underline">{m.phone}</a>
                </dd>
              </div>
            )}
            {m.subject && (
              <div className="sm:col-span-2">
                <dt className="inline font-semibold">Asunto: </dt>
                <dd className="inline">{m.subject}</dd>
              </div>
            )}
            {m.zip_code && (
              <div>
                <dt className="inline font-semibold">Código postal: </dt>
                <dd className="inline">{m.zip_code}</dd>
              </div>
            )}
            {m.heard_about && (
              <div>
                <dt className="inline font-semibold">Nos conoció por: </dt>
                <dd className="inline">{m.heard_about}</dd>
              </div>
            )}
          </dl>
          <p className="mt-3 whitespace-pre-line rounded bg-light p-3 text-sm">{m.message}</p>
        </article>
      ))}
    </div>
  );
}

export default function MessagesPage() {
  return (
    <AdminPage title="Mensajes" description="Solicitudes recibidas desde el formulario de la web.">
      <MessagesList />
    </AdminPage>
  );
}

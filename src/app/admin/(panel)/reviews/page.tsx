import Image from "next/image";
import { ui } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import AdminPage, { EmptyNotice } from "@/components/admin/AdminPage";
import AdminForm from "@/components/admin/AdminForm";
import { deleteReview, saveReview } from "../../actions";

type Review = {
  id?: string;
  source: string;
  author_name: string;
  review_date: string;
  rating: number;
  body: string;
  approved: boolean;
  sort_order: number;
};

function ReviewFields({ r }: { r: Review }) {
  return (
    <>
      {r.id && <input type="hidden" name="id" value={r.id} />}
      <div className="grid gap-3 sm:grid-cols-[1fr_150px_150px_90px]">
        <label>
          <span className={ui.label}>Nombre del cliente</span>
          <input name="author_name" defaultValue={r.author_name} required className={ui.input} />
        </label>
        <label>
          <span className={ui.label}>Fecha</span>
          <input name="review_date" type="date" defaultValue={r.review_date} className={ui.input} />
        </label>
        <label>
          <span className={ui.label}>Dónde se muestra</span>
          <select name="source" defaultValue={r.source} className={ui.input}>
            <option value="lace">Carrusel principal</option>
            <option value="thumbtack">Carrusel Thumbtack</option>
          </select>
        </label>
        <label>
          <span className={ui.label}>Estrellas</span>
          <input name="rating" type="number" min={1} max={5} defaultValue={r.rating} className={ui.input} />
        </label>
      </div>
      <label className="mt-3 block">
        <span className={ui.label}>Reseña</span>
        <textarea name="body" defaultValue={r.body} required rows={3} className={ui.input} />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-1.5">
          <input name="approved" type="checkbox" defaultChecked={r.approved} /> Aprobada (visible en la web)
        </label>
        <label className="flex items-center gap-2">
          Orden <input name="sort_order" type="number" defaultValue={r.sort_order} className={`${ui.input} !w-24`} />
        </label>
      </div>
    </>
  );
}

const PHOTO_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/review-photos/`;
const BASE_COLUMNS = "id, source, author_name, review_date, rating, body, approved, sort_order, photos";
const EXTRA_COLUMNS = "highlights, reviewer_email, reviewer_last_name";
type ReviewRow = Review & {
  id: string;
  photos: string[];
  highlights?: string[];
  reviewer_email?: string | null;
  reviewer_last_name?: string | null;
};

// Datos que envió el cliente desde /review-services/ (privados: no se muestran en la web)
function SubmittedBy({ r }: { r: ReviewRow }) {
  const hasInfo = r.reviewer_email || r.highlights?.length || r.photos.length;
  if (!hasInfo) return null;
  return (
    <div className="mb-4 space-y-2 rounded-md bg-light p-3 text-sm">
      {r.reviewer_email && (
        <p>
          <span className="font-semibold">Cliente:</span> {r.author_name.replace(/\s\S\.$/, "")} {r.reviewer_last_name ?? ""} ·{" "}
          <a href={`mailto:${r.reviewer_email}`} className="text-primary hover:underline">
            {r.reviewer_email}
          </a>
        </p>
      )}
      {!!r.highlights?.length && (
        <p>
          <span className="font-semibold">Le gustó:</span> {r.highlights.join(", ")}
        </p>
      )}
      {r.photos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {r.photos.map((src) => (
            <a key={src} href={src} target="_blank" rel="noopener noreferrer" className="relative flex size-16 items-center justify-center overflow-hidden rounded bg-white text-xs text-primary">
              {/* Solo se muestran las fotos de nuestro bucket; cualquier otra URL queda como enlace */}
              {src.startsWith(PHOTO_PREFIX) || src.startsWith("/") ? <Image src={src} alt="" fill sizes="64px" className="object-cover" /> : "Ver foto"}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

async function ReviewsList() {
  const { supabase } = await requireAdmin();
  const query = (columns: string) =>
    supabase.from("reviews").select(columns).order("approved").order("sort_order").order("review_date", { ascending: false });
  let { data, error } = await query(`${BASE_COLUMNS}, ${EXTRA_COLUMNS}`).returns<ReviewRow[]>();
  // Si aún no se aplicó la migración del formulario de reseñas, se muestran solo las columnas básicas
  if (error) ({ data, error } = await query(BASE_COLUMNS).returns<ReviewRow[]>());
  if (error) return <EmptyNotice table="reviews" />;

  return (
    <div className="space-y-4">
      <details className={ui.card}>
        <summary className="cursor-pointer font-inter font-semibold text-primary">+ Agregar reseña</summary>
        <AdminForm action={saveReview} submitLabel="Agregar reseña" className="mt-4">
          <ReviewFields
            r={{ source: "lace", author_name: "", review_date: new Date().toISOString().slice(0, 10), rating: 5, body: "", approved: true, sort_order: 0 }}
          />
        </AdminForm>
      </details>

      {(data ?? []).map((r) => (
        <div key={r.id} className={`${ui.card} ${r.approved ? "" : "border-amber-400 bg-amber-50/40"}`}>
          {!r.approved && <p className="mb-3 text-xs font-semibold text-amber-700">Pendiente de aprobación — no se ve en la web</p>}
          <SubmittedBy r={r} />
          <AdminForm action={saveReview}>
            <ReviewFields r={r} />
          </AdminForm>
          <form action={deleteReview} className="mt-2 text-right">
            <input type="hidden" name="id" value={r.id} />
            <button type="submit" className="text-xs text-red-600 hover:underline">
              Eliminar reseña
            </button>
          </form>
        </div>
      ))}
    </div>
  );
}

export default function ReviewsAdminPage() {
  return (
    <AdminPage title="Reseñas" description="Las reseñas pendientes aparecen primero. Marca 'Aprobada' para mostrarlas en la web.">
      <ReviewsList />
    </AdminPage>
  );
}

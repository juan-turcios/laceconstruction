"use server";

import { createPublicClient } from "@/lib/supabase/public";
import { clean, type FormState } from "@/lib/forms";
import { getSiteContent } from "@/lib/content";
import { REVIEW_BODY_RULE, REVIEW_INFO_SCHEMA, validateAll, validateField } from "@/lib/validation";
import { REVIEW_PHOTOS_BUCKET, REVIEW_PHOTOS_FOLDER } from "@/lib/review-photos";

// Guarda una reseña enviada desde /review-services/. Queda pendiente hasta que se apruebe en el panel.
export async function submitReview(_prev: FormState, formData: FormData): Promise<FormState> {
  // Campo trampa para bots: los humanos no lo ven ni lo llenan
  if (clean(formData.get("website"), 200)) return { status: "success" };

  const rating = Number(formData.get("rating"));
  const body = clean(formData.get("body"), 5000);
  const firstName = clean(formData.get("firstName"), 60);
  const lastName = clean(formData.get("lastName"), 100);
  const email = clean(formData.get("email"), 320);
  // Mismas reglas que en el navegador (por si alguien envía el formulario saltándose esa revisión)
  const messages = (await getSiteContent()).formMessages;
  const fields = validateAll(REVIEW_INFO_SCHEMA, (n) => String(formData.get(n) ?? ""), messages);
  const bodyError = validateField(REVIEW_BODY_RULE, body, messages);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || bodyError || Object.keys(fields).length) {
    return { status: "error", message: bodyError || messages.reviewRequired, fields };
  }

  const highlights = formData
    .getAll("highlights")
    .map((h) => clean(h, 40))
    .filter(Boolean)
    .slice(0, 3);

  // Solo se aceptan fotos subidas a nuestro bucket (carpeta "pending/")
  const photoPrefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${REVIEW_PHOTOS_BUCKET}/${REVIEW_PHOTOS_FOLDER}/`;
  const photos = formData
    .getAll("photos")
    .map((p) => clean(p, 500))
    .filter((p) => p.startsWith(photoPrefix) && /^[\w./-]+$/.test(p.slice(photoPrefix.length)))
    .slice(0, 8);

  const supabase = createPublicClient();
  if (!supabase) return { status: "error" };

  // En la web se muestra "Nombre I." (el apellido completo y el correo quedan privados)
  const review = {
    source: "lace",
    author_name: lastName ? `${firstName} ${lastName.charAt(0).toUpperCase()}.` : firstName,
    rating,
    body,
    photos,
    approved: false,
    sort_order: 0,
  };
  let { error } = await supabase
    .from("reviews")
    .insert({ ...review, highlights, reviewer_email: email, reviewer_last_name: lastName || null });
  // Si aún no se aplicó la migración de reseñas (columnas nuevas), se guarda lo básico
  if (error && /highlights|reviewer_/.test(error.message)) {
    console.warn("submitReview: falta la migración 20261209000000_resenas_formulario.sql");
    ({ error } = await supabase.from("reviews").insert(review));
  }
  if (error) {
    console.error("submitReview", error.message);
    return { status: "error" };
  }
  return { status: "success" };
}

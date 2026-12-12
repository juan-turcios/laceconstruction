"use server";

import { createPublicClient } from "@/lib/supabase/public";
import { clean, type FormState } from "@/lib/forms";
import { getSiteContent } from "@/lib/content";
import { ESTIMATE_SCHEMA, validateAll } from "@/lib/validation";

export type { FormState };


// Guarda la solicitud de estimado en la tabla contact_messages de Supabase
export async function submitEstimate(_prev: FormState, formData: FormData): Promise<FormState> {
  // Campo trampa para bots: los humanos no lo ven ni lo llenan
  if (clean(formData.get("website"), 200)) return { status: "success" };

  const firstName = clean(formData.get("firstName"), 100);
  const lastName = clean(formData.get("lastName"), 100);
  const phone = clean(formData.get("phone"), 50);
  const email = clean(formData.get("email"), 320);
  const heardAbout = clean(formData.get("heardAbout"), 200);

  // Mismas reglas que en el navegador (por si alguien envía el formulario saltándose esa revisión)
  const messages = (await getSiteContent()).formMessages;
  const fields = validateAll(ESTIMATE_SCHEMA, (n) => String(formData.get(n) ?? ""), messages);
  if (Object.keys(fields).length) return { status: "error", message: messages.required, fields };

  const supabase = createPublicClient();
  if (!supabase) return { status: "error" };

  const { error } = await supabase.from("contact_messages").insert({
    form: "estimate",
    name: `${firstName} ${lastName}`,
    first_name: firstName,
    last_name: lastName,
    phone,
    email,
    zip_code: clean(formData.get("zip"), 20) || null,
    // Servicio elegido en /request-a-free-quote/ (se ve como "Asunto" en el panel)
    subject: clean(formData.get("service"), 300) || null,
    message: clean(formData.get("message"), 5000) || "(no message)",
    heard_about: heardAbout,
    source_page: clean(formData.get("sourcePage"), 300) || null,
  });

  if (error) {
    console.error("submitEstimate", error.message);
    return { status: "error" };
  }
  return { status: "success" };
}


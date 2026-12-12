"use server";

import { createPublicClient } from "@/lib/supabase/public";
import { clean, type FormState } from "@/lib/forms";
import { getSiteContent } from "@/lib/content";
import { CONTACT_SCHEMA, validateAll } from "@/lib/validation";

// Guarda el mensaje del formulario de la página Contact
export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  if (clean(formData.get("website"), 200)) return { status: "success" };

  const firstName = clean(formData.get("firstName"), 100);
  const lastName = clean(formData.get("lastName"), 100);
  const email = clean(formData.get("email"), 320);
  const message = clean(formData.get("message"), 5000);

  // Mismas reglas que en el navegador (por si alguien envía el formulario saltándose esa revisión)
  const messages = (await getSiteContent()).formMessages;
  const fields = validateAll(CONTACT_SCHEMA, (n) => String(formData.get(n) ?? ""), messages);
  if (Object.keys(fields).length) return { status: "error", message: messages.required, fields };

  const supabase = createPublicClient();
  if (!supabase) return { status: "error" };

  const { error } = await supabase.from("contact_messages").insert({
    form: "contact",
    name: `${firstName} ${lastName}`,
    first_name: firstName,
    last_name: lastName,
    email,
    phone: clean(formData.get("phone"), 50) || null,
    subject: clean(formData.get("subject"), 300) || null,
    message,
    source_page: clean(formData.get("sourcePage"), 300) || null,
  });

  if (error) {
    console.error("submitContact", error.message);
    return { status: "error" };
  }
  return { status: "success" };
}

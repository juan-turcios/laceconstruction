// Utilidades compartidas por los formularios públicos (estimado y contacto)
// fields: error de cada campo (nombre del campo → aviso), cuando el servidor rechaza datos
export type FormState = { status: "idle" | "success" | "error"; message?: string; fields?: Record<string, string> };

// Texto limpio y con largo máximo a partir de un campo del formulario
export const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

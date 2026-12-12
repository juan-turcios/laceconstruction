// Reglas de validación de los formularios públicos.
// Las usan el navegador (avisos al escribir) y el servidor (que no confía en el navegador),
// así ambos lados aceptan y rechazan exactamente lo mismo.
import type { SiteContent } from "@/lib/content";

export type FormMessages = SiteContent["formMessages"];

// Tipos de campo
//  name    → nombre o apellido: solo letras, espacios, apóstrofo, guion y punto
//  email   → correo con formato válido
//  phone   → teléfono: de 10 a 15 dígitos (se permiten espacios, +, (), guiones y puntos)
//  zip     → código postal de EE. UU.: 12345 o 12345-6789
//  text    → texto corto (asunto, "cómo nos conoció"): debe tener letras
//  message → mensaje largo: mínimo 10 caracteres
export type FieldKind = "name" | "email" | "phone" | "zip" | "text" | "message";
export type FieldRule = { kind: FieldKind; required?: boolean };
export type FieldErrors = Record<string, string>;

export const LIMITS: Record<FieldKind, { min: number; max: number }> = {
  name: { min: 2, max: 50 },
  email: { min: 6, max: 254 },
  phone: { min: 10, max: 15 }, // dígitos
  zip: { min: 5, max: 10 },
  text: { min: 2, max: 200 },
  message: { min: 10, max: 5000 },
};

const NAME_RE = /^\p{L}[\p{L}\p{M}' .-]*$/u;
const EMAIL_RE = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const ZIP_RE = /^\d{5}(-\d{4})?$/;
const HAS_LETTER = /\p{L}/u;

// Quita mientras se escribe los caracteres que nunca son válidos en ese campo
// (por ejemplo, números en el nombre o letras en el teléfono)
export function sanitize(kind: FieldKind, value: string): string {
  switch (kind) {
    case "name":
      return value.replace(/[^\p{L}\p{M}' .-]/gu, "").replace(/\s{2,}/g, " ").slice(0, LIMITS.name.max);
    case "phone":
      return value.replace(/[^\d+()\-. ]/g, "").slice(0, 25);
    case "zip":
      return value.replace(/[^\d-]/g, "").slice(0, LIMITS.zip.max);
    case "email":
      return value.replace(/\s/g, "").slice(0, LIMITS.email.max);
    default:
      return value.slice(0, LIMITS[kind].max);
  }
}

// Devuelve el aviso de error del campo, o "" si el valor es correcto
export function validateField(rule: FieldRule, raw: string, m: FormMessages): string {
  const value = raw.trim();
  if (!value) return rule.required ? m.fieldRequired : "";
  const { min, max } = LIMITS[rule.kind];
  switch (rule.kind) {
    case "name":
      return NAME_RE.test(value) && value.length >= min && value.length <= max ? "" : m.nameInvalid;
    case "email":
      return EMAIL_RE.test(value) && value.length <= max && !value.includes("..") ? "" : m.emailInvalid;
    case "phone": {
      const digits = value.replace(/\D/g, "");
      return /^[\d+()\-. ]+$/.test(value) && digits.length >= min && digits.length <= max ? "" : m.phoneInvalid;
    }
    case "zip":
      return ZIP_RE.test(value) ? "" : m.zipInvalid;
    case "text":
      return HAS_LETTER.test(value) && value.length >= min && value.length <= max ? "" : m.textInvalid;
    case "message":
      return value.length >= min && value.length <= max ? "" : m.messageTooShort;
  }
}

// Valida todos los campos del esquema; devuelve {} si todo está bien
export function validateAll(schema: Record<string, FieldRule>, get: (name: string) => string, m: FormMessages): FieldErrors {
  const errors: FieldErrors = {};
  for (const [name, rule] of Object.entries(schema)) {
    const error = validateField(rule, get(name), m);
    if (error) errors[name] = error;
  }
  return errors;
}

// Esquemas de cada formulario (los comparten el formulario y su acción del servidor)
export const ESTIMATE_SCHEMA: Record<string, FieldRule> = {
  firstName: { kind: "name", required: true },
  lastName: { kind: "name", required: true },
  phone: { kind: "phone", required: true },
  email: { kind: "email", required: true },
  zip: { kind: "zip" },
  message: { kind: "message" },
  heardAbout: { kind: "text", required: true },
};

export const CONTACT_SCHEMA: Record<string, FieldRule> = {
  firstName: { kind: "name", required: true },
  lastName: { kind: "name", required: true },
  email: { kind: "email", required: true },
  phone: { kind: "phone" },
  subject: { kind: "text" },
  message: { kind: "message", required: true },
};

export const REVIEW_INFO_SCHEMA: Record<string, FieldRule> = {
  firstName: { kind: "name", required: true },
  lastName: { kind: "name" },
  email: { kind: "email", required: true },
};

export const REVIEW_BODY_RULE: FieldRule = { kind: "message", required: true };

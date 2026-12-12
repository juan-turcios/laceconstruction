"use client";

import { useId, useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import { LIMITS, sanitize, validateAll, validateField, type FieldErrors, type FieldRule, type FormMessages } from "@/lib/validation";

// Clases para marcar en rojo un campo con error (se suman a las clases del input)
export const invalidCls =
  "aria-[invalid=true]:border-red-500 aria-[invalid=true]:focus:border-red-500 aria-[invalid=true]:focus:ring-red-500/15";

const INPUT_MODE = { phone: "tel", zip: "numeric", email: "email" } as const;

// Validación en vivo de un formulario:
// - quita al escribir los caracteres no permitidos (números en el nombre, letras en el teléfono...)
// - muestra el error de un campo al salir de él y lo actualiza mientras se corrige
// - al enviar revisa todo, frena el envío si hay errores y lleva el cursor al primero
export function useFieldValidation(schema: Record<string, FieldRule>, messages: FormMessages, serverErrors?: FieldErrors) {
  const id = useId();
  // "" = el campo se revisó y está bien (oculta el error que haya mandado el servidor)
  const [errors, setErrors] = useState<FieldErrors>({});

  const errorOf = (name: string) => (errors[name] !== undefined ? errors[name] : serverErrors?.[name] ?? "");
  const errorId = (name: string) => `${id}-${name}-error`;

  function check(name: string, value: string) {
    setErrors((cur) => ({ ...cur, [name]: validateField(schema[name], value, messages) }));
  }

  // Props para el <input>/<textarea> del campo
  function field(name: string) {
    const rule = schema[name];
    const error = errorOf(name);
    return {
      name,
      required: rule.required,
      maxLength: rule.kind === "phone" ? 25 : LIMITS[rule.kind].max,
      inputMode: INPUT_MODE[rule.kind as keyof typeof INPUT_MODE],
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? errorId(name) : undefined,
      onChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const el = e.currentTarget;
        const clean = sanitize(rule.kind, el.value);
        if (clean !== el.value) el.value = clean;
        // Si ya se mostró un error, se actualiza mientras se corrige
        if (errorOf(name)) check(name, clean);
      },
      onBlur(e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
        if (e.currentTarget.value.trim() || errors[name] !== undefined) check(name, e.currentTarget.value);
      },
    };
  }

  // Aviso rojo debajo del campo
  function errorFor(name: string, className = "") {
    const error = errorOf(name);
    if (!error) return null;
    return (
      <span id={errorId(name)} className={`mt-1 block font-vietnam text-[13px] leading-snug text-red-600 ${className}`}>
        {error}
      </span>
    );
  }

  // Revisa todo el formulario; devuelve true si se puede enviar
  function validateForm(form: HTMLFormElement) {
    const fd = new FormData(form);
    const found = validateAll(schema, (n) => String(fd.get(n) ?? ""), messages);
    setErrors(Object.fromEntries(Object.keys(schema).map((n) => [n, found[n] ?? ""])));
    const first = Object.keys(schema).find((n) => found[n]);
    if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
    return !first;
  }

  // onSubmit para formularios con action={...}: frena el envío si hay errores
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    if (!validateForm(e.currentTarget)) e.preventDefault();
  }

  return { field, errorFor, validateForm, onSubmit };
}

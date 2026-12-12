"use client";

import { createContext, useActionState, useContext, useState } from "react";
import { FaArrowDown, FaArrowUp, FaChevronDown, FaLink, FaPlus, FaTrash } from "react-icons/fa";
import { HELP, HIDDEN_KEYS, IMAGE_KEYS, ITEM_LABELS, labelFor } from "@/lib/admin/labels";
import type { ActionResult } from "@/app/admin/actions";
import { ui } from "./ui";
import ImagePicker from "./ImagePicker";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type Path = (string | number)[];

function setIn(obj: Json, path: Path, value: Json): Json {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const copy = [...obj];
    copy[head as number] = setIn(copy[head as number], rest, value);
    return copy;
  }
  const o = (obj ?? {}) as Record<string, Json>;
  return { ...o, [head]: setIn(o[head as string], rest, value) };
}

// Copia "vacía" de un elemento para poder agregar uno nuevo a una lista
function blankLike(v: Json): Json {
  if (typeof v === "string") return "";
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, IMAGE_KEYS.has(k) ? x : blankLike(x)]));
  return null;
}

// Primer texto de un elemento, para mostrarlo en el encabezado ("Tarjeta 1 · Additions")
function previewOf(v: Json): string {
  if (typeof v === "string") return v;
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const first = Object.entries(v).find(([k, x]) => typeof x === "string" && !IMAGE_KEYS.has(k) && k !== "href" && x);
    return first ? String(first[1]) : "";
  }
  return "";
}

const isLink = (name: string) => name === "href" || /facebook|instagram|whatsapp|embed/i.test(name);

// Largo recomendado de los textos SEO: más allá, Google los corta en los resultados
const SEO_LIMITS: Record<string, number> = { title: 60, description: 160 };
// true cuando el editor muestra directamente una sección "seo" (sus campos están en la raíz)
const SeoSection = createContext(false);

type FieldProps = { name: string; value: Json; path: Path; onChange: (path: Path, v: Json) => void; depth: number };

function Field({ name, value, path, onChange, depth }: FieldProps) {
  const seoSection = useContext(SeoSection);
  if (HIDDEN_KEYS.has(name)) return null;
  const parent = path.length >= 2 ? String(path[path.length - 2]) : undefined;
  const seoLimit = parent === "seo" || (seoSection && path.length === 1) ? SEO_LIMITS[name] : undefined;
  const label = labelFor(name, parent);

  // ---------- Imagen ----------
  if (IMAGE_KEYS.has(name) && typeof value === "string") {
    return <ImagePicker value={value} onChange={(url) => onChange(path, url)} label={label} />;
  }

  // ---------- Texto ----------
  if (typeof value === "string") {
    const multiline = value.length > 60 || /text|about|paragraph|description|message|title/i.test(name);
    return (
      <label className="block">
        <span className={ui.label}>{label}</span>
        {isLink(name) ? (
          <span className="relative block">
            <FaLink className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#9aa3b2]" aria-hidden />
            <input value={value} onChange={(e) => onChange(path, e.target.value)} className={`${ui.input} pl-8 font-mono text-[13px]`} />
          </span>
        ) : multiline ? (
          <textarea
            value={value}
            rows={1}
            onChange={(e) => onChange(path, e.target.value)}
            className={`${ui.input} min-h-[46px] resize-y [field-sizing:content]`}
          />
        ) : (
          <input value={value} onChange={(e) => onChange(path, e.target.value)} className={ui.input} />
        )}
        {name === "href" && <span className={ui.hint}>Página interna (ej. /contact/) o dirección completa (https://…)</span>}
        {value.includes("**") && <span className={ui.hint}>El texto entre **asteriscos** se muestra resaltado en la web.</span>}
        {seoLimit && (
          <span className={`${ui.hint} ${value.length > seoLimit ? "!text-amber-600" : ""}`}>
            {value.length}/{seoLimit} caracteres{value.length > seoLimit ? " — Google mostrará el texto cortado" : ""}
          </span>
        )}
      </label>
    );
  }

  if (typeof value === "number") {
    return (
      <label className="block">
        <span className={ui.label}>{label}</span>
        <input type="number" value={value} onChange={(e) => onChange(path, Number(e.target.value))} className={`${ui.input} !w-32`} />
      </label>
    );
  }

  if (typeof value === "boolean") {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={value} onChange={(e) => onChange(path, e.target.checked)} className="size-4 accent-primary" />
        {label}
      </label>
    );
  }

  // ---------- Lista ----------
  if (Array.isArray(value)) {
    const itemName = ITEM_LABELS[name] ?? "Elemento";
    const move = (i: number, dir: -1 | 1) => {
      const j = i + dir;
      if (j < 0 || j >= value.length) return;
      const copy = [...value];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      onChange(path, copy);
    };
    return (
      <div>
        <p className={ui.label}>
          {label} <span className="font-normal text-[#6b7280]">({value.length})</span>
        </p>
        <div className="space-y-3">
          {value.map((item, i) => {
            const preview = previewOf(item);
            return (
              <div key={i} className="overflow-hidden rounded-lg border border-[#e3e7ee] bg-[#fafbfd]">
                <div className="flex items-center justify-between gap-2 border-b border-[#e3e7ee] bg-white px-3 py-2">
                  <p className="min-w-0 truncate text-[13px] font-semibold text-primary">
                    {itemName} {i + 1}
                    {preview && typeof item === "object" && <span className="font-normal text-[#6b7280]"> · {preview}</span>}
                  </p>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      title="Mover arriba"
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                      className={`${ui.btnGhost} !px-2 disabled:opacity-30`}
                    >
                      <FaArrowUp aria-hidden />
                      <span className="sr-only">Mover arriba</span>
                    </button>
                    <button
                      type="button"
                      title="Mover abajo"
                      disabled={i === value.length - 1}
                      onClick={() => move(i, 1)}
                      className={`${ui.btnGhost} !px-2 disabled:opacity-30`}
                    >
                      <FaArrowDown aria-hidden />
                      <span className="sr-only">Mover abajo</span>
                    </button>
                    <button
                      type="button"
                      title="Eliminar"
                      onClick={() =>
                        confirm(`¿Eliminar ${itemName.toLowerCase()} ${i + 1}?`) &&
                        onChange(
                          path,
                          value.filter((_, k) => k !== i),
                        )
                      }
                      className={`${ui.btnDanger} !px-2`}
                    >
                      <FaTrash aria-hidden />
                      <span className="sr-only">Eliminar</span>
                    </button>
                  </div>
                </div>
                <div className="space-y-4 p-3">
                  {typeof item === "object" && item !== null ? (
                    <Field name={`#${i}`} value={item} path={[...path, i]} onChange={onChange} depth={depth + 1} />
                  ) : typeof item === "string" ? (
                    <textarea
                      value={item}
                      rows={1}
                      aria-label={`${itemName} ${i + 1}`}
                      onChange={(e) => onChange([...path, i], e.target.value)}
                      className={`${ui.input} min-h-[46px] resize-y [field-sizing:content]`}
                    />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => onChange(path, [...value, value.length ? blankLike(value[value.length - 1]) : ""])}
          className={`${ui.btnGhost} mt-3`}
        >
          <FaPlus aria-hidden /> Agregar {itemName.toLowerCase()}
        </button>
      </div>
    );
  }

  // ---------- Grupo de campos ----------
  if (value && typeof value === "object") {
    const fields = (
      <div className="space-y-5">
        {Object.entries(value).map(([k, v]) => (
          <Field key={k} name={k} value={v} path={[...path, k]} onChange={onChange} depth={depth + 1} />
        ))}
      </div>
    );
    if (name.startsWith("#") || depth === 0) return fields;
    return (
      <div className="rounded-lg border border-[#e3e7ee] bg-[#fafbfd] p-4">
        <p className="mb-3 text-[13px] font-semibold text-primary">{label}</p>
        {fields}
      </div>
    );
  }
  return null;
}

type Props = {
  initial: Record<string, unknown>;
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  hiddenFields?: Record<string, string>;
  /** Muestra cada bloque principal como una tarjeta desplegable (para "Textos generales") */
  sectioned?: boolean;
};

// Editor genérico: crea un formulario a partir de la estructura del contenido
export default function ContentEditor({ initial, action, hiddenFields = {}, sectioned = false }: Props) {
  const [value, setValue] = useState<Json>(initial as Json);
  const [state, formAction, pending] = useActionState(action, { ok: false, message: "" });
  const [dirty, setDirty] = useState(false);

  const onChange = (path: Path, v: Json) => {
    setValue((prev) => setIn(prev, path, v));
    setDirty(true);
  };

  const obj = value as Record<string, Json>;

  return (
    <SeoSection value={hiddenFields.section === "seo"}>
      <form action={formAction} onSubmit={() => setDirty(false)}>
        {Object.entries(hiddenFields).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <input type="hidden" name="content" value={JSON.stringify(value)} />

        {sectioned ? (
          <div className="space-y-3">
            {Object.entries(obj).map(([k, v], i) => (
              <details key={k} className={`${ui.card} group !p-0`} open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4">
                  <span>
                    <span className="block font-inter text-base font-semibold text-heading">{labelFor(k)}</span>
                    {HELP[k] && <span className="mt-0.5 block text-[13px] text-[#6b7280]">{HELP[k]}</span>}
                  </span>
                  <FaChevronDown className="shrink-0 text-[#9aa3b2] transition group-open:rotate-180" aria-hidden />
                </summary>
                <div className="border-t border-[#e3e7ee] px-5 py-5">
                  <Field name={k} value={v} path={[k]} onChange={onChange} depth={0} />
                </div>
              </details>
            ))}
          </div>
        ) : (
          <Field name="" value={value} path={[]} onChange={onChange} depth={0} />
        )}

        <div className="sticky bottom-0 z-10 mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-[#e3e7ee] bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur">
          <button type="submit" disabled={pending} className={ui.btn}>
            {pending ? "Guardando..." : "Guardar cambios"}
          </button>
          {dirty && !pending && <span className="text-sm font-medium text-amber-600">● Tienes cambios sin guardar</span>}
          {!dirty && state.message && (
            <span className={`text-sm font-medium ${state.ok ? "text-accent" : "text-red-600"}`} role="status">
              {state.ok ? "✓ " : ""}
              {state.message}
            </span>
          )}
        </div>
      </form>
    </SeoSection>
  );
}

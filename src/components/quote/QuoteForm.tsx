"use client";

import { useActionState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { FaCheckCircle, FaPaperPlane } from "react-icons/fa";
import type { QuoteContent } from "@/lib/content";
import { submitEstimate, type FormState } from "@/app/actions";
import { buttonClass } from "@/components/ui/Button";
import { invalidCls, useFieldValidation } from "@/components/forms/useFieldValidation";
import { ESTIMATE_SCHEMA, type FormMessages } from "@/lib/validation";

type ServiceOption = { slug: string; title: string };
type Props = { data: QuoteContent["form"]; services: ServiceOption[]; messages: FormMessages };

const inputCls =
  "h-[48px] w-full rounded-[8px] border border-border bg-white px-4 font-vietnam text-[15px] text-text placeholder:text-[#9aa0a6] transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 " + invalidCls;

// ?service=<slug> (botón "Get a Free Estimate" de cada servicio) deja el servicio ya elegido
const noop = () => () => {};
const serviceFromUrl = () => new URLSearchParams(window.location.search).get("service") ?? "";

function Field({ label, required, className = "", children }: { label: string; required?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block font-vietnam text-[14px] font-medium text-heading">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>
      {children}
    </label>
  );
}

export default function QuoteForm({ data, services, messages }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitEstimate, { status: "idle" });
  const pathname = usePathname();
  const preselected = useSyncExternalStore(noop, serviceFromUrl, () => "");
  const f = data.fields;
  const v = useFieldValidation(ESTIMATE_SCHEMA, messages, state.fields);
  const selectedTitle = services.find((s) => s.slug === preselected)?.title ?? "";

  if (state.status === "success") {
    return (
      <div className="flex flex-col items-center rounded-[10px] bg-white px-6 py-14 text-center shadow-card" role="status">
        <FaCheckCircle className="text-[56px] text-accent" aria-hidden />
        <h2 className="mt-5 font-inter text-[30px] font-semibold text-heading">{data.successTitle}</h2>
        <p className="mt-3 max-w-[420px] font-vietnam text-base font-light leading-[1.7] text-text">{data.successMessage}</p>
      </div>
    );
  }

  return (
    <div className="rounded-[10px] bg-white p-6 shadow-card md:p-10">
      <p className="eyebrow eyebrow--left font-vietnam">{data.eyebrow}</p>
      <h2 className="mt-3 font-inter text-[32px] font-semibold leading-[1.3] text-heading md:text-[40px]">{data.title}</h2>
      <p className="mt-2 font-vietnam text-base font-light text-text">{data.text}</p>

      <form action={action} onSubmit={v.onSubmit} noValidate className="mt-7 grid gap-5 sm:grid-cols-2">
        <input type="hidden" name="sourcePage" value={pathname} />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        <Field label={f.firstName} required>
          <input {...v.field("firstName")} autoComplete="given-name" className={inputCls} />
          {v.errorFor("firstName")}
        </Field>
        <Field label={f.lastName} required>
          <input {...v.field("lastName")} autoComplete="family-name" className={inputCls} />
          {v.errorFor("lastName")}
        </Field>
        <Field label={f.phone} required>
          <input {...v.field("phone")} type="tel" autoComplete="tel" className={inputCls} />
          {v.errorFor("phone")}
        </Field>
        <Field label={f.email} required>
          <input {...v.field("email")} type="email" autoComplete="email" className={inputCls} />
          {v.errorFor("email")}
        </Field>
        <Field label={f.service}>
          {/* key: vuelve a montar el select cuando se lee ?service= de la URL */}
          <select key={selectedTitle} name="service" defaultValue={selectedTitle} className={inputCls}>
            <option value="">—</option>
            {services.map((s) => (
              <option key={s.slug} value={s.title}>
                {s.title}
              </option>
            ))}
            <option value={data.serviceOther}>{data.serviceOther}</option>
          </select>
        </Field>
        <Field label={f.zip}>
          <input {...v.field("zip")} autoComplete="postal-code" className={inputCls} />
          {v.errorFor("zip")}
        </Field>
        <Field label={f.message} className="sm:col-span-2">
          <textarea {...v.field("message")} rows={5} className={`${inputCls} h-auto py-3`} />
          {v.errorFor("message")}
        </Field>
        <Field label={f.heardAbout} required className="sm:col-span-2">
          <input {...v.field("heardAbout")} className={inputCls} />
          {v.errorFor("heardAbout")}
        </Field>

        {state.status === "error" && (
          <p className="font-vietnam text-sm text-red-600 sm:col-span-2" role="alert">
            {state.message ?? data.errorMessage}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
          <p className="font-vietnam text-[13px] text-[#6b7280]">{data.requiredNote}</p>
          <button
            type="submit"
            disabled={pending}
            className={buttonClass("accent")}
          >
            <FaPaperPlane aria-hidden /> {pending ? data.sendingLabel : data.submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

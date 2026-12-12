"use client";

import { useActionState } from "react";
import { usePathname } from "next/navigation";
import { FaCheckCircle, FaPaperPlane } from "react-icons/fa";
import type { ContactContent } from "@/lib/content";
import { submitContact } from "@/app/contact-actions";
import type { FormState } from "@/lib/forms";
import { buttonClass } from "@/components/ui/Button";
import { invalidCls, useFieldValidation } from "@/components/forms/useFieldValidation";
import { CONTACT_SCHEMA, type FormMessages } from "@/lib/validation";

const inputCls =
  "w-full rounded-[6px] border border-[#d3d8e0] bg-white px-4 font-vietnam text-[15px] text-text placeholder:text-[#8b93a3] transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 " + invalidCls;

// Formulario "Looking For Help? Contact Us" (los mensajes llegan a Mensajes en el panel)
export default function ContactForm({ data, messages }: { data: ContactContent["form"]; messages: FormMessages }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitContact, { status: "idle" });
  const pathname = usePathname();
  const f = data.fields;
  const v = useFieldValidation(CONTACT_SCHEMA, messages, state.fields);

  return (
    <div>
      <p className="eyebrow eyebrow--left !text-[15px] font-vietnam">{data.eyebrow}</p>
      <h2 className="mt-[17px] font-inter text-[32px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
        {data.title}
      </h2>

      <div className="mt-6 rounded-[10px] bg-light px-5 py-8 sm:px-[58px] sm:py-[60px]">
        {state.status === "success" ? (
          <p className="flex flex-col items-center gap-3 rounded-[10px] bg-white p-8 text-center font-vietnam text-base text-dark shadow-card" role="status">
            <FaCheckCircle className="text-[40px] text-accent" aria-hidden />
            {data.successMessage}
          </p>
        ) : (
          <form action={action} onSubmit={v.onSubmit} noValidate className="grid grid-cols-2 gap-[10px]">
            <input type="hidden" name="sourcePage" value={pathname} />
            {/* Campo trampa para bots */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <label className="col-span-2 sm:col-span-1">
              <span className="sr-only">{f.firstName}</span>
              <input {...v.field("firstName")} placeholder={f.firstName} autoComplete="given-name" className={`${inputCls} h-[44px]`} />
                {v.errorFor("firstName")}
            </label>
            <label className="col-span-2 sm:col-span-1">
              <span className="sr-only">{f.lastName}</span>
              <input {...v.field("lastName")} placeholder={f.lastName} autoComplete="family-name" className={`${inputCls} h-[44px]`} />
                {v.errorFor("lastName")}
            </label>
            <label className="col-span-2">
              <span className="sr-only">{f.email}</span>
              <input {...v.field("email")} type="email" placeholder={f.email} autoComplete="email" className={`${inputCls} h-[44px]`} />
                {v.errorFor("email")}
            </label>
            <label className="col-span-2">
              <span className="sr-only">{f.phone}</span>
              <input {...v.field("phone")} type="tel" placeholder={f.phone} autoComplete="tel" className={`${inputCls} h-[44px]`} />
                {v.errorFor("phone")}
            </label>
            <label className="col-span-2">
              <span className="sr-only">{f.subject}</span>
              <input {...v.field("subject")} placeholder={f.subject} className={`${inputCls} h-[44px]`} />
                {v.errorFor("subject")}
            </label>
            <label className="col-span-2">
              <span className="sr-only">{f.message}</span>
              <textarea {...v.field("message")} rows={4} placeholder={f.message} className={`${inputCls} resize-y py-3`} />
                {v.errorFor("message")}
            </label>
            {state.status === "error" && (
              <p className="col-span-2 font-vietnam text-sm text-red-600" role="alert">
                {state.message ?? data.errorMessage}
              </p>
            )}
            <button
              type="submit"
              disabled={pending}
              className={`${buttonClass("accent")} col-span-2 mt-1 h-[44px]`}
            >
              <FaPaperPlane className="text-[14px]" aria-hidden />
              {pending ? data.sendingLabel : data.submitLabel}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

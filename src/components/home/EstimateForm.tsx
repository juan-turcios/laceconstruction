"use client";

import { useActionState } from "react";
import { usePathname } from "next/navigation";
import type { HomeContent } from "@/lib/content";
import { submitEstimate, type FormState } from "@/app/actions";
import { buttonClass } from "@/components/ui/Button";
import { invalidCls, useFieldValidation } from "@/components/forms/useFieldValidation";
import { ESTIMATE_SCHEMA, type FormMessages } from "@/lib/validation";

const inputCls =
  "h-[40px] w-full rounded-[3px] border border-[#818a91] bg-white px-2.5 font-vietnam text-[13px] text-text placeholder:text-[#9aa0a6] focus:border-primary focus:outline-none " + invalidCls;

export default function EstimateForm({ data, messages }: { data: HomeContent["estimate"]; messages: FormMessages }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitEstimate, { status: "idle" });
  const pathname = usePathname();
  const f = data.fields;
  const v = useFieldValidation(ESTIMATE_SCHEMA, messages, state.fields);

  return (
    <section className="bg-light">
      <div className="grid min-h-[648px] items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-0 md:pl-[23px] md:pr-20">
        <h2 className="max-w-[640px] font-inter text-[30px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
          {data.leftTitle}
        </h2>

        <div className="mx-auto w-full max-w-[614px] rounded-[6px] bg-white px-6 py-8 md:px-[70px]">
          <div className="text-center">
            <p className="eyebrow text-[13px] font-vietnam">{data.eyebrow}</p>
            <h2 className="mt-3 font-inter text-[32px] font-semibold leading-[1.3] text-heading md:text-[40px] md:leading-[53px]">
              {data.title}
            </h2>
          </div>

          {state.status === "success" ? (
            <p className="mt-8 rounded bg-accent/10 p-5 text-center font-vietnam text-accent" role="status">
              {data.successMessage}
            </p>
          ) : (
            <form action={action} onSubmit={v.onSubmit} noValidate className="mt-5 grid grid-cols-2 gap-[10px]">
              <input type="hidden" name="sourcePage" value={pathname} />
              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              <label className="col-span-1">
                <span className="sr-only">{f.firstName}</span>
                <input {...v.field("firstName")} placeholder={f.firstName} autoComplete="given-name" className={inputCls} />
                {v.errorFor("firstName")}
              </label>
              <label className="col-span-1">
                <span className="sr-only">{f.lastName}</span>
                <input {...v.field("lastName")} placeholder={f.lastName} autoComplete="family-name" className={inputCls} />
                {v.errorFor("lastName")}
              </label>
              <label className="col-span-2">
                <span className="sr-only">{f.phone}</span>
                <input {...v.field("phone")} type="tel" placeholder={f.phone} autoComplete="tel" className={inputCls} />
                {v.errorFor("phone")}
              </label>
              <label className="col-span-2">
                <span className="sr-only">{f.email}</span>
                <input {...v.field("email")} type="email" placeholder={f.email} autoComplete="email" className={inputCls} />
                {v.errorFor("email")}
              </label>
              <label className="col-span-2">
                <span className="sr-only">{f.zip}</span>
                <input {...v.field("zip")} placeholder={f.zip} autoComplete="postal-code" className={inputCls} />
                {v.errorFor("zip")}
              </label>
              <label className="col-span-2">
                <span className="sr-only">{f.message}</span>
                <textarea {...v.field("message")} rows={4} placeholder={f.message} className={`${inputCls} h-auto py-2`} />
                {v.errorFor("message")}
              </label>
              <label className="col-span-2">
                <span className="sr-only">{f.heardAbout}</span>
                <input {...v.field("heardAbout")} placeholder={f.heardAbout} className={inputCls} />
                {v.errorFor("heardAbout")}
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
                {pending ? "..." : data.submitLabel}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

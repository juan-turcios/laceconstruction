"use client";

import { ui } from "@/components/admin/ui";
import { useActionState, type ReactNode } from "react";
import type { ActionResult } from "@/app/admin/actions";

type Props = {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  children: ReactNode;
  submitLabel?: string;
  className?: string;
};

// Formulario con botón Guardar y mensaje de resultado (los campos llegan como children)
export default function AdminForm({ action, children, submitLabel = "Guardar", className = "" }: Props) {
  const [state, formAction, pending] = useActionState(action, { ok: false, message: "" });
  return (
    <form action={formAction} className={className}>
      {children}
      <div className="mt-3 flex items-center gap-3">
        <button type="submit" disabled={pending} className={ui.btn}>
          {pending ? "Guardando..." : submitLabel}
        </button>
        {state.message && !pending && (
          <span className={`text-sm ${state.ok ? "text-accent" : "text-red-600"}`} role="status">
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}

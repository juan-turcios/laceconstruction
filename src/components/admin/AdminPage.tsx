import { ui } from "@/components/admin/ui";
import { Suspense, type ReactNode } from "react";

// Encabezado común + zona de contenido que carga datos de la sesión (dentro de Suspense)
export default function AdminPage({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-inter text-2xl font-semibold text-heading">{title}</h1>
      {description && <p className="mt-1 text-sm text-[#5b6577]">{description}</p>}
      <div className="mt-6">
        <Suspense fallback={<p className="text-sm text-[#5b6577]">Cargando...</p>}>{children}</Suspense>
      </div>
    </div>
  );
}

export function EmptyNotice({ table, migration = "20261128000000_servicios_galeria_resenas.sql" }: { table: string; migration?: string }) {
  return (
    <div className={`${ui.card} text-sm`}>
      La tabla <code className="rounded bg-light px-1">{table}</code> está vacía o no existe todavía. Ejecuta en Supabase la migración{" "}
      <code className="rounded bg-light px-1">{migration}</code> y luego{" "}
      <code className="rounded bg-light px-1">supabase/seed.sql</code>.
    </div>
  );
}

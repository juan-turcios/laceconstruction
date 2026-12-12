import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import { requireAdmin } from "@/lib/admin/auth";
import { logout } from "../actions";
import AdminNav, { NavLinks } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: "Admin - LACE Construction", robots: { index: false } };

// Menú lateral con los avisos: mensajes sin leer y reseñas por aprobar
async function NavWithBadges() {
  const { supabase } = await requireAdmin();
  const [messages, reviews] = await Promise.all([
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("read", false),
    supabase.from("reviews").select("id", { count: "exact", head: true }).eq("approved", false),
  ]);
  return <AdminNav badges={{ "/admin/messages/": messages.count ?? 0, "/admin/reviews/": reviews.count ?? 0 }} />;
}

async function UserBox() {
  const { email } = await requireAdmin();
  return (
    <div className="mt-auto border-t border-white/15 pt-4 text-xs text-white/70">
      <p className="truncate">{email}</p>
      <form action={logout}>
        <button type="submit" className="mt-2 text-white underline-offset-2 hover:underline">
          Cerrar sesión
        </button>
      </form>
    </div>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-screen bg-[#f3f5f9] font-vietnam text-text md:flex">
      <aside className="flex flex-col gap-6 bg-navy p-4 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0">
        <div className="flex items-center gap-2">
          <Image src="/images/brand/logo.png" alt="" width={48} height={33} className="rounded bg-white p-0.5" />
          <span className="font-inter text-sm font-semibold text-white">Administración</span>
        </div>
        <Suspense fallback={<NavLinks />}>
          <NavWithBadges />
        </Suspense>
        <Suspense fallback={<div className="mt-auto h-12" />}>
          <UserBox />
        </Suspense>
      </aside>
      <div className="flex-1 p-4 md:p-8">{children}</div>
    </div>
  );
}

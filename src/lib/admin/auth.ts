import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Verifica que haya sesión y que el usuario esté en la tabla admins.
// Devuelve el cliente de Supabase con la sesión del admin (las políticas RLS le permiten escribir).
export async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/admin/login/");

  const { data: admin } = await supabase.from("admins").select("user_id").eq("user_id", userId).maybeSingle();
  if (!admin) redirect("/admin/login/?error=no-admin");

  return { supabase, email: (data.claims.email as string | undefined) ?? "" };
}

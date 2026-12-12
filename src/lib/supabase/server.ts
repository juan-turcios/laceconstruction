import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { io } from "next/cache";

// Cliente de Supabase para Server Components, Server Actions y Route Handlers
export async function createClient() {
  const cookieStore = await cookies();
  // Supabase compara la expiración de la sesión con la hora actual (Date.now):
  // io() deja eso fuera del prerender para que Next no lo marque como error.
  await io();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Se llamó desde un Server Component: se puede ignorar
            // si el proxy refresca la sesión.
          }
        },
      },
    }
  );
}

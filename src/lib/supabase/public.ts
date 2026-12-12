import { createClient } from "@supabase/supabase-js";

// Cliente sin cookies para leer contenido público.
// Se puede usar dentro de funciones con "use cache" (no depende de la petición).
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

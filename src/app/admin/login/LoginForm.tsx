"use client";

import { ui } from "@/components/admin/ui";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState(
    params.get("error") === "no-admin" ? "Este usuario no tiene permisos de administrador." : ""
  );
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setLoading(false);
    if (error) {
      setError("Correo o contraseña incorrectos.");
      return;
    }
    router.replace("/admin/");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4 font-vietnam">
      <label className="block">
        <span className="mb-1 block text-sm text-text">Correo</span>
        <input name="email" type="email" required autoComplete="email" className={ui.input} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-text">Contraseña</span>
        <input name="password" type="password" required autoComplete="current-password" className={ui.input} />
      </label>
      {error && (
        <p className="rounded bg-red-50 p-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className={`${ui.btn} w-full`}>
        {loading ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Logo } from "@/components/logo";
import { createClient } from "@/lib/supabase/client";

export function AdminLoginForm() {
  const searchParams = useSearchParams();
  const sinRol = searchParams.get("sin_rol") === "1";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [modo, setModo] = useState<"login" | "registro">("login");
  const [error, setError] = useState<string | null>(
    sinRol
      ? "Tu cuenta aún no tiene un rol asignado. Pide a un administrador que te habilite."
      : null
  );
  const [info, setInfo] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError(null);
    setInfo(null);
    const supabase = createClient();

    if (modo === "registro") {
      const { data, error: signError } = await supabase.auth.signUp({
        email,
        password,
      });
      if (signError) {
        setCargando(false);
        setError(signError.message);
        return;
      }
      if (data.user) {
        const { error: bootError } = await supabase.rpc("bootstrap_superadmin");
        if (bootError) {
          setCargando(false);
          setInfo(
            "Cuenta creada. Si ya existe un administrador, espera a que te asignen un rol. Si el correo pide confirmación, revísalo antes de entrar."
          );
          return;
        }
        window.location.href = "/admin";
        return;
      }
      setCargando(false);
      setInfo("Revisa tu correo para confirmar la cuenta.");
      return;
    }

    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (loginError) {
      setCargando(false);
      setError(loginError.message);
      return;
    }

    const { error: bootError } = await supabase.rpc("bootstrap_superadmin");
    if (bootError && !bootError.message.includes("Ya existe")) {
      // Si ya hay admin, el RPC falla: el middleware validará el rol.
    }

    window.location.href = "/admin";
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-sm-cream px-4">
      <div className="w-full max-w-md rounded-3xl border border-sm-border bg-sm-white p-8 shadow-card">
        <Logo className="text-2xl" />
        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-sm-inksoft">
          Panel administrativo
        </p>
        <h1 className="mt-4 text-xl font-bold text-sm-ink">
          {modo === "login" ? "Entrar" : "Crear el primer acceso"}
        </h1>
        <p className="mt-1 text-sm text-sm-inksoft">
          {modo === "login"
            ? "Solo para el equipo de coordinación."
            : "Si todavía no hay administradores, esta cuenta queda como superadmin."}
        </p>

        <form className="mt-6 space-y-3" onSubmit={onSubmit}>
          <input
            required
            type="email"
            placeholder="Correo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
          />
          <input
            required
            type="password"
            minLength={8}
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
          />
          {error && <p className="text-sm text-sm-critical">{error}</p>}
          {info && <p className="text-sm text-sm-green">{info}</p>}
          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-full bg-sm-red px-5 py-3 text-sm font-bold text-white hover:bg-sm-red-hover disabled:bg-sm-inksoft/40"
          >
            {cargando ? "Espera..." : modo === "login" ? "Entrar" : "Crear acceso"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setModo(modo === "login" ? "registro" : "login");
            setError(null);
            setInfo(null);
          }}
          className="mt-4 w-full text-center text-sm text-sm-inksoft underline"
        >
          {modo === "login"
            ? "¿Primera vez? Crear el primer administrador"
            : "Ya tengo cuenta, entrar"}
        </button>
      </div>
    </div>
  );
}

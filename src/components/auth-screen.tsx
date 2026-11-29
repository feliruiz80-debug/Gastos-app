"use client";

import { useState, type FormEvent } from "react";
import { loginAccount, registerAccount, type AccountUser } from "@/lib/account-client";
import type { AppData } from "@/lib/types";

type AuthScreenProps = {
  localData: AppData;
  onAuthenticated: (user: AccountUser, data: AppData) => void;
};

export function AuthScreen({ localData, onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const result =
        mode === "login"
          ? await loginAccount(email, password)
          : await registerAccount(email, password, localData);
      onAuthenticated(result.user, result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo continuar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-10 sm:px-6">
      <header className="mb-8">
        <p className="text-sm font-medium tracking-wide text-muted">Tu plata, en cualquier dispositivo</p>
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Gastos</h1>
        <p className="mt-3 text-sm text-muted">
          {mode === "login"
            ? "Entrá con tu cuenta para recuperar lo que guardaste en la nube."
            : "Creá una cuenta. Lo que tengas en este navegador se guarda en tu usuario."}
        </p>
      </header>

      <form onSubmit={(event) => void submit(event)} className="glass space-y-4 rounded-3xl p-5">
        <label className="block">
          <span className="text-sm text-muted">Email</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1.5 w-full rounded-2xl border border-line bg-paper px-3 py-2.5 text-sm outline-none focus:border-ink"
          />
        </label>
        <label className="block">
          <span className="text-sm text-muted">Contraseña</span>
          <input
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1.5 w-full rounded-2xl border border-line bg-paper px-3 py-2.5 text-sm outline-none focus:border-ink"
          />
        </label>

        {error ? <p className="text-sm text-expense">{error}</p> : null}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper disabled:opacity-60"
        >
          {busy ? "Un segundo…" : mode === "login" ? "Entrar" : "Crear cuenta"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        {mode === "login" ? "¿No tenés cuenta?" : "¿Ya tenés cuenta?"}{" "}
        <button
          type="button"
          className="font-semibold text-ink underline-offset-2 hover:underline"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError(null);
          }}
        >
          {mode === "login" ? "Registrate" : "Iniciá sesión"}
        </button>
      </p>
    </div>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { formatMonth, lastMonths, shiftMonth } from "@/lib/dates";
import { SAVINGS_PLACES } from "@/lib/defaults";
import { amountToInput, formatMoney, parseAmount } from "@/lib/money";
import type { SavingsEntry, SavingsPlace } from "@/lib/types";
import { AnimatedMoney } from "./animated-number";

type SavingsViewProps = {
  month: string;
  savings: SavingsEntry[];
  onMonth: (month: string) => void;
  onSave: (entry: SavingsEntry) => string | null;
  onDelete: (id: string) => void;
};

function placeLabel(place: SavingsPlace): string {
  return SAVINGS_PLACES.find((item) => item.id === place)?.label ?? "Pesos";
}

function placeColor(place: SavingsPlace): string {
  return SAVINGS_PLACES.find((item) => item.id === place)?.color ?? "#94a3b8";
}

export function SavingsView({ month, savings, onMonth, onSave, onDelete }: SavingsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [place, setPlace] = useState<SavingsPlace>("pesos");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const total = savings.reduce((sum, item) => sum + item.amount, 0);
  const monthTotal = savings
    .filter((item) => item.month === month)
    .reduce((sum, item) => sum + item.amount, 0);
  const monthEntries = savings
    .filter((item) => item.month === month)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
  const series = lastMonths(month, 6).map((key) => ({
    month: key,
    amount: savings.filter((item) => item.month === key).reduce((sum, item) => sum + item.amount, 0),
  }));
  const seriesMax = Math.max(1, ...series.map((item) => item.amount));
  const byPlace = SAVINGS_PLACES.map((item) => ({
    ...item,
    amount: savings.filter((entry) => entry.place === item.id).reduce((sum, entry) => sum + entry.amount, 0),
  })).filter((item) => item.amount > 0);

  function reset() {
    setEditingId(null);
    setAmount("");
    setPlace("pesos");
    setNote("");
    setError(null);
  }

  function startEdit(entry: SavingsEntry) {
    setEditingId(entry.id);
    setAmount(amountToInput(entry.amount));
    setPlace(entry.place ?? "pesos");
    setNote(entry.note);
    setError(null);
    if (entry.month !== month) onMonth(entry.month);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = parseAmount(amount);
    if (parsed === null) {
      setError("Revisá el monto.");
      return;
    }
    const existing = savings.find((item) => item.id === editingId);
    const message = onSave({
      id: editingId ?? crypto.randomUUID(),
      month,
      amount: parsed,
      place,
      note: note.trim(),
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    });
    if (message) {
      setError(message);
      return;
    }
    reset();
  }

  return (
    <div className="app-page mx-auto min-h-screen max-w-6xl px-4 py-6 pb-32 sm:px-6 sm:pt-10 md:pb-10">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium tracking-wide text-muted">Lo que vas guardando</p>
          <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Ahorros</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Cada mes anotás cuánto ahorraste y dónde lo guardás (pesos, dólares, billetera…).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Mes anterior"
            onClick={() => onMonth(shiftMonth(month, -1))}
            className="rounded-full border border-line px-3 py-2 text-sm"
          >
            ‹
          </button>
          <span className="min-w-40 text-center text-sm font-medium">{formatMonth(month)}</span>
          <button
            type="button"
            aria-label="Mes siguiente"
            onClick={() => onMonth(shiftMonth(month, 1))}
            className="rounded-full border border-line px-3 py-2 text-sm"
          >
            ›
          </button>
        </div>
      </header>

      <section className="mt-8 grid gap-3 sm:grid-cols-2">
        <article className="rounded-3xl bg-ink p-5 text-paper">
          <p className="text-sm text-paper/70">Total ahorrado</p>
          <p className="mt-3 font-display text-3xl tracking-tight">
            <AnimatedMoney value={total} />
          </p>
        </article>
        <article className="glass rounded-3xl p-5">
          <p className="text-sm text-muted">En {formatMonth(month)}</p>
          <p className="mt-3 font-display text-3xl tracking-tight text-income">
            <AnimatedMoney value={monthTotal} />
          </p>
        </article>
      </section>

      {byPlace.length > 0 ? (
        <section className="glass mt-4 rounded-3xl p-5">
          <h2 className="font-display text-2xl tracking-tight">Dónde está</h2>
          <ul className="mt-4 space-y-2">
            {byPlace.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="truncate font-medium">{item.label}</span>
                </span>
                <span className="tabular-nums font-medium">{formatMoney(item.amount)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="glass mt-4 rounded-3xl p-5">
        <h2 className="font-display text-2xl tracking-tight">Últimos 6 meses</h2>
        <div className="mt-5 flex h-36 items-end gap-2">
          {series.map((item) => {
            const height = Math.max(6, Math.round((item.amount / seriesMax) * 100));
            const active = item.month === month;
            return (
              <button
                key={item.month}
                type="button"
                onClick={() => onMonth(item.month)}
                className="flex min-w-0 flex-1 flex-col items-center gap-2"
                aria-label={`${formatMonth(item.month)}: ${formatMoney(item.amount)}`}
              >
                <span className="text-[10px] tabular-nums text-muted">{formatMoney(item.amount)}</span>
                <span
                  className={`w-full rounded-t-xl transition-colors ${active ? "bg-income" : "bg-ink/20"}`}
                  style={{ height: `${height}%` }}
                />
                <span className={`text-[11px] ${active ? "font-semibold text-ink" : "text-muted"}`}>
                  {formatMonth(item.month).slice(0, 3)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="glass mt-4 rounded-3xl p-5">
        <h2 className="font-display text-2xl tracking-tight">
          {editingId ? "Editar aporte" : `Ahorro de ${formatMonth(month)}`}
        </h2>
        <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm text-muted">Monto</span>
            <input
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              inputMode="decimal"
              className="mt-1 w-full rounded-2xl border border-line bg-paper px-3 py-2.5"
              placeholder="50.000"
            />
          </label>
          <label className="block">
            <span className="text-sm text-muted">¿Dónde lo guardás?</span>
            <select
              value={place}
              onChange={(event) => setPlace(event.target.value as SavingsPlace)}
              className="mt-1 w-full rounded-2xl border border-line bg-paper px-3 py-2.5"
            >
              {SAVINGS_PLACES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="text-sm text-muted">Nota</span>
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={140}
              className="mt-1 w-full rounded-2xl border border-line bg-paper px-3 py-2.5"
              placeholder="Opcional, por ejemplo “sueldo”"
            />
          </label>
          <div className="flex flex-wrap items-end gap-2 sm:col-span-2">
            <button type="submit" className="rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper">
              {editingId ? "Guardar" : "Agregar"}
            </button>
            {editingId ? (
              <button type="button" onClick={reset} className="rounded-full border border-line px-4 py-2.5 text-sm">
                Cancelar
              </button>
            ) : null}
          </div>
          {error ? <p className="text-sm text-expense sm:col-span-2">{error}</p> : null}
        </form>
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl tracking-tight">Aportes del mes</h2>
          <p className="text-sm text-muted">
            {monthEntries.length === 0
              ? "Todavía no cargaste nada"
              : `${monthEntries.length} aporte${monthEntries.length === 1 ? "" : "s"}`}
          </p>
        </div>
        <div className="grid gap-3">
          {monthEntries.length === 0 ? (
            <article className="glass rounded-3xl px-5 py-10 text-center text-muted">
              Anotá cuánto ahorraste en {formatMonth(month)} y dónde lo guardás.
            </article>
          ) : null}
          {monthEntries.map((entry) => (
            <article key={entry.id} className="glass flex flex-wrap items-center gap-3 rounded-3xl px-4 py-3">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: placeColor(entry.place ?? "pesos") }}
              />
              <span className="min-w-0 flex-1">
                <span className="block font-medium tabular-nums">{formatMoney(entry.amount)}</span>
                <span className="block truncate text-sm text-muted">
                  {placeLabel(entry.place ?? "pesos")}
                  {entry.note ? ` · ${entry.note}` : ""}
                </span>
              </span>
              <button type="button" onClick={() => startEdit(entry)} className="rounded-full border border-line px-3 py-1.5 text-sm">
                Editar
              </button>
              <button
                type="button"
                onClick={() => onDelete(entry.id)}
                className="rounded-full border border-line px-3 py-1.5 text-sm text-expense"
              >
                Eliminar
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

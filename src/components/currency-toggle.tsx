"use client";

import { useEffect, useState } from "react";
import { CURRENCIES, loadCurrency, setCurrency, type Currency } from "@/lib/money";

type CurrencyToggleProps = {
  onChange?: (currency: Currency) => void;
};

export function CurrencyToggle({ onChange }: CurrencyToggleProps) {
  const [currency, setLocal] = useState<Currency>("ARS");

  useEffect(() => {
    setLocal(loadCurrency());
  }, []);

  function choose(next: Currency) {
    setCurrency(next);
    setLocal(next);
    onChange?.(next);
  }

  return (
    <div className="inline-flex flex-wrap rounded-full border border-line bg-card p-1 shadow-[var(--shadow)]" role="group" aria-label="Moneda">
      {CURRENCIES.map(({ id, label, symbol }) => (
        <button
          key={id}
          type="button"
          aria-pressed={currency === id}
          onClick={() => choose(id)}
          className={`rounded-full px-3 py-1.5 text-sm font-medium ${
            currency === id ? "bg-ink text-paper" : "text-muted"
          }`}
        >
          <span aria-hidden="true">{symbol}</span> {label}
        </button>
      ))}
    </div>
  );
}

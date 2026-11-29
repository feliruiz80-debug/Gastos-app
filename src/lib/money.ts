import type { TxType } from "./types";

export type Currency = "ARS" | "USD" | "EUR";

export const CURRENCIES: { id: Currency; label: string; hint: string; symbol: string }[] = [
  { id: "ARS", label: "Pesos", hint: "ARS", symbol: "$" },
  { id: "USD", label: "Dólares", hint: "USD", symbol: "US$" },
  { id: "EUR", label: "Euros", hint: "EUR", symbol: "€" },
];

const STORAGE_KEY = "gastos-moneda";

const LOCALE: Record<Currency, string> = {
  ARS: "es-AR",
  USD: "en-US",
  EUR: "es-ES",
};

const SYMBOL: Record<Currency, string> = {
  ARS: "$",
  USD: "US$",
  EUR: "€",
};

let activeCurrency: Currency = "ARS";

const formatters = new Map<Currency, Intl.NumberFormat>();

function numberFormatter(currency: Currency): Intl.NumberFormat {
  let formatter = formatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALE[currency], {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    formatters.set(currency, formatter);
  }
  return formatter;
}

export function currencySymbol(currency: Currency = activeCurrency): string {
  return SYMBOL[currency];
}

const inputFormat = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function isCurrency(value: unknown): value is Currency {
  return value === "ARS" || value === "USD" || value === "EUR";
}

export function getCurrency(): Currency {
  return activeCurrency;
}

export function setCurrency(currency: Currency): void {
  activeCurrency = currency;
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, currency);
  } catch {
    /* la moneda igual aplica en esta visita */
  }
}

export function loadCurrency(): Currency {
  if (typeof localStorage === "undefined") return activeCurrency;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (isCurrency(raw)) {
      activeCurrency = raw;
      return raw;
    }
  } catch {
    /* queda el valor en memoria */
  }
  return activeCurrency;
}

export function formatMoney(value: number, currency: Currency = activeCurrency): string {
  return `${SYMBOL[currency]}\u00a0${numberFormatter(currency).format(value)}`;
}

export function formatSigned(type: TxType, amount: number, currency: Currency = activeCurrency): string {
  const formatted = formatMoney(amount, currency);
  return type === "expense" ? `−${formatted}` : `+${formatted}`;
}

export function amountToInput(value: number): string {
  return inputFormat.format(value);
}

/**
 * Acepta montos en formato argentino o simple:
 * 12500, 12.500, 12.500,50, 12,50, 12.5, 1.000.000
 */
export function parseAmount(input: string): number | null {
  const raw = input.trim().replace(/\s/g, "");
  if (!raw || !/^[\d.,]+$/.test(raw)) return null;

  const hasComma = raw.includes(",");
  const hasDot = raw.includes(".");
  let normalized: string;

  if (hasComma && hasDot) {
    const decimalSep = raw.lastIndexOf(",") > raw.lastIndexOf(".") ? "," : ".";
    const thousandsSep = decimalSep === "," ? "." : ",";
    const last = raw.lastIndexOf(decimalSep);
    const intPart = raw.slice(0, last).split(thousandsSep).join("");
    const frac = raw.slice(last + 1);
    if (!/^\d+$/.test(intPart) || !/^\d{1,2}$/.test(frac)) return null;
    normalized = `${intPart}.${frac}`;
  } else if (hasComma || hasDot) {
    const sep = hasComma ? "," : ".";
    const parts = raw.split(sep);
    if (parts.some((part) => part.length === 0)) return null;
    if (parts.length > 2) {
      if (!parts.slice(1).every((part) => part.length === 3)) return null;
      normalized = parts.join("");
    } else if (parts[1].length === 3) {
      normalized = parts.join("");
    } else if (parts[1].length <= 2) {
      normalized = `${parts[0]}.${parts[1]}`;
    } else {
      return null;
    }
  } else {
    normalized = raw;
  }

  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0 || value > 1_000_000_000_000) return null;
  return Math.round(value * 100) / 100;
}

/** Cantidad de acciones o cripto: 10, 0,25 o 0.004. */
export function parseUnits(input: string): number | null {
  const raw = input.trim().replace(/\s/g, "");
  if (!raw) return null;
  const normalized = raw.replace(",", ".");
  if (!/^\d+(\.\d{1,8})?$/.test(normalized)) return null;
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0 || value > 1_000_000_000) return null;
  return Math.round(value * 1e8) / 1e8;
}

export function parseBudget(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed || trimmed === "0") return 0;
  return parseAmount(trimmed);
}

export function parseSignedAmount(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed || trimmed === "0" || trimmed === "-0") return 0;
  const negative = trimmed.startsWith("-");
  const parsed = parseAmount(negative ? trimmed.slice(1) : trimmed);
  if (parsed === null) return null;
  return negative ? -parsed : parsed;
}

"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { formatMoney } from "@/lib/money";
import { withAlpha } from "@/lib/colors";

export type DonutSlice = {
  id: string;
  name: string;
  amount: number;
  color: string;
};

export type SummaryLine = {
  id: string;
  label: string;
  amount: number;
};

/** Resumen del mes (o período) por categoría. */
export type SlicePeriodSummary = {
  amount: number;
  lines: SummaryLine[];
};

type PreparedSlice = DonutSlice & {
  start: number;
  end: number;
  percent: number;
  mid: number;
};

type DonutChartProps = {
  slices: DonutSlice[];
  /** Movimientos del período por id de slice (categoría). */
  periodSummaries?: Record<string, SlicePeriodSummary>;
  /** Etiqueta del período, p. ej. "Este mes". */
  periodLabel?: string;
};

function polar(cx: number, cy: number, r: number, angleDeg: number): [number, number] {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

/** Arco abierto para stroke (anillo neumórfico). */
function arcPath(cx: number, cy: number, r: number, start: number, end: number): string {
  const sweep = Math.max(Math.min(end - start, 359.999), 0.001);
  const large = sweep > 180 ? 1 : 0;
  const [x1, y1] = polar(cx, cy, r, start);
  const [x2, y2] = polar(cx, cy, r, start + sweep);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
}

function prepareSlices(slices: DonutSlice[]): { total: number; prepared: PreparedSlice[] } {
  const total = slices.reduce((sum, slice) => sum + slice.amount, 0);
  if (total <= 0) return { total: 0, prepared: [] };

  const gap = slices.length > 1 ? 3.2 : 0;
  const usable = 360 - gap * slices.length;
  let cursor = 0;
  const prepared: PreparedSlice[] = [];

  for (const slice of slices) {
    const sweep = Math.max((slice.amount / total) * usable, 2);
    const start = cursor;
    const end = cursor + sweep;
    prepared.push({
      ...slice,
      start,
      end,
      mid: (start + end) / 2,
      percent: Math.round((slice.amount / total) * 100),
    });
    cursor += sweep + gap;
  }

  return { total, prepared };
}

const CX = 100;
const CY = 100;
const R = 62;
const STROKE = 22;

export function DonutChart({ slices, periodSummaries, periodLabel = "Este mes" }: DonutChartProps) {
  const uid = useId().replace(/:/g, "");
  const [ready, setReady] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { total, prepared } = useMemo(() => prepareSlices(slices), [slices]);
  const aria = prepared.map((s) => `${s.name} ${s.percent}%`).join(", ") || "Sin datos";
  const selected = prepared.find((slice) => slice.id === selectedId) ?? null;
  const selectedPeriod = selectedId ? periodSummaries?.[selectedId] : undefined;
  const summaryAmount = selectedPeriod?.amount ?? selected?.amount ?? 0;
  const summaryLines = selectedPeriod?.lines ?? [];
  const centerLabel = selected
    ? formatMoney(summaryAmount)
    : total > 0
      ? formatMoney(total)
      : "—";
  const centerHint = selected ? selected.name : periodLabel;

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  const selectSlice = (id: string) => {
    setSelectedId((current) => (current === id ? null : id));
    setActiveId(id);
  };

  return (
    <div className="donut-pro flex flex-col items-center gap-4">
      <div className={`neo-ring-scene ${ready ? "neo-ring-ready" : ""}`}>
        <div className="neo-ring-well" aria-hidden="true" />
        <div className="neo-ring-face">
          <svg viewBox="0 0 200 200" className="neo-ring-svg" role="img" aria-label={aria}>
            <defs>
              <filter id={`neo-soft-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="4" dy="6" stdDeviation="5" floodColor="rgba(26,35,48,0.18)" />
                <feDropShadow dx="-3" dy="-3" stdDeviation="4" floodColor="rgba(255,255,255,0.75)" />
              </filter>
            </defs>

            {/* Pista neumórfica */}
            <circle
              className="neo-ring-track-outer"
              cx={CX}
              cy={CY}
              r={R}
              fill="none"
              strokeWidth={STROKE + 6}
              strokeLinecap="round"
              opacity="0.95"
            />
            <circle
              className="neo-ring-track"
              cx={CX}
              cy={CY}
              r={R}
              fill="none"
              strokeWidth={STROKE}
              strokeLinecap="round"
            />

            {total <= 0 ? (
              <circle
                className="neo-ring-empty"
                cx={CX}
                cy={CY}
                r={R}
                fill="none"
                strokeWidth={STROKE - 4}
                strokeDasharray="6 10"
                strokeLinecap="round"
              />
            ) : (
              <g filter={`url(#neo-soft-${uid})`}>
                {prepared.map((slice) => {
                  const hot =
                    (activeId === null && selectedId === null) ||
                    activeId === slice.id ||
                    selectedId === slice.id;
                  return (
                    <path
                      key={slice.id}
                      className="donut-slice neo-ring-arc"
                      d={arcPath(CX, CY, R, slice.start, slice.end)}
                      fill="none"
                      stroke={slice.color}
                      strokeWidth={hot ? STROKE - 2 : STROKE - 6}
                      strokeLinecap="round"
                      opacity={hot ? 1 : 0.42}
                      role="button"
                      tabIndex={0}
                      aria-label={`${slice.name}, ${slice.percent}%, ${formatMoney(slice.amount)}. Tocá para ver el resumen del mes.`}
                      aria-pressed={selectedId === slice.id}
                      onPointerEnter={() => setActiveId(slice.id)}
                      onPointerLeave={() => setActiveId(null)}
                      onClick={() => selectSlice(slice.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          selectSlice(slice.id);
                        }
                      }}
                    />
                  );
                })}
              </g>
            )}

            {/* Highlight suave sobre el anillo */}
            <circle
              cx={CX}
              cy={CY}
              r={R}
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="2"
              strokeDasharray={`${Math.PI * R * 0.45} ${Math.PI * R * 1.55}`}
              strokeLinecap="round"
              transform={`rotate(-35 ${CX} ${CY})`}
              pointerEvents="none"
            />
          </svg>

          <div className="neo-ring-hub">
            <p className="neo-ring-hub-value tabular-nums">{centerLabel}</p>
            <p className="neo-ring-hub-hint truncate">{centerHint}</p>
          </div>
        </div>
      </div>

      {selected ? (
        <div
          className="donut-summary-card"
          role="dialog"
          aria-label={`Resumen del mes · ${selected.name}`}
          style={{
            borderColor: withAlpha(selected.color, 0.35),
            background: `linear-gradient(160deg, ${withAlpha(selected.color, 0.12)}, var(--glass-sheet, var(--card)))`,
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Resumen del mes</p>
              <h3 className="mt-1 flex items-center gap-2 font-display text-2xl tracking-tight">
                <span className="donut-swatch h-3 w-3" style={{ backgroundColor: selected.color }} />
                <span className="truncate">{selected.name}</span>
              </h3>
              <p className="mt-1 text-sm text-muted">{periodLabel}</p>
            </div>
            <button type="button" className="rounded-full px-2 py-1 text-sm text-muted" onClick={() => setSelectedId(null)}>
              Cerrar
            </button>
          </div>

          <p className="mt-4 font-display text-3xl tracking-tight tabular-nums">{formatMoney(summaryAmount)}</p>
          <p className="mt-1 text-sm text-muted">
            Monto del mes · {selected.percent}% del total
          </p>

          {summaryLines.length > 0 ? (
            <ul className="mt-4 max-h-48 space-y-2 overflow-y-auto border-t border-line/70 pt-3">
              {summaryLines.map((line) => (
                <li key={line.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate">{line.label}</span>
                  <span className="shrink-0 tabular-nums font-medium">{formatMoney(line.amount)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 border-t border-line/70 pt-3 text-sm text-muted">
              Sin movimientos este mes en esta categoría.
            </p>
          )}
        </div>
      ) : null}

      {slices.length === 0 ? (
        <p className="text-sm text-muted">Todavía no hay nada para graficar.</p>
      ) : (
        <div className="donut-chips flex max-w-lg flex-wrap items-center justify-center gap-2">
          {prepared.map((slice) => {
            const hot = activeId === slice.id || selectedId === slice.id;
            return (
              <button
                key={slice.id}
                type="button"
                className={`donut-chip ${hot ? "donut-chip-hot" : ""}`}
                style={{
                  borderColor: withAlpha(slice.color, hot ? 0.45 : 0.2),
                  background: withAlpha(slice.color, hot ? 0.18 : 0.08),
                }}
                aria-pressed={selectedId === slice.id}
                onPointerEnter={() => setActiveId(slice.id)}
                onPointerLeave={() => setActiveId(null)}
                onFocus={() => setActiveId(slice.id)}
                onBlur={() => setActiveId(null)}
                onClick={() => selectSlice(slice.id)}
              >
                <span className="donut-swatch" style={{ backgroundColor: slice.color }} />
                <span className="truncate">{slice.name}</span>
                <span className="tabular-nums font-medium text-muted">{slice.percent}%</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

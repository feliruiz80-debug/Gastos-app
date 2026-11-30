"use client";

export type AppTab = "home" | "fixed" | "savings" | "settings";

const TABS: { id: AppTab; label: string; icon: "home" | "fixed" | "savings" | "settings" }[] = [
  { id: "home", label: "Inicio", icon: "home" },
  { id: "fixed", label: "Fijos", icon: "fixed" },
  { id: "savings", label: "Ahorros", icon: "savings" },
  { id: "settings", label: "Ajustes", icon: "settings" },
];

export function BottomNav({ tab, onChange }: { tab: AppTab; onChange: (tab: AppTab) => void }) {
  const activeIndex = Math.max(
    0,
    TABS.findIndex((item) => item.id === tab),
  );

  return (
    <nav aria-label="Barra de tareas">
      {/* Celular: barra abajo */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="glass glass-strong pointer-events-auto relative grid w-full max-w-lg grid-cols-4 rounded-full p-1.5 shadow-[var(--shadow-nav)]">
          <span
            aria-hidden="true"
            className="nav-pill pointer-events-none absolute inset-y-1.5 left-1.5 z-0 w-[calc((100%-0.75rem)/4)]"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          >
            <span key={tab} className="nav-pill-face absolute inset-0 rounded-full bg-[#2563eb] shadow-[0_8px_22px_rgba(37,99,235,0.45)]" />
          </span>
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => onChange(item.id)}
                className={`relative z-10 flex h-11 w-full min-w-0 items-center justify-center rounded-full transition-colors duration-500 ${
                  active ? "gap-1 px-1.5 text-white" : "text-ink hover:bg-ink/8"
                }`}
              >
                <span
                  className={`inline-flex transition-transform duration-500 ease-[cubic-bezier(0.22,1.6,0.36,1)] ${
                    active ? "scale-110" : "scale-100"
                  }`}
                >
                  <TabIcon name={item.icon} />
                </span>
                <span
                  className={`overflow-hidden whitespace-nowrap text-[11px] font-semibold tracking-tight transition-[max-width,opacity,transform] duration-500 ease-[cubic-bezier(0.22,1.4,0.36,1)] ${
                    active ? "max-w-20 translate-x-0 opacity-100" : "max-w-0 -translate-x-2 opacity-0"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Web / desktop: barra al costado (más angosta) */}
      <div className="pointer-events-none fixed inset-y-0 left-0 z-30 hidden py-3 pl-2 md:flex">
        <div className="glass glass-strong pointer-events-auto flex h-full w-[4.5rem] flex-col rounded-[1.35rem] p-1.5 shadow-[var(--shadow-nav)]">
          <p className="px-0.5 pb-2 pt-1.5 text-center text-[9px] font-semibold tracking-[0.12em] text-muted uppercase">
            Menú
          </p>
          <div className="relative flex flex-col gap-0.5">
            <span
              aria-hidden="true"
              className="nav-pill pointer-events-none absolute inset-x-0 top-0 z-0 h-11"
              style={{ transform: `translateY(calc(${activeIndex} * (2.75rem + 0.125rem)))` }}
            >
              <span
                key={`side-${tab}`}
                className="nav-pill-face absolute inset-0 rounded-xl bg-[#2563eb] shadow-[0_6px_16px_rgba(37,99,235,0.4)]"
              />
            </span>
            {TABS.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={`side-${item.id}`}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => onChange(item.id)}
                  className={`relative z-10 flex h-11 w-full flex-col items-center justify-center gap-0.5 rounded-xl transition-colors duration-300 ${
                    active ? "text-white" : "text-ink hover:bg-ink/8"
                  }`}
                >
                  <TabIcon name={item.icon} size={18} />
                  <span className="text-[10px] font-semibold tracking-tight">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}

function TabIcon({ name, size = 22 }: { name: "home" | "fixed" | "savings" | "settings"; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 32 32", fill: "none", "aria-hidden": true as const };
  if (name === "home") {
    return (
      <svg {...common}>
        <path d="M5 14.2 16 5l11 9.2V27a1.4 1.4 0 0 1-1.4 1.4h-6.8v-8.2h-5.6v8.2H6.4A1.4 1.4 0 0 1 5 27V14.2Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "fixed") {
    return (
      <svg {...common}>
        <rect x="6" y="5" width="20" height="22" rx="3.2" stroke="currentColor" strokeWidth="2.2" />
        <path d="M6 11.5h20" stroke="currentColor" strokeWidth="2.2" />
        <path d="M11 5v4.2M21 5v4.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M11 17h6M11 21.5h10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "savings") {
    return (
      <svg {...common}>
        <path
          d="M8.5 12.5c0-3.7 3.4-6.5 7.5-6.5s7.5 2.8 7.5 6.5c0 2.2-1.2 4.1-3.1 5.3v5.7H11.6v-5.7c-1.9-1.2-3.1-3.1-3.1-5.3Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M13 24.5h6M14.2 27.2h3.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M16 9.2v2.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path
        d="M13.38 8.23 13.79 5.02h4.42l.41 3.21 2.8 1.62 2.98-1.26 2.22 3.84-2.58 1.95v3.24l2.58 1.95-2.22 3.84-2.98-1.26-2.8 1.62-.41 3.21h-4.42l-.41-3.21-2.8-1.62-2.98 1.26-2.22-3.84 2.58-1.95v-3.24L5.38 12.43l2.22-3.84 2.98 1.26 2.8-1.62Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="3.5" stroke="currentColor" strokeWidth="2.1" />
    </svg>
  );
}

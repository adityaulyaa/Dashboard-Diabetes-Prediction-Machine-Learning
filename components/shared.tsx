"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";

export const fmtInt = (n: number) => new Intl.NumberFormat("id-ID").format(Math.round(n));

export const fmtId = (n: number, decimals: number) =>
  n.toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

/** Angka mentah notebook, maksimal 6 desimal, tanpa nol berlebih. */
export const fmtNum = (n: number) =>
  n.toLocaleString("id-ID", { maximumFractionDigits: 6 });

export const fmtPct = (n: number, decimals = 2) => `${fmtId(n, decimals)}%`;

export function Count({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 900,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) {
      setN(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, reduce]);

  return (
    <span>
      {prefix}
      {decimals > 0 ? fmtId(n, decimals) : fmtInt(n)}
      {suffix}
    </span>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
}) {
  const id = useId();
  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex max-w-full flex-wrap gap-1 rounded-full bg-[var(--cb-well)] p-1"
    >
      {options.map((option) => {
        const active = value === option;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option)}
            className={`relative h-8 rounded-full px-3.5 text-[12.5px] font-semibold transition-colors ${
              active ? "text-[var(--cb-on-pill)]" : "text-[var(--cb-muted)] hover:text-[var(--cb-text)]"
            }`}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-full bg-[var(--cb-pill)]"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative z-10">{option}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Tutup panel"
            className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="cb-scroll relative z-10 h-full w-full max-w-[470px] overflow-y-auto p-6 shadow-2xl"
            style={{
              background: "var(--cb-float)",
              boxShadow: "var(--cb-shadow-pop), inset 0 0 0 1px var(--cb-line)",
            }}
            initial={{ x: 48 }}
            animate={{ x: 0 }}
            exit={{ x: 48 }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-extrabold tracking-tight">{title}</h3>
                {subtitle && (
                  <p className="mt-1 text-[12.5px] text-[var(--cb-muted)]">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                autoFocus
                onClick={onClose}
                aria-label="Tutup"
                className="cb-btn cb-btn-ghost cb-btn-sm shrink-0 px-2.5"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-5">{children}</div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Avatar({
  initials,
  hue,
  size = "size-8",
}: {
  initials: string;
  hue: number;
  size?: string;
}) {
  return (
    <span
      className={`cb-av ${size} text-[10.5px] ring-2 ring-[var(--cb-bg)]`}
      style={{ "--h": hue } as CSSProperties}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function PageHead({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-[11.5px] font-bold uppercase tracking-[.16em] text-[var(--cb-muted)]">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-[26px] font-extrabold leading-tight tracking-tight sm:text-[32px]">
          {title}
        </h1>
      </div>
      {children}
    </div>
  );
}

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={`cb-pane p-5 ${className}`}>{children}</section>;
}

export function PanelHead({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-[15px] font-bold tracking-tight">{title}</h2>
        {hint && <p className="mt-0.5 text-[12px] text-[var(--cb-muted)]">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <code className="inline-block rounded-lg bg-[var(--cb-well)] px-2 py-1 text-[11.5px] font-semibold">
      {children}
    </code>
  );
}

export function StatRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[var(--cb-line)] py-2 last:border-b-0">
      <span className="text-[12.5px] text-[var(--cb-muted)]">{label}</span>
      <span className="text-right text-[12.5px] font-bold">{value}</span>
    </div>
  );
}

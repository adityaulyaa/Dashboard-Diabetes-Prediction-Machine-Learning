"use client";

import { motion, useReducedMotion } from "motion/react";
import { Fragment, useState, type ReactNode } from "react";
import {
  CORR_LABELS,
  CORR_MATRIX,
  CORR_SHORT,
  METRIC_DEFS,
  METRIC_LABELS,
  MODELS,
  MODEL_ORDER,
  type ClassCount,
  type Confusion,
  type MetricKey,
  type ModelName,
} from "@/lib/ml-data";
import { Count, fmtId, fmtInt } from "@/components/shared";

export function Gauge({ score, label }: { score: number; label: string }) {
  const reduce = useReducedMotion();
  const r = 70;
  const c = Math.PI * r;
  const pct = Math.max(0, Math.min(1, score / 100));

  return (
    <div
      className="relative mx-auto w-full max-w-[250px]"
      role="img"
      aria-label={`${label}: ${fmtId(score, 2)} dari 100`}
    >
      <svg viewBox="0 0 180 102" className="w-full overflow-visible">
        <path
          d="M20 90 A70 70 0 0 1 160 90"
          fill="none"
          stroke="var(--cb-well)"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <motion.path
          d="M20 90 A70 70 0 0 1 160 90"
          fill="none"
          stroke="var(--cb-c1)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? c * (1 - pct) : c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <div className="text-[40px] font-extrabold leading-none tracking-tight">
          <Count value={score} decimals={2} />
        </div>
        <div className="mt-1 text-[10.5px] font-bold uppercase tracking-[.14em] opacity-70">
          {label}
        </div>
      </div>
    </div>
  );
}

const BAR_COLOR: Record<ModelName, string> = {
  "Random Forest": "var(--cb-c1)",
  "Decision Tree": "var(--cb-c3)",
  "Logistic Regression": "var(--cb-c4)",
};

export function MetricBars({
  metric,
  models = MODEL_ORDER,
}: {
  metric: MetricKey;
  models?: ModelName[];
}) {
  const [hover, setHover] = useState<ModelName | null>(null);
  const active = hover ? MODELS[hover] : null;

  return (
    <div className="relative">
      <div className="relative mt-6 h-[240px] pl-10">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <div
            key={t}
            className="absolute left-10 right-0 flex items-center"
            style={{ bottom: `${t * 100}%` }}
          >
            <span className="absolute -left-10 w-8 -translate-y-1/2 text-right text-[10.5px] text-[var(--cb-muted)]">
              {t.toFixed(2)}
            </span>
            <div
              className="h-px w-full"
              style={{ background: t === 0 ? "var(--cb-line-2)" : "var(--cb-line)" }}
            />
          </div>
        ))}

        <div className="absolute inset-y-0 left-10 right-0 flex items-end justify-around gap-4 px-2">
          {models.map((name) => {
            const value = MODELS[name].metrics[metric];
            const dim = hover !== null && hover !== name;
            return (
              <button
                key={name}
                type="button"
                aria-label={`${name}, ${METRIC_LABELS[metric]} ${value.toFixed(4)}`}
                onMouseEnter={() => setHover(name)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(name)}
                onBlur={() => setHover(null)}
                onClick={() => setHover((cur) => (cur === name ? null : name))}
                className="relative flex h-full flex-1 items-end justify-center rounded-t-xl"
              >
                <motion.span
                  className="relative block w-full max-w-[78px] rounded-t-[14px]"
                  style={{ background: BAR_COLOR[name] }}
                  initial={{ height: 0 }}
                  animate={{ height: `${value * 100}%`, opacity: dim ? 0.4 : 1 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                />
                {hover === name && (
                  <span className="cb-lens pointer-events-none absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {active && (
          <div
            className="cb-tip pointer-events-none absolute right-0 top-1 z-10 w-[196px] rounded-2xl p-3 text-[11.5px]"
            role="status"
          >
            <p className="mb-2 font-extrabold">{active.name}</p>
            {METRIC_DEFS.map((def) => (
              <div
                key={def.key}
                className={`flex items-center justify-between gap-2 py-[3px] ${
                  def.key === metric ? "font-extrabold" : "opacity-75"
                }`}
              >
                <span>{def.label}</span>
                <span>{active.metrics[def.key].toFixed(4)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-2 flex items-start justify-around gap-4 pl-10 px-2">
        {models.map((name) => (
          <div key={name} className="flex-1 text-center">
            <p className="text-[11.5px] font-semibold text-[var(--cb-muted)]">
              {MODELS[name].short}
            </p>
            <p className="text-[13px] font-extrabold">
              {MODELS[name].metrics[metric].toFixed(4)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function heatBucket(v: number) {
  const a = Math.abs(v);
  if (a >= 0.35) return 4;
  if (a >= 0.2) return 3;
  if (a >= 0.15) return 2;
  if (a >= 0.08) return 1;
  return 0;
}

export function CorrelationHeatmap() {
  const [cell, setCell] = useState<{ i: number; j: number } | null>(null);

  return (
    <div>
      <div className="cb-scroll overflow-x-auto pb-1">
        <div
          className="grid min-w-[264px] gap-1"
          style={{ gridTemplateColumns: "56px repeat(7, minmax(0, 1fr))" }}
        >
          <span aria-hidden="true" />
          {CORR_SHORT.map((label) => (
            <span
              key={label}
              className="pb-1 text-center text-[10px] font-semibold text-[var(--cb-muted)]"
            >
              {label}
            </span>
          ))}
          {CORR_MATRIX.map((row, i) => (
            <Fragment key={CORR_LABELS[i]}>
              <span className="flex items-center pr-1 text-[10.5px] font-semibold text-[var(--cb-muted)]">
                {CORR_SHORT[i]}
              </span>
              {row.map((v, j) => {
                const b = heatBucket(v);
                const selected = cell?.i === i && cell?.j === j;
                return (
                  <button
                    key={CORR_LABELS[j]}
                    type="button"
                    aria-label={`${CORR_LABELS[i]} dan ${CORR_LABELS[j]}: ${v}`}
                    onMouseEnter={() => setCell({ i, j })}
                    onMouseLeave={() => setCell(null)}
                    onFocus={() => setCell({ i, j })}
                    onBlur={() => setCell(null)}
                    onClick={() => setCell({ i, j })}
                    className={`aspect-square rounded-[9px] text-[9px] font-semibold transition sm:text-[10.5px] ${
                      selected ? "outline outline-2 outline-offset-2 outline-[var(--cb-text)]" : ""
                    }`}
                    style={{
                      background: `var(--cb-heat-${b})`,
                      color: `var(--cb-heat-ink-${b})`,
                    }}
                  >
                    {v.toFixed(2)}
                  </button>
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>

      <p
        className="mt-3 min-h-[20px] text-[12px] text-[var(--cb-muted)]"
        aria-live="polite"
      >
        {cell ? (
          <>
            <strong className="text-[var(--cb-text)]">{CORR_LABELS[cell.i]}</strong>
            {" ↔ "}
            <strong className="text-[var(--cb-text)]">{CORR_LABELS[cell.j]}</strong>
            {" = "}
            <strong className="text-[var(--cb-text)]">
              {CORR_MATRIX[cell.i][cell.j].toFixed(3)}
            </strong>
          </>
        ) : (
          "Arahkan kursor atau pilih sel untuk melihat pasangan fiturnya."
        )}
      </p>
    </div>
  );
}

export function ClassDonut({
  data,
  total,
  centerLabel = "Total bersih",
}: {
  data: readonly ClassCount[];
  total: number;
  centerLabel?: string;
}) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const colors = ["var(--cb-c1)", "var(--cb-c4)"];
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative size-[164px] shrink-0">
        <svg viewBox="0 0 140 140" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="70" cy="70" r={r} fill="none" stroke="var(--cb-well)" strokeWidth="16" />
          {data.map((d, i) => {
            const len = (d.value / total) * c;
            const dashOffset = -offset;
            offset += len;
            return (
              <motion.circle
                key={d.short}
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke={colors[i % colors.length]}
                strokeWidth="16"
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={dashOffset}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: i * 0.12 }}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <span className="text-[10.5px] font-semibold uppercase tracking-[.1em] text-[var(--cb-muted)]">
            {centerLabel}
          </span>
          <span className="text-[22px] font-extrabold leading-tight">{fmtInt(total)}</span>
        </div>
      </div>

      <ul className="w-full space-y-2.5">
        {data.map((d, i) => (
          <li
            key={d.short}
            className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[12.5px]"
          >
            <span className="flex items-center gap-2">
              <i
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: colors[i % colors.length] }}
              />
              {d.label}
            </span>
            <span className="font-bold">
              {fmtInt(d.value)}{" "}
              <span className="font-medium text-[var(--cb-muted)]">
                ({fmtId(d.pct, 2)}%)
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HBars({
  items,
  max,
  format = (v) => v.toFixed(4),
  highlight,
}: {
  items: readonly { label: string; value: number }[];
  max?: number;
  format?: (v: number) => string;
  highlight?: string;
}) {
  const top = max ?? Math.max(...items.map((item) => item.value), 1);
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div
          key={`${item.label}-${i}`}
          className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,2.2fr)_auto] items-center gap-3 text-[12.5px]"
        >
          <span className="truncate text-[var(--cb-muted)]" title={item.label}>
            {item.label}
          </span>
          <div className="h-2.5 overflow-hidden rounded-full bg-[var(--cb-well)]">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: highlight === item.label ? "var(--cb-c1)" : "var(--cb-c2)",
              }}
              initial={{ width: 0 }}
              animate={{ width: `${(item.value / top) * 100}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
          <span className="w-20 text-right font-bold">{format(item.value)}</span>
        </div>
      ))}
    </div>
  );
}

export function ConfusionMatrix({
  name,
  confusion,
}: {
  name: string;
  confusion: Confusion;
}) {
  const cells = [
    { label: "True Negative", value: confusion.tn, hot: false },
    { label: "False Positive", value: confusion.fp, hot: false },
    { label: "False Negative", value: confusion.fn, hot: true },
    { label: "True Positive", value: confusion.tp, hot: false },
  ];

  return (
    <div>
      <p className="mb-3 text-[13.5px] font-bold">{name}</p>
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: "auto minmax(0,1fr) minmax(0,1fr)" }}
      >
        <span aria-hidden="true" />
        <span className="text-center text-[10.5px] font-bold uppercase tracking-[.08em] text-[var(--cb-muted)]">
          Prediksi 0
        </span>
        <span className="text-center text-[10.5px] font-bold uppercase tracking-[.08em] text-[var(--cb-muted)]">
          Prediksi 1
        </span>

        <span className="flex items-center text-[10.5px] font-bold uppercase tracking-[.08em] text-[var(--cb-muted)]">
          Aktual 0
        </span>
        {[cells[0], cells[1]].map((cell) => (
          <MatrixCell key={cell.label} {...cell} />
        ))}

        <span className="flex items-center text-[10.5px] font-bold uppercase tracking-[.08em] text-[var(--cb-muted)]">
          Aktual 1
        </span>
        {[cells[2], cells[3]].map((cell) => (
          <MatrixCell key={cell.label} {...cell} />
        ))}
      </div>
    </div>
  );
}

function MatrixCell({
  label,
  value,
  hot,
}: {
  label: string;
  value: number;
  hot: boolean;
}) {
  return (
    <div
      className="rounded-[14px] px-3 py-2.5"
      style={{
        background: hot ? "var(--cb-down-soft)" : "var(--cb-well)",
        color: hot ? "var(--cb-down)" : "var(--cb-text)",
      }}
    >
      <div className="text-[18px] font-extrabold leading-tight">{fmtInt(value)}</div>
      <div className="mt-0.5 text-[10.5px] font-semibold opacity-80">{label}</div>
    </div>
  );
}

export function LegendDot({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--cb-muted)]">
      <i className="size-2.5 rounded-full" style={{ background: color }} />
      {children}
    </span>
  );
}

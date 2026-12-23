"use client";

import { BadgeCheck } from "lucide-react";
import { HBars } from "@/components/charts";
import { fmtInt, PageHead, Panel, PanelHead, Tag } from "@/components/shared";
import {
  BEST_MODEL,
  BEST_PARAMS_NOTE,
  MODEL_ORDER,
  MODELS,
  PARAM_GRIDS,
  TUNING,
} from "@/lib/ml-data";

const TUNING_FACTS = [
  { label: "Scoring", value: TUNING.scoring },
  { label: "Cross-validation", value: TUNING.cv },
  { label: "Refit", value: String(TUNING.refit) },
  { label: "n_jobs", value: String(TUNING.nJobs) },
  { label: "Total kombinasi", value: String(TUNING.totalCombos) },
  { label: "Total fits", value: String(TUNING.totalFits) },
];

export default function ModelsView() {
  return (
    <div>
      <PageHead eyebrow="Training & tuning" title="Model & Hyperparameter Tuning" />

      <Panel>
        <PanelHead
          title="Ringkasan GridSearchCV"
          hint="Tuning hanya dilakukan pada data training (67.302 baris); data testing tetap terpisah."
        />
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {TUNING_FACTS.map((fact) => (
            <div key={fact.label} className="rounded-[14px] bg-[var(--cb-well)] p-3.5">
              <p className="text-[10.5px] font-bold uppercase tracking-[.1em] text-[var(--cb-muted)]">
                {fact.label}
              </p>
              <p className="mt-1 break-words text-[12.5px] font-bold">{fact.value}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[12.5px] leading-relaxed text-[var(--cb-muted)]">
          {TUNING.note}
        </p>
      </Panel>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {MODEL_ORDER.map((name) => {
          const model = MODELS[name];
          const grid = PARAM_GRIDS[name];
          const isBest = name === BEST_MODEL;
          return (
            <article
              key={name}
              className="cb-pane flex flex-col p-5"
              style={
                isBest
                  ? { boxShadow: "inset 0 0 0 2px var(--cb-primary), var(--cb-shadow)" }
                  : undefined
              }
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[16px] font-extrabold tracking-tight">{name}</h2>
                {isBest && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--cb-up-soft)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--cb-up)]">
                    <BadgeCheck className="size-3.5" /> Terbaik
                  </span>
                )}
              </div>
              <p className="mt-1 text-[12px] leading-relaxed text-[var(--cb-muted)]">
                {model.role}
              </p>

              <div className="mt-4 rounded-[16px] bg-[var(--cb-well)] p-3.5">
                <p className="text-[10.5px] font-bold uppercase tracking-[.1em] text-[var(--cb-muted)]">
                  CV average_precision
                </p>
                <p className="mt-1 text-[26px] font-extrabold leading-none tracking-tight">
                  {model.cvAp.toFixed(6)}
                </p>
              </div>

              <div className="mt-4 space-y-1.5">
                <p className="text-[10.5px] font-bold uppercase tracking-[.1em] text-[var(--cb-muted)]">
                  Parameter grid · {grid.combos} kombinasi · {grid.fits} fits
                </p>
                {grid.grid.map((row) => (
                  <Tag key={row}>{row}</Tag>
                ))}
              </div>

              <div className="mt-4 space-y-1.5">
                <p className="text-[10.5px] font-bold uppercase tracking-[.1em] text-[var(--cb-muted)]">
                  Parameter terbaik yang terlihat
                </p>
                <Tag>
                  {model.bestParams.join(", ")}
                  {model.bestParamsPartial ? " …" : ""}
                </Tag>
                {model.bestParamsPartial && (
                  <p className="text-[11px] leading-snug text-[var(--cb-muted)]">
                    Sisa parameter terpotong di output notebook.
                  </p>
                )}
              </div>

              <div className="mt-4 space-y-1.5">
                <p className="text-[10.5px] font-bold uppercase tracking-[.1em] text-[var(--cb-muted)]">
                  Konfigurasi model
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {model.config.map((item) => (
                    <Tag key={item}>{item}</Tag>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-7">
          <PanelHead
            title="Peringkat CV average_precision"
            hint="Skor rata-rata 3-fold pada data training — bukan skor data test."
          />
          <HBars
            items={MODEL_ORDER.map((name) => ({
              label: name,
              value: MODELS[name].cvAp,
            }))}
            max={1}
            format={(v) => v.toFixed(6)}
            highlight={BEST_MODEL}
          />
        </Panel>

        <Panel className="flex flex-col justify-center lg:col-span-5">
          <PanelHead title="Kenapa average_precision?" />
          <p className="text-[12.5px] leading-relaxed text-[var(--cb-muted)]">
            Kelas diabetes hanya 8,82% dari data bersih. Average Precision merangkum
            kurva precision–recall sehingga lebih informatif untuk menilai kemampuan
            model menemukan kelas positif dibanding accuracy.
          </p>
          <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--cb-muted)]">
            {BEST_PARAMS_NOTE}
          </p>
        </Panel>
      </div>
    </div>
  );
}

"use client";

import { ArrowRight, Download } from "lucide-react";
import { useState } from "react";
import { ClassDonut, CorrelationHeatmap, Gauge, MetricBars } from "@/components/charts";
import {
  Count,
  fmtId,
  fmtInt,
  PageHead,
  Panel,
  PanelHead,
  Segmented,
} from "@/components/shared";
import {
  BEST_MODEL,
  DATASET,
  METRIC_DEFS,
  MODELS,
  type DashboardView,
  type MetricKey,
} from "@/lib/ml-data";

export default function OverviewView({
  onNavigate,
  onExport,
}: {
  onNavigate: (view: DashboardView) => void;
  onExport: () => void;
}) {
  const [metric, setMetric] = useState<MetricKey>("prAuc");
  const metricDef = METRIC_DEFS.find((def) => def.key === metric) ?? METRIC_DEFS[5];
  const best = MODELS[BEST_MODEL];

  return (
    <div>
      <PageHead eyebrow="Kelompok 9 · Dokumentasi Proyek" title="Ringkasan">
        <div className="flex flex-wrap gap-2">
          <button type="button" className="cb-btn cb-btn-sm" onClick={() => onNavigate("evaluation")}>
            Lihat evaluasi <ArrowRight className="size-3.5" />
          </button>
          <button type="button" className="cb-btn cb-btn-ink cb-btn-sm" onClick={onExport}>
            <Download className="size-3.5" /> Export CSV
          </button>
        </div>
      </PageHead>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <article className="cb-tile cb-sky p-4 sm:p-5">
          <p className="text-[10.5px] font-bold uppercase tracking-[.13em] opacity-75">
            Data bersih
          </p>
          <p className="mt-2 text-[26px] font-extrabold leading-none tracking-tight sm:text-[32px]">
            <Count value={DATASET.cleanRows} />
          </p>
          <p className="mt-2 text-[11.5px] leading-snug opacity-80">
            dari {fmtInt(DATASET.rawRows)} baris · {fmtInt(DATASET.duplicates)} duplikat dihapus
          </p>
        </article>

        <article className="cb-tile cb-mint p-4 sm:p-5">
          <p className="text-[10.5px] font-bold uppercase tracking-[.13em] opacity-75">
            Prevalensi diabetes
          </p>
          <p className="mt-2 text-[26px] font-extrabold leading-none tracking-tight sm:text-[32px]">
            <Count value={8.82} decimals={2} suffix="%" />
          </p>
          <p className="mt-2 text-[11.5px] leading-snug opacity-80">
            8.482 dari 96.146 data bersih
          </p>
        </article>

        <article className="cb-tile cb-lemon p-4 sm:p-5">
          <p className="text-[10.5px] font-bold uppercase tracking-[.13em] opacity-75">
            Model terbaik
          </p>
          <p className="mt-2 text-[22px] font-extrabold leading-tight tracking-tight sm:text-[26px]">
            {BEST_MODEL}
          </p>
          <p className="mt-2 text-[11.5px] leading-snug opacity-80">
            PR-AUC 0.8756 · recall 0.8880 · F1 0.6377
          </p>
        </article>

        <article className="cb-tile cb-coral p-4 sm:p-5">
          <p className="text-[10.5px] font-bold uppercase tracking-[.13em] opacity-75">
            PR-AUC terbaik
          </p>
          <p className="mt-2 text-[26px] font-extrabold leading-none tracking-tight sm:text-[32px]">
            <Count value={0.8756} decimals={4} />
          </p>
          <p className="mt-2 text-[11.5px] leading-snug opacity-80">
            metrik utama pada data test
          </p>
        </article>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <Panel className="cb-ocean flex flex-col p-5 lg:col-span-4">
          <p className="text-[10.5px] font-bold uppercase tracking-[.14em] opacity-70">
            Skor model terbaik
          </p>
          <h2 className="mt-1 text-lg font-bold">{BEST_MODEL}</h2>
          <div className="my-5">
            <Gauge score={best.metrics.prAuc * 100} label="PR-AUC × 100" />
          </div>
          <p className="text-[12.5px] leading-relaxed opacity-85">
            Dipilih dari tiga model berdasarkan PR-AUC, recall, dan F1-score pada data
            test yang tidak dipakai saat tuning.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("evaluation")}
            className="mt-4 inline-flex h-9 items-center gap-1.5 self-start rounded-full bg-white/15 px-3.5 text-[12.5px] font-semibold ring-1 ring-white/25 transition hover:bg-white/25"
          >
            Lihat evaluasi <ArrowRight className="size-3.5" />
          </button>
        </Panel>

        <Panel className="lg:col-span-8">
          <PanelHead
            title="Perbandingan metrik model"
            hint="Nilai pada data test (28.844 baris). Pilih metrik untuk mengganti batang."
            action={
              <Segmented
                label="Pilih metrik"
                options={METRIC_DEFS.map((def) => def.label)}
                value={metricDef.label}
                onChange={(label) => {
                  const found = METRIC_DEFS.find((def) => def.label === label);
                  if (found) setMetric(found.key);
                }}
              />
            }
          />
          <MetricBars metric={metric} />
          <p className="mt-3 text-[12px] text-[var(--cb-muted)]">{metricDef.tip}</p>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-7">
          <PanelHead
            title="Korelasi fitur dengan diabetes"
            hint="Pearson correlation pada data awal (100.000 baris)."
          />
          <CorrelationHeatmap />
        </Panel>

        <Panel className="lg:col-span-5">
          <PanelHead
            title="Distribusi kelas"
            hint="Setelah 3.854 duplikat identik dihapus."
          />
          <ClassDonut data={DATASET.targetClean} total={DATASET.cleanRows} />
          <p className="mt-4 text-[12px] leading-relaxed text-[var(--cb-muted)]">
            Sebelum pembersihan: 91.500 non-diabetes (91,5%) vs 8.500 diabetes (8,5%).
            Rasio timpang ini membuat accuracy saja menyesatkan, sehingga PR-AUC dipakai
            sebagai metrik utama.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-[14px] bg-[var(--cb-well)] p-3">
              <p className="text-[11px] text-[var(--cb-muted)]">Rasio kelas</p>
              <p className="mt-0.5 text-[17px] font-extrabold leading-tight">± 10,3 : 1</p>
              <p className="text-[11px] text-[var(--cb-muted)]">non-diabetes : diabetes</p>
            </div>
            <div className="rounded-[14px] bg-[var(--cb-well)] p-3">
              <p className="text-[11px] text-[var(--cb-muted)]">Baseline PR-AUC</p>
              <p className="mt-0.5 text-[17px] font-extrabold leading-tight">± 0,088</p>
              <p className="text-[11px] text-[var(--cb-muted)]">proporsi kelas positif</p>
            </div>
          </div>
        </Panel>
      </div>

      <p className="mt-4 text-[11.5px] text-[var(--cb-muted)]">
        Ringkasan angka: accuracy tertinggi {fmtId(best.metrics.accuracy, 4)} · recall{" "}
        {fmtId(best.metrics.recall, 4)} · precision {fmtId(best.metrics.precision, 4)}.
      </p>
    </div>
  );
}

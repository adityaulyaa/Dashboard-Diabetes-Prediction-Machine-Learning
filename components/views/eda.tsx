"use client";

import { CorrelationHeatmap, HBars } from "@/components/charts";
import { fmtId, fmtInt, PageHead, Panel, PanelHead } from "@/components/shared";
import {
  COMBO_RATES,
  EDA_INSIGHTS,
  NOTEBOOK_IMAGES,
  OUTLIERS,
  SMOKING_RATES,
} from "@/lib/ml-data";

function Insight({ children }: { children: string }) {
  return (
    <p className="text-[12.5px] leading-relaxed text-[var(--cb-muted)]">{children}</p>
  );
}

function Figure({ src, alt }: { src: string; alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="w-full rounded-[16px] border border-[var(--cb-line)] bg-white"
    />
  );
}

export default function EdaView() {
  const smokingItems = SMOKING_RATES.map((item) => ({
    label: item.label,
    value: item.value,
  }));
  const comboItems = COMBO_RATES.map((item) => ({
    label: item.short,
    value: item.value,
  }));

  return (
    <div>
      <PageHead eyebrow="Eksplorasi data" title="Exploratory Data Analysis" />

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-7">
          <PanelHead
            title="Distribusi fitur numerik"
            hint="Histogram 30 bin dari notebook untuk age, BMI, HbA1c, dan glukosa darah."
          />
          <Figure
            src={NOTEBOOK_IMAGES.numericDistributions}
            alt="Empat histogram: distribusi age, BMI, HbA1c_level, dan blood_glucose_level."
          />
        </Panel>
        <Panel className="flex flex-col justify-center lg:col-span-5">
          <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[.13em] text-[var(--cb-muted)]">
            Insight
          </p>
          <Insight>{EDA_INSIGHTS.histogram}</Insight>
          <div className="mt-4 grid grid-cols-2 gap-2.5 text-[12px]">
            <div className="rounded-[14px] bg-[var(--cb-well)] p-3">
              <p className="text-[var(--cb-muted)]">Usia</p>
              <p className="mt-0.5 font-bold">0,08 – 80 tahun</p>
              <p className="text-[var(--cb-muted)]">median 43</p>
            </div>
            <div className="rounded-[14px] bg-[var(--cb-well)] p-3">
              <p className="text-[var(--cb-muted)]">BMI</p>
              <p className="mt-0.5 font-bold">10,01 – 95,69</p>
              <p className="text-[var(--cb-muted)]">median 27,32</p>
            </div>
            <div className="rounded-[14px] bg-[var(--cb-well)] p-3">
              <p className="text-[var(--cb-muted)]">HbA1c</p>
              <p className="mt-0.5 font-bold">3,5 – 9,0</p>
              <p className="text-[var(--cb-muted)]">median 5,8</p>
            </div>
            <div className="rounded-[14px] bg-[var(--cb-well)] p-3">
              <p className="text-[var(--cb-muted)]">Glukosa darah</p>
              <p className="mt-0.5 font-bold">80 – 300</p>
              <p className="text-[var(--cb-muted)]">median 140</p>
            </div>
          </div>
        </Panel>

        <Panel className="lg:col-span-7">
          <PanelHead
            title="Perbandingan fitur numerik per kelas"
            hint="Boxplot diabetes (1) vs non-diabetes (0)."
          />
          <Figure
            src={NOTEBOOK_IMAGES.boxplots}
            alt="Boxplot age, BMI, HbA1c_level, dan blood_glucose_level yang dipisah berdasarkan kelas diabetes."
          />
        </Panel>
        <Panel className="flex flex-col justify-center lg:col-span-5">
          <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[.13em] text-[var(--cb-muted)]">
            Insight
          </p>
          <Insight>{EDA_INSIGHTS.boxplot}</Insight>
        </Panel>
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-7">
          <PanelHead
            title="Identifikasi outlier — metode IQR"
            hint="Batas bawah = Q1 − 1,5×IQR; batas atas = Q3 + 1,5×IQR."
          />
          <div className="cb-scroll overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[var(--cb-line)] text-[10.5px] uppercase tracking-[.1em] text-[var(--cb-muted)]">
                  <th className="px-2 py-2 font-bold">Fitur</th>
                  <th className="px-2 py-2 text-right font-bold">Batas bawah</th>
                  <th className="px-2 py-2 text-right font-bold">Batas atas</th>
                  <th className="px-2 py-2 text-right font-bold">Jumlah</th>
                  <th className="px-2 py-2 text-right font-bold">Persentase</th>
                </tr>
              </thead>
              <tbody>
                {OUTLIERS.map((row) => (
                  <tr key={row.feature} className="border-b border-[var(--cb-line)] last:border-b-0">
                    <td className="px-2 py-3 font-bold">{row.feature}</td>
                    <td className="px-2 py-3 text-right text-[var(--cb-muted)]">
                      {fmtId(row.lower, 1)}
                    </td>
                    <td className="px-2 py-3 text-right text-[var(--cb-muted)]">
                      {fmtId(row.upper, 1)}
                    </td>
                    <td className="px-2 py-3 text-right font-semibold">{fmtInt(row.count)}</td>
                    <td className="px-2 py-3 text-right">{fmtId(row.pct, 2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12px] text-[var(--cb-muted)]">
            Outlier dihitung pada 100.000 baris awal.
          </p>
        </Panel>
        <Panel className="flex flex-col justify-center lg:col-span-5">
          <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[.13em] text-[var(--cb-muted)]">
            Keputusan
          </p>
          <Insight>{EDA_INSIGHTS.outliers}</Insight>
        </Panel>
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-7">
          <PanelHead
            title="Correlation matrix"
            hint="7 variabel numerik pada data awal. Arahkan kursor ke sel untuk detail."
          />
          <CorrelationHeatmap />
        </Panel>
        <Panel className="flex flex-col justify-center lg:col-span-5">
          <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[.13em] text-[var(--cb-muted)]">
            Insight
          </p>
          <Insight>{EDA_INSIGHTS.correlation}</Insight>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHead
            title="Persentase diabetes per riwayat merokok"
            hint="Proporsi baris diabetes (1) di dalam kategori smoking_history."
          />
          <HBars
            items={smokingItems}
            max={20}
            format={(v) => `${fmtId(v, 2)}%`}
            highlight="former"
          />
        </Panel>
        <Panel>
          <PanelHead
            title="Persentase diabetes per kondisi kesehatan"
            hint="Format label: hypertension / heart_disease (0 = tidak, 1 = ya)."
          />
          <HBars
            items={comboItems}
            max={45}
            format={(v) => `${fmtId(v, 2)}%`}
            highlight="1 / 1"
          />
        </Panel>
      </div>
      <p className="mt-4 rounded-2xl bg-[var(--cb-well)] p-4 text-[12.5px] leading-relaxed text-[var(--cb-muted)]">
        {EDA_INSIGHTS.categories}
      </p>
    </div>
  );
}

"use client";

import { PageHead, Panel, PanelHead, Tag } from "@/components/shared";
import {
  DATASET,
  MODEL_ORDER,
  MODELS,
  PREPROCESSING,
  PROJECT,
} from "@/lib/ml-data";

const LIBRARIES = ["pandas", "numpy", "matplotlib", "seaborn", "scikit-learn"];

const FLOW_STEPS = [
  {
    title: "Numerik → Logistic Regression",
    steps: PREPROCESSING.numericLR,
    note: "StandardScaler dipakai karena Logistic Regression sensitif terhadap skala fitur.",
  },
  {
    title: "Numerik → Decision Tree & Random Forest",
    steps: PREPROCESSING.numericTree,
    note: "Tanpa scaling: model berbasis pohon tidak terpengaruh skala fitur.",
  },
  {
    title: "Kategorikal → semua model",
    steps: PREPROCESSING.categorical,
    note: "One-hot encoding mengubah tiap kategori menjadi kolom biner; kategori tak dikenal diabaikan.",
  },
];

export default function PreprocessingView() {
  return (
    <div>
      <PageHead eyebrow="Persiapan fitur" title="Preprocessing & Pipeline" />

      <div className="grid gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-7">
          <PanelHead
            title="Fitur yang digunakan"
            hint="Target: diabetes (0 = tidak, 1 = ya). Total 8 fitur masuk ke model."
          />
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[.1em] text-[var(--cb-muted)]">
                Numerik · 6 fitur
              </p>
              <div className="flex flex-wrap gap-2">
                {DATASET.numericFeatures.map((feature) => (
                  <Tag key={feature}>{feature}</Tag>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[.1em] text-[var(--cb-muted)]">
                Kategorikal · 2 fitur
              </p>
              <div className="flex flex-wrap gap-2">
                {DATASET.categoricalFeatures.map((feature) => (
                  <Tag key={feature}>{feature}</Tag>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[.1em] text-[var(--cb-muted)]">
                Target
              </p>
              <Tag>{DATASET.target}</Tag>
            </div>
          </div>
        </Panel>

        <Panel className="lg:col-span-5">
          <PanelHead title="Library & setup" hint="Seluruh eksperimen dijalankan di notebook Python." />
          <div className="flex flex-wrap gap-2">
            {LIBRARIES.map((lib) => (
              <Tag key={lib}>{lib}</Tag>
            ))}
          </div>
          <div className="mt-4 space-y-2 text-[12.5px]">
            <div className="flex items-center justify-between rounded-[14px] bg-[var(--cb-well)] px-3.5 py-2.5">
              <span className="text-[var(--cb-muted)]">RANDOM_STATE</span>
              <span className="font-bold">{PROJECT.randomState}</span>
            </div>
            <div className="flex items-center justify-between rounded-[14px] bg-[var(--cb-well)] px-3.5 py-2.5">
              <span className="text-[var(--cb-muted)]">Cross-validation</span>
              <span className="font-bold">Stratified 3-fold</span>
            </div>
          </div>
        </Panel>
      </div>

      <Panel className="mt-4">
        <PanelHead
          title="Alur preprocessing di dalam Pipeline"
          hint="ColumnTransformer merakit jalur numerik dan kategorikal; semua langkah di-fit hanya pada data training."
        />
        <div className="grid gap-3 lg:grid-cols-3">
          {FLOW_STEPS.map((step, index) => (
            <div key={step.title} className="rounded-[18px] bg-[var(--cb-well)] p-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--cb-pill)] text-[11px] font-extrabold text-[var(--cb-on-pill)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-[13px] font-bold leading-tight">{step.title}</h3>
              </div>
              <ol className="mt-3 space-y-2">
                {step.steps.map((code, i) => (
                  <li key={code} className="flex items-start gap-2">
                    <span className="mt-0.5 w-3 shrink-0 text-[11px] font-bold text-[var(--cb-muted)]">
                      {i + 1}.
                    </span>
                    <Tag>{code}</Tag>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-[12px] leading-relaxed text-[var(--cb-muted)]">
                {step.note}
              </p>
            </div>
          ))}
        </div>
      </Panel>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-12">
        <section className="cb-pane cb-callout p-5 lg:col-span-7">
          <p className="text-[10.5px] font-bold uppercase tracking-[.14em] opacity-70">
            Pencegahan data leakage
          </p>
          <h2 className="mt-1.5 text-[17px] font-bold">Preprocessing masuk ke Pipeline</h2>
          <p className="mt-2 text-[12.5px] leading-relaxed opacity-90">
            {PREPROCESSING.leakageNote}
          </p>
        </section>

        <Panel className="lg:col-span-5">
          <PanelHead
            title="Penanganan class imbalance"
            hint="Bobot kelas saat training, bukan mengubah data testing."
          />
          <div className="space-y-2">
            {MODEL_ORDER.map((name) => (
              <div
                key={name}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-[var(--cb-well)] px-3.5 py-2.5 text-[12.5px]"
              >
                <span className="font-semibold">{name}</span>
                <Tag>{MODELS[name].classWeight}</Tag>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-[var(--cb-muted)]">
            {PREPROCESSING.imbalanceNote}
          </p>
        </Panel>
      </div>
    </div>
  );
}

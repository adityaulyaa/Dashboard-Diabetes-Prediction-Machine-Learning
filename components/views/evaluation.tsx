"use client";

import { useState } from "react";
import { ConfusionMatrix, HBars } from "@/components/charts";
import {
  fmtId,
  fmtInt,
  PageHead,
  Panel,
  PanelHead,
  Segmented,
  Sheet,
  StatRow,
  Tag,
} from "@/components/shared";
import {
  BEST_MODEL,
  BEST_PARAMS_NOTE,
  DATASET,
  METRIC_DEFS,
  MODEL_ORDER,
  MODELS,
  NOTEBOOK_IMAGES,
  type ModelName,
} from "@/lib/ml-data";

const MODES = ["Metrik", "Confusion Matrix", "Kurva ROC/PR"] as const;
type Mode = (typeof MODES)[number];

function ModelSheetBody({ name }: { name: ModelName }) {
  const model = MODELS[name];
  return (
    <div className="space-y-4">
      <p className="rounded-2xl bg-[var(--cb-well)] p-4 text-[12.5px] leading-relaxed text-[var(--cb-muted)]">
        {model.role}
      </p>

      <div className="rounded-2xl bg-[var(--cb-well)] p-4">
        <p className="mb-1 text-[10.5px] font-bold uppercase tracking-[.12em] text-[var(--cb-muted)]">
          Metrik data test
        </p>
        {METRIC_DEFS.map((def) => (
          <StatRow
            key={def.key}
            label={def.label}
            value={model.metrics[def.key].toFixed(4)}
          />
        ))}
        <StatRow label="CV average_precision" value={model.cvAp.toFixed(6)} />
      </div>

      <div className="rounded-2xl bg-[var(--cb-well)] p-4">
        <p className="mb-1 text-[10.5px] font-bold uppercase tracking-[.12em] text-[var(--cb-muted)]">
          Confusion matrix
        </p>
        <StatRow label="True Negative" value={fmtInt(model.confusion.tn)} />
        <StatRow label="False Positive" value={fmtInt(model.confusion.fp)} />
        <StatRow label="False Negative" value={fmtInt(model.confusion.fn)} />
        <StatRow label="True Positive" value={fmtInt(model.confusion.tp)} />
      </div>

      <div>
        <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[.12em] text-[var(--cb-muted)]">
          Parameter terbaik yang terlihat
        </p>
        <Tag>
          {model.bestParams.join(", ")}
          {model.bestParamsPartial ? " …" : ""}
        </Tag>
        {model.bestParamsPartial && (
          <p className="mt-2 text-[12px] leading-relaxed text-[var(--cb-muted)]">
            {BEST_PARAMS_NOTE}
          </p>
        )}
      </div>

      <div>
        <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[.12em] text-[var(--cb-muted)]">
          Konfigurasi
        </p>
        <div className="flex flex-wrap gap-1.5">
          {model.config.map((item) => (
            <Tag key={item}>{item}</Tag>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function EvaluationView() {
  const [mode, setMode] = useState<Mode>("Metrik");
  const [selected, setSelected] = useState<ModelName | null>(null);

  const bestPerMetric = Object.fromEntries(
    METRIC_DEFS.map((def) => [
      def.key,
      Math.max(...MODEL_ORDER.map((name) => MODELS[name].metrics[def.key])),
    ]),
  );

  return (
    <div>
      <PageHead eyebrow="Data test · 28.844 baris" title="Evaluasi Model">
        <Segmented
          label="Tampilan evaluasi"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
      </PageHead>

      {mode === "Metrik" && (
        <div className="space-y-4">
          <Panel>
            <PanelHead
              title="Perbandingan metrik pada data test"
              hint="Klik baris untuk melihat detail model. Nilai terbaik tiap kolom dicetak tebal."
            />
            <div className="cb-scroll overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[var(--cb-line)] text-[10.5px] uppercase tracking-[.08em] text-[var(--cb-muted)]">
                    <th className="px-2 py-2 font-bold">Model</th>
                    {METRIC_DEFS.map((def) => (
                      <th key={def.key} className="px-2 py-2 text-right font-bold">
                        {def.label}
                        {def.key === "prAuc" && (
                          <span className="ml-1.5 rounded-full bg-[var(--cb-primary-soft)] px-2 py-0.5 text-[9.5px] normal-case tracking-normal text-[var(--cb-primary-ink)]">
                            utama
                          </span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MODEL_ORDER.map((name) => (
                    <tr
                      key={name}
                      className="cb-row cursor-pointer border-b border-[var(--cb-line)] last:border-b-0"
                      onClick={() => setSelected(name)}
                    >
                      <td className="px-2 py-3">
                        <span className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Detail model ${name}`}
                            onClick={() => setSelected(name)}
                            className="font-bold underline-offset-4 hover:underline"
                          >
                            {name}
                          </button>
                          {name === BEST_MODEL && (
                            <span className="rounded-full bg-[var(--cb-up-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--cb-up)]">
                              Terbaik
                            </span>
                          )}
                        </span>
                      </td>
                      {METRIC_DEFS.map((def) => {
                        const value = MODELS[name].metrics[def.key];
                        const isBest = value === bestPerMetric[def.key];
                        return (
                          <td
                            key={def.key}
                            className="px-2 py-3 text-right"
                            style={
                              def.key === "prAuc" && isBest
                                ? { color: "var(--cb-up)" }
                                : undefined
                            }
                          >
                            <span
                              className={
                                isBest ? "font-extrabold" : "font-medium text-[var(--cb-muted)]"
                              }
                            >
                              {value.toFixed(4)}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-[var(--cb-muted)]">
              PR-AUC dipilih sebagai metrik utama karena distribusi kelas tidak seimbang.
              Accuracy ketiga model di atas 0,88, tetapi precision hanya sekitar 0,42–0,50.
            </p>
          </Panel>

          <div className="grid gap-4 lg:grid-cols-12">
            <Panel className="lg:col-span-7">
              <PanelHead
                title="PR-AUC per model"
                hint="Semakin tinggi semakin baik; batas atas 1,00."
              />
              <HBars
                items={MODEL_ORDER.map((name) => ({
                  label: name,
                  value: MODELS[name].metrics.prAuc,
                }))}
                max={1}
                format={(v) => v.toFixed(4)}
                highlight={BEST_MODEL}
              />
            </Panel>
            <Panel className="flex flex-col justify-center lg:col-span-5">
              <PanelHead title="Temuan utama" />
              <ul className="space-y-2 text-[12.5px] leading-relaxed text-[var(--cb-muted)]">
                <li>
                  <strong className="text-[var(--cb-text)]">Random Forest</strong> unggul
                  tipis di semua metrik: PR-AUC 0.8756 vs Decision Tree 0.8689.
                </li>
                <li>
                  Recall tinggi (0.88–0.89) berarti sebagian besar kasus diabetes
                  tertangkap, dengan konsekuensi precision sekitar 0,50.
                </li>
                <li>
                  Selisih Logistic Regression terhadap kedua model pohon terlihat jelas
                  pada PR-AUC: 0.8148 vs 0.8689–0.8756.
                </li>
              </ul>
            </Panel>
          </div>
        </div>
      )}

      {mode === "Confusion Matrix" && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-3">
            {MODEL_ORDER.map((name) => (
              <Panel key={name}>
                <ConfusionMatrix
                  name={name}
                  confusion={MODELS[name].confusion}
                />
                <p className="mt-3 text-[11.5px] text-[var(--cb-muted)]">
                  {fmtInt(MODELS[name].confusion.tp + MODELS[name].confusion.fn)} kasus
                  diabetes aktual · {fmtInt(MODELS[name].confusion.fp)} false positive
                </p>
              </Panel>
            ))}
          </div>
          <Panel>
            <PanelHead
              title="Cara membaca"
              hint="Baris = kelas aktual, kolom = hasil prediksi model pada threshold default 0,5."
            />
            <div className="grid gap-3 text-[12.5px] leading-relaxed text-[var(--cb-muted)] md:grid-cols-3">
              <p>
                <strong className="text-[var(--cb-text)]">False Negative</strong> adalah
                kasus diabetes yang diprediksi non-diabetes. Random Forest memiliki
                FN terkecil, yaitu {fmtInt(MODELS["Random Forest"].confusion.fn)} dari{" "}
                {fmtInt(DATASET.split.testPositive)} kasus diabetes.
              </p>
              <p>
                <strong className="text-[var(--cb-text)]">False Positive</strong> adalah
                non-diabetes yang diprediksi diabetes. Random Forest juga mencatat FP
                terkecil, {fmtInt(MODELS["Random Forest"].confusion.fp)} dari{" "}
                {fmtInt(DATASET.split.testNegative)} kasus non-diabetes.
              </p>
              <p>
                Trade-off ini muncul karena <Tag>class_weight</Tag> memberi bobot lebih
                besar pada kelas minoritas, sehingga model lebih agresif mendeteksi
                diabetes dan recall naik.
              </p>
            </div>
          </Panel>
        </div>
      )}

      {mode === "Kurva ROC/PR" && (
        <div className="grid items-start gap-4 lg:grid-cols-12">
          <Panel className="lg:col-span-8">
            <PanelHead
              title="Kurva ROC dan Precision–Recall"
              hint="Gambar asli dari output notebook (data test, 28.844 baris)."
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={NOTEBOOK_IMAGES.rocPrCurves}
              alt="Dua panel kurva: ROC curves dan Precision-Recall curves untuk Logistic Regression, Decision Tree, dan Random Forest."
              loading="lazy"
              className="w-full rounded-[16px] border border-[var(--cb-line)] bg-white"
            />
          </Panel>
          <Panel className="flex flex-col justify-center lg:col-span-4">
            <PanelHead title="Insight" />
            <ul className="space-y-3 text-[12.5px] leading-relaxed text-[var(--cb-muted)]">
              <li>
                ROC-AUC Random Forest {fmtId(MODELS["Random Forest"].metrics.rocAuc, 4)},
                Decision Tree {fmtId(MODELS["Decision Tree"].metrics.rocAuc, 4)}, dan
                Logistic Regression {fmtId(MODELS["Logistic Regression"].metrics.rocAuc, 4)}.
              </li>
              <li>
                PR-AUC Random Forest {fmtId(MODELS["Random Forest"].metrics.prAuc, 4)},
                jauh di atas garis dasar proporsi kelas positif sekitar 0,088.
              </li>
              <li>
                Kurva precision–recall lebih informatif daripada ROC saat kelas timpang
                seperti pada dataset ini.
              </li>
              <li>
                Semua metrik berbasis prediksi kelas memakai threshold default 0,5;
                threshold optimal belum dieksplorasi.
              </li>
            </ul>
          </Panel>
        </div>
      )}

      <Sheet
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ?? ""}
        subtitle="Detail performa pada data test"
      >
        {selected && <ModelSheetBody name={selected} />}
      </Sheet>
    </div>
  );
}

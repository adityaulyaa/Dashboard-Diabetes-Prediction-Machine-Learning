"use client";

import { ShieldExclamationPoint } from "lucide-react";
import { Avatar, PageHead, Panel, PanelHead } from "@/components/shared";
import {
  BEST_MODEL,
  CONCLUSION_PARAGRAPHS,
  LIMITATIONS,
  MEMBERS,
  MODELS,
  NOTE_CATATAN,
  REFERENCES,
} from "@/lib/ml-data";

export default function ConclusionView() {
  const best = MODELS[BEST_MODEL];
  const headline = [
    { label: "PR-AUC", value: best.metrics.prAuc.toFixed(4) },
    { label: "Recall", value: best.metrics.recall.toFixed(4) },
    { label: "F1-score", value: best.metrics.f1.toFixed(4) },
  ];

  return (
    <div>
      <PageHead eyebrow="Penutup" title="Kesimpulan & Tim" />

      <section className="cb-pane cb-callout p-6">
        <p className="text-[10.5px] font-bold uppercase tracking-[.14em] opacity-70">
          Model terbaik
        </p>
        <h2 className="mt-1 text-[26px] font-extrabold tracking-tight">
          {BEST_MODEL}
        </h2>
        <div className="mt-5 grid grid-cols-3 gap-3">
          {headline.map((item) => (
            <div
              key={item.label}
              className="rounded-[16px] bg-white/10 p-3.5 ring-1 ring-white/15"
            >
              <p className="text-[10.5px] font-bold uppercase tracking-[.12em] opacity-75">
                {item.label}
              </p>
              <p className="mt-1 text-[22px] font-extrabold leading-none tracking-tight">
                {item.value}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[12.5px] leading-relaxed opacity-85">
          Dipilih berdasarkan PR-AUC tertinggi pada data test, dengan recall dan F1-score
          sebagai pertimbangan tambahan.
        </p>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-7">
          <PanelHead title="Ringkasan kesimpulan" />
          <div className="space-y-3">
            {CONCLUSION_PARAGRAPHS.map((paragraph) => (
              <p
                key={paragraph}
                className="text-[13px] leading-relaxed text-[var(--cb-muted)]"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </Panel>

        <Panel className="lg:col-span-5">
          <PanelHead
            title="Keterbatasan"
            hint="Ditulis eksplisit di bagian kesimpulan notebook."
          />
          <ol className="space-y-3">
            {LIMITATIONS.map((item, index) => (
              <li key={item} className="flex gap-2.5 text-[12.5px] leading-relaxed">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[var(--cb-well)] text-[10.5px] font-extrabold text-[var(--cb-muted)]">
                  {index + 1}
                </span>
                <span className="text-[var(--cb-muted)]">{item}</span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHead title="Tim penyusun — Kelompok 9" hint="5 anggota" />
          <ul className="space-y-2.5">
            {MEMBERS.map((member) => (
              <li key={member.nim} className="flex items-center gap-3">
                <Avatar initials={member.initials} hue={member.hue} size="size-9" />
                <div className="min-w-0">
                  <p className="text-[12.5px] font-bold leading-tight">{member.name}</p>
                  <p className="text-[11.5px] text-[var(--cb-muted)]">NIM {member.nim}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel>
            <PanelHead title="Referensi" />
            <ul className="space-y-2.5">
              {REFERENCES.map((ref) => (
                <li key={ref.url}>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-4 transition hover:text-[var(--cb-primary-ink)]"
                  >
                    {ref.label}
                  </a>
                </li>
              ))}
            </ul>
          </Panel>

          <section className="cb-pane flex items-start gap-3 p-4">
            <ShieldExclamationPoint className="mt-0.5 size-5 shrink-0 text-[var(--cb-warn)]" />
            <p className="text-[12px] leading-relaxed text-[var(--cb-muted)]">
              <strong className="text-[var(--cb-text)]">Bukan acuan diagnosis medis.</strong>{" "}
              Hasil eksperimen ini hanya menunjukkan performa model pada dataset publik
              yang digunakan dan belum tentu berlaku untuk populasi lain.
            </p>
          </section>
        </div>
      </div>

      <p className="mt-4 rounded-2xl bg-[var(--cb-well)] p-4 text-[12px] leading-relaxed text-[var(--cb-muted)]">
        <strong className="text-[var(--cb-text)]">Catatan editorial dashboard:</strong>{" "}
        {NOTE_CATATAN}
      </p>
    </div>
  );
}

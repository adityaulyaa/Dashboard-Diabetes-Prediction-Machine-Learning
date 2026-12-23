"use client";

import { Download } from "lucide-react";
import { PageHead, Panel, PanelHead, Segmented, StatRow, Tag } from "@/components/shared";
import { PROJECT } from "@/lib/ml-data";

export type Theme = "light" | "dark";
export type Palette = "mono" | "pastel" | "ocean" | "sage";

const THEME_OPTIONS = ["Terang", "Gelap"] as const;

const PALETTES: {
  id: Palette;
  name: string;
  desc: string;
  swatches: string[];
}[] = [
  {
    id: "mono",
    name: "Mono",
    desc: "Netral hitam–putih",
    swatches: ["#121212", "#b4b4af", "#e2e2de"],
  },
  {
    id: "pastel",
    name: "Pastel",
    desc: "Biru, mint, coral",
    swatches: ["#2a6f9a", "#a7e1ca", "#f6b4a3"],
  },
  {
    id: "ocean",
    name: "Ocean",
    desc: "Biru laut dalam",
    swatches: ["#173f5f", "#9fcbef", "#9fdce0"],
  },
  {
    id: "sage",
    name: "Sage",
    desc: "Hijau earthy",
    swatches: ["#2f6b4f", "#bfe0c4", "#ece2a8"],
  },
];

export default function AppearanceView({
  theme,
  palette,
  onTheme,
  onPalette,
  onExport,
}: {
  theme: Theme;
  palette: Palette;
  onTheme: (theme: Theme) => void;
  onPalette: (palette: Palette) => void;
  onExport: () => void;
}) {
  return (
    <div>
      <PageHead eyebrow="Preferensi tampilan" title="Tampilan" />

      <div className="grid gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-5">
          <PanelHead title="Tema" hint="Berlaku untuk seluruh dashboard." />
          <Segmented
            label="Pilih tema"
            options={THEME_OPTIONS}
            value={theme === "light" ? "Terang" : "Gelap"}
            onChange={(value) => onTheme(value === "Terang" ? "light" : "dark")}
          />
        </Panel>

        <Panel className="lg:col-span-7">
          <PanelHead title="Palet warna" hint="Empat palet dari template Corbel." />
          <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
            {PALETTES.map((item) => {
              const active = palette === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onPalette(item.id)}
                  className="rounded-[16px] bg-[var(--cb-well)] p-3 text-left transition hover:bg-[var(--cb-glass-2)]"
                  style={
                    active
                      ? { boxShadow: "inset 0 0 0 2px var(--cb-text)" }
                      : undefined
                  }
                >
                  <span className="flex gap-1">
                    {item.swatches.map((color) => (
                      <i
                        key={color}
                        className="size-4 rounded-full"
                        style={{ background: color }}
                      />
                    ))}
                  </span>
                  <span className="mt-2 block text-[12.5px] font-bold">{item.name}</span>
                  <span className="block text-[11px] text-[var(--cb-muted)]">
                    {item.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-7">
          <PanelHead title="Informasi proyek" />
          <StatRow label="Judul" value={PROJECT.title} />
          <StatRow label="Subjudul" value={PROJECT.subtitle} />
          <StatRow label="Kelompok" value={PROJECT.group} />
          <StatRow label="RANDOM_STATE" value={PROJECT.randomState} />
          <StatRow
            label="Dataset"
            value={
              <a
                href={PROJECT.datasetUrl}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-[var(--cb-line-2)] underline-offset-4"
              >
                Kaggle — Diabetes Prediction Dataset
              </a>
            }
          />
          <StatRow label="Sumber angka" value={<Tag>tugas-projek-c-kelompok-9.ipynb</Tag>} />
        </Panel>

        <Panel className="flex flex-col lg:col-span-5">
          <PanelHead
            title="Data metrik"
            hint="Unduh metrik test ketiga model beserta confusion matrix."
          />
          <p className="text-[12.5px] leading-relaxed text-[var(--cb-muted)]">
            File CSV berisi 12 kolom: nama model, enam metrik test, CV average_precision,
            dan TN/FP/FN/TP. Angka memakai titik desimal agar mudah diolah.
          </p>
          <button
            type="button"
            className="cb-btn cb-btn-ink mt-4 self-start"
            onClick={onExport}
          >
            <Download className="size-4" /> Export CSV metrik
          </button>
        </Panel>
      </div>
    </div>
  );
}

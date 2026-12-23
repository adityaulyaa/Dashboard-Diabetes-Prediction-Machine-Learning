"use client";

import { ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { HBars } from "@/components/charts";
import {
  fmtInt,
  fmtNum,
  fmtPct,
  PageHead,
  Panel,
  PanelHead,
  Segmented,
  Sheet,
  StatRow,
  Tag,
} from "@/components/shared";
import { COLUMNS, DATASET, type ColumnInfo } from "@/lib/ml-data";

const FILTERS = ["Semua", "Numerik", "Kategorikal", "Target"] as const;
type Filter = (typeof FILTERS)[number];

const STAT_ORDER: { key: keyof NonNullable<ColumnInfo["numeric"]>; label: string }[] = [
  { key: "mean", label: "Mean" },
  { key: "std", label: "Std" },
  { key: "min", label: "Min" },
  { key: "q1", label: "25% (Q1)" },
  { key: "median", label: "Median (50%)" },
  { key: "q3", label: "75% (Q3)" },
  { key: "max", label: "Max" },
];

function ColumnSheetBody({ column }: { column: ColumnInfo }) {
  return (
    <div className="space-y-4">
      {column.numeric && (
        <div className="cb-well rounded-2xl p-4">
          <p className="mb-1 text-[10.5px] font-bold uppercase tracking-[.12em] text-[var(--cb-muted)]">
            Statistik deskriptif
          </p>
          {STAT_ORDER.map((stat) => (
            <StatRow
              key={stat.key}
              label={stat.label}
              value={fmtNum(column.numeric?.[stat.key] ?? 0)}
            />
          ))}
        </div>
      )}

      {column.frequencies && (
        <div className="rounded-2xl bg-[var(--cb-well)] p-4">
          <p className="mb-3 text-[10.5px] font-bold uppercase tracking-[.12em] text-[var(--cb-muted)]">
            Frekuensi
          </p>
          <ul className="space-y-2.5">
            {column.frequencies.map((freq) => (
              <li key={freq.label}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[12px]">
                  <span>{freq.label}</span>
                  <span className="font-bold">
                    {fmtInt(freq.value)}{" "}
                    <span className="font-medium text-[var(--cb-muted)]">
                      ({fmtPct((freq.value / DATASET.rawRows) * 100)})
                    </span>
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--cb-line)]">
                  <div
                    className="h-full rounded-full bg-[var(--cb-c1)]"
                    style={{
                      width: `${(freq.value / Math.max(...column.frequencies!.map((f) => f.value))) * 100}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="rounded-2xl bg-[var(--cb-well)] p-4 text-[12.5px] leading-relaxed text-[var(--cb-muted)]">
        {column.note}
      </p>
    </div>
  );
}

export default function DatasetView() {
  const [filter, setFilter] = useState<Filter>("Semua");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ColumnInfo | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COLUMNS.filter((col) => {
      const matchFilter = filter === "Semua" || col.role === filter.toLowerCase();
      const matchQuery =
        q === "" ||
        col.name.toLowerCase().includes(q) ||
        col.summary.toLowerCase().includes(q);
      return matchFilter && matchQuery;
    });
  }, [filter, query]);

  const gender = COLUMNS.find((col) => col.name === "gender")!;
  const smoking = COLUMNS.find((col) => col.name === "smoking_history")!;
  const duplicatePct = (DATASET.duplicates / DATASET.rawRows) * 100;

  return (
    <div>
      <PageHead eyebrow="Sumber data" title="Dataset & Kualitas Data" />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Baris awal",
            value: fmtInt(DATASET.rawRows),
            note: "100.000 observasi sebelum cleaning",
          },
          {
            label: "Kolom",
            value: fmtInt(DATASET.columnsCount),
            note: "8 fitur + 1 target diabetes",
          },
          {
            label: "Duplikat identik",
            value: fmtInt(DATASET.duplicates),
            note: `${fmtPct(duplicatePct)} dari baris awal — dihapus`,
          },
          {
            label: "Missing value",
            value: fmtInt(DATASET.missing),
            note: "Di seluruh kolom pada data awal",
          },
        ].map((stat) => (
          <Panel key={stat.label} className="p-4">
            <p className="text-[10.5px] font-bold uppercase tracking-[.12em] text-[var(--cb-muted)]">
              {stat.label}
            </p>
            <p className="mt-1.5 text-[24px] font-extrabold leading-none">{stat.value}</p>
            <p className="mt-2 text-[11.5px] leading-snug text-[var(--cb-muted)]">{stat.note}</p>
          </Panel>
        ))}
      </div>

      <Panel className="mt-4">
        <PanelHead
          title="Kolom dataset"
          hint="Klik baris untuk melihat statistik deskriptif atau frekuensi kategorinya."
        />
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <Segmented
            label="Filter peran kolom"
            options={FILTERS}
            value={filter}
            onChange={setFilter}
          />
          <label className="relative ml-auto block w-full sm:w-[260px]">
            <span className="sr-only">Cari kolom</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--cb-faint)]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama atau ringkasan…"
              className="cb-input pl-10"
            />
          </label>
        </div>

        <div className="cb-scroll overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[var(--cb-line)] text-[10.5px] uppercase tracking-[.1em] text-[var(--cb-muted)]">
                <th className="px-2 py-2 font-bold">Kolom</th>
                <th className="px-2 py-2 font-bold">Tipe</th>
                <th className="px-2 py-2 font-bold">Peran</th>
                <th className="px-2 py-2 text-right font-bold">Unik</th>
                <th className="px-2 py-2 font-bold">Ringkasan</th>
                <th className="px-2 py-2" aria-label="Detail" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((col) => (
                <tr
                  key={col.name}
                  className="cb-row cursor-pointer border-b border-[var(--cb-line)] last:border-b-0"
                  onClick={() => setSelected(col)}
                >
                  <td className="px-2 py-3">
                    <button
                      type="button"
                      onClick={() => setSelected(col)}
                      className="font-bold underline-offset-4 hover:underline"
                    >
                      {col.name}
                    </button>
                  </td>
                  <td className="px-2 py-3">
                    <Tag>{col.dtype}</Tag>
                  </td>
                  <td className="px-2 py-3 capitalize text-[var(--cb-muted)]">{col.role}</td>
                  <td className="px-2 py-3 text-right">{fmtInt(col.unique)}</td>
                  <td className="px-2 py-3 text-[var(--cb-muted)]">{col.summary}</td>
                  <td className="px-2 py-3 text-right">
                    <ChevronRight className="ml-auto size-4 text-[var(--cb-faint)]" />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-2 py-8 text-center text-[var(--cb-muted)]">
                    Tidak ada kolom yang cocok dengan pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHead
            title="Pemeriksaan kualitas"
            hint="Tidak ada missing value; distribusi kategori pada data awal (100.000 baris)."
          />
          <div className="space-y-5">
            <div>
              <p className="mb-2.5 text-[12.5px] font-bold">
                gender <span className="font-medium text-[var(--cb-muted)]">(3 kategori)</span>
              </p>
              <HBars items={gender.frequencies ?? []} format={fmtInt} />
            </div>
            <div>
              <p className="mb-2.5 text-[12.5px] font-bold">
                smoking_history{" "}
                <span className="font-medium text-[var(--cb-muted)]">(6 kategori)</span>
              </p>
              <HBars items={smoking.frequencies ?? []} format={fmtInt} />
            </div>
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-[var(--cb-muted)]">
            Kategori <Tag>Other</Tag> pada gender hanya 18 baris, sedangkan{" "}
            <Tag>No Info</Tag> pada smoking_history adalah kategori tercatat, bukan NaN.
            Keduanya dipertahankan dan di-encode dengan{" "}
            <Tag>OneHotEncoder(handle_unknown=&quot;ignore&quot;)</Tag>.
          </p>
        </Panel>

        <div className="grid gap-4">
          <Panel>
            <PanelHead
              title="Pembersihan data"
              hint="3.854 duplikat identik dihapus, tersisa 96.146 baris."
            />
            <HBars
              items={DATASET.targetClean.map((item) => ({
                label: item.label,
                value: item.value,
              }))}
              max={DATASET.cleanRows}
              format={fmtInt}
            />
            <p className="mt-2.5 text-[12px] text-[var(--cb-muted)]">
              87.664 non-diabetes (91,18%) · 8.482 diabetes (8,82%) dari 96.146 baris.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5 text-[12px]">
              <div className="rounded-[14px] bg-[var(--cb-well)] p-3">
                <p className="text-[var(--cb-muted)]">Sebelum cleaning</p>
                <p className="mt-0.5 font-bold">91.500 vs 8.500</p>
                <p className="text-[var(--cb-muted)]">91,5% vs 8,5%</p>
              </div>
              <div className="rounded-[14px] bg-[var(--cb-well)] p-3">
                <p className="text-[var(--cb-muted)]">Kombinasi fitur berlabel beda</p>
                <p className="mt-0.5 font-bold">{DATASET.conflictingLabelGroups} grup</p>
                <p className="text-[var(--cb-muted)]">tetap dipertahankan</p>
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHead
              title="Pembagian data 70 / 30"
              hint="Stratified split dengan random_state=42."
            />
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-[16px] bg-[var(--cb-well)] p-3.5">
                <p className="text-[10.5px] font-bold uppercase tracking-[.1em] text-[var(--cb-muted)]">
                  Training · 70%
                </p>
                <p className="mt-1 text-[22px] font-extrabold leading-none">
                  {fmtInt(DATASET.split.train)}
                </p>
                <p className="mt-2 text-[11.5px] leading-snug text-[var(--cb-muted)]">
                  {fmtInt(DATASET.split.trainNegative)} non-diabetes ·{" "}
                  {fmtInt(DATASET.split.trainPositive)} diabetes
                </p>
              </div>
              <div className="rounded-[16px] bg-[var(--cb-well)] p-3.5">
                <p className="text-[10.5px] font-bold uppercase tracking-[.1em] text-[var(--cb-muted)]">
                  Testing · 30%
                </p>
                <p className="mt-1 text-[22px] font-extrabold leading-none">
                  {fmtInt(DATASET.split.test)}
                </p>
                <p className="mt-2 text-[11.5px] leading-snug text-[var(--cb-muted)]">
                  {fmtInt(DATASET.split.testNegative)} non-diabetes ·{" "}
                  {fmtInt(DATASET.split.testPositive)} diabetes
                </p>
              </div>
            </div>
            <p className="mt-3 text-[11.5px] leading-relaxed text-[var(--cb-muted)]">
              8 fitur dipakai: 6 numerik dan 2 kategorikal. Jumlah kelas test dihitung
              dari confusion matrix ketiga model (2.545 positif, 26.299 negatif).
            </p>
          </Panel>
        </div>
      </div>

      <Sheet
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? selected.name : ""}
        subtitle={
          selected
            ? `${selected.dtype} · ${selected.role} · ${fmtInt(selected.unique)} nilai unik`
            : undefined
        }
      >
        {selected && <ColumnSheetBody column={selected} />}
      </Sheet>
    </div>
  );
}

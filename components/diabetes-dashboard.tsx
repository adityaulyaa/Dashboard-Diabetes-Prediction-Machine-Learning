"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  Bell,
  BrainCircuit,
  ChartColumn,
  Database,
  Ellipsis,
  FileText,
  LayoutDashboard,
  Moon,
  Palette as PaletteIcon,
  Sun,
  Target,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/shared";
import { STYLE } from "@/components/style";
import AppearanceView, { type Palette, type Theme } from "@/components/views/appearance";
import ConclusionView from "@/components/views/conclusion";
import DatasetView from "@/components/views/dataset";
import EdaView from "@/components/views/eda";
import EvaluationView from "@/components/views/evaluation";
import ModelsView from "@/components/views/models";
import OverviewView from "@/components/views/overview";
import PreprocessingView from "@/components/views/preprocessing";
import { downloadMetricsCsv } from "@/lib/export";
import { INSIGHTS, MEMBERS, type DashboardView } from "@/lib/ml-data";

interface NavItem {
  id: DashboardView;
  label: string;
  icon: LucideIcon;
}

const NAV: NavItem[] = [
  { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
  { id: "dataset", label: "Dataset", icon: Database },
  { id: "eda", label: "EDA", icon: ChartColumn },
  { id: "preprocessing", label: "Preprocessing", icon: Workflow },
  { id: "models", label: "Model", icon: BrainCircuit },
  { id: "evaluation", label: "Evaluasi", icon: Target },
  { id: "conclusion", label: "Kesimpulan", icon: FileText },
];

const APPEARANCE_ITEM: NavItem = {
  id: "appearance",
  label: "Tampilan",
  icon: PaletteIcon,
};

const TONE_COLOR: Record<string, string> = {
  warn: "var(--cb-warn)",
  primary: "var(--cb-primary)",
  up: "var(--cb-up)",
  down: "var(--cb-down)",
};

function useMediaQuery(query: string, initial = false) {
  const [matches, setMatches] = useState(initial);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const update = () => setMatches(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export default function DiabetesDashboard() {
  const [view, setView] = useState<DashboardView>("overview");
  const [theme, setTheme] = useState<Theme>("light");
  const [palette, setPalette] = useState<Palette>("mono");
  const [openMenu, setOpenMenu] = useState<"more" | "insights" | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const wide = useMediaQuery("(min-width: 1360px)", true);
  const compact = useMediaQuery("(max-width: 639.98px)");

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const navigate = (next: DashboardView) => {
    setView(next);
    setOpenMenu(null);
    window.scrollTo({ top: 0 });
  };

  const handleExport = () => {
    downloadMetricsCsv();
    setToast("CSV metrik model diunduh");
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  };

  const primaryCount = wide ? NAV.length : compact ? 3 : 4;
  const primaryTabs = NAV.slice(0, primaryCount);
  const moreItems = wide ? [] : [...NAV.slice(primaryCount), APPEARANCE_ITEM];
  const moreActive = !wide && moreItems.some((item) => item.id === view);

  const renderView = () => {
    switch (view) {
      case "overview":
        return <OverviewView onNavigate={navigate} onExport={handleExport} />;
      case "dataset":
        return <DatasetView />;
      case "eda":
        return <EdaView />;
      case "preprocessing":
        return <PreprocessingView />;
      case "models":
        return <ModelsView />;
      case "evaluation":
        return <EvaluationView />;
      case "conclusion":
        return <ConclusionView />;
      case "appearance":
        return (
          <AppearanceView
            theme={theme}
            palette={palette}
            onTheme={setTheme}
            onPalette={setPalette}
            onExport={handleExport}
          />
        );
    }
  };

  return (
    <div className="cb min-h-dvh" data-theme={theme} data-palette={palette}>
      <style>{STYLE}</style>

      <MotionConfig reducedMotion="user">
        <div
          className="cb-mesh pointer-events-none fixed inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
        </div>

        <div className="relative z-10">
          {openMenu && (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Tutup menu"
              className="fixed inset-0 z-20 cursor-default"
              onClick={() => setOpenMenu(null)}
            />
          )}

          <nav
            aria-label="Navigasi cepat"
            className="fixed bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-0.5 rounded-full p-1.5 backdrop-blur-lg lg:bottom-auto lg:left-4 lg:top-1/2 lg:-translate-x-0 lg:-translate-y-1/2 lg:flex-col"
            style={{
              background: "var(--cb-dock)",
              color: "var(--cb-on-dock)",
              boxShadow: "var(--cb-shadow-pop)",
            }}
          >
            {[...NAV, APPEARANCE_ITEM].map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className={`group relative grid size-9 place-items-center rounded-full transition-colors sm:size-10 lg:size-11 ${
                    active ? "bg-white/15" : "opacity-70 hover:bg-white/10 hover:opacity-100"
                  }`}
                >
                  <item.icon className="size-[18px]" />
                  {active && (
                    <span className="absolute right-1 top-1/2 hidden size-1.5 -translate-y-1/2 rounded-full bg-[var(--cb-mint)] lg:block" />
                  )}
                  <span className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-50 hidden -translate-x-1/2 whitespace-nowrap rounded-[10px] bg-[var(--cb-float)] px-2.5 py-1.5 text-[12px] font-semibold text-[var(--cb-text)] shadow-[var(--cb-shadow-pop)] lg:bottom-auto lg:left-[calc(100%+12px)] lg:top-1/2 lg:-translate-x-0 lg:-translate-y-1/2 lg:group-hover:block lg:group-focus-visible:block">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="lg:pl-[88px]">
            <header
              className="sticky top-0 z-30 px-4 py-3 lg:px-6"
              style={{
                background: "color-mix(in srgb, var(--cb-bg) 80%, transparent)",
                backdropFilter: "blur(18px)",
              }}
            >
              <div className="relative mx-auto flex max-w-[1480px] flex-wrap items-center gap-x-3 gap-y-2.5">
                <button
                  type="button"
                  onClick={() => navigate("overview")}
                  className="flex items-center gap-2.5 text-left"
                >
                  <span className="grid size-10 place-items-center rounded-[14px] bg-[var(--cb-pill)] text-[13px] font-extrabold tracking-wide text-[var(--cb-on-pill)]">
                    D9
                  </span>
                  <span>
                    <span className="block text-[13.5px] font-extrabold leading-tight tracking-tight">
                      Diabetes Prediction
                    </span>
                    <span className="block text-[11px] text-[var(--cb-muted)]">
                      Kelompok 9 · Dokumentasi ML
                    </span>
                  </span>
                </button>

                <nav
                  aria-label="Bagian dashboard"
                  className="cb-noscroll order-3 -mx-1 flex w-full items-center gap-1 overflow-x-auto px-1 lg:order-none lg:mx-auto lg:w-auto lg:overflow-visible"
                >
                  <div className="flex items-center gap-1 rounded-full bg-[var(--cb-glass-2)] p-1 ring-1 ring-[var(--cb-line)]">
                    {primaryTabs.map((item) => {
                      const active = view === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => navigate(item.id)}
                          aria-current={active ? "page" : undefined}
                          className={`relative h-9 shrink-0 rounded-full px-3.5 text-[12.5px] font-semibold transition-colors ${
                            active
                              ? "text-[var(--cb-on-pill)]"
                              : "text-[var(--cb-muted)] hover:text-[var(--cb-text)]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="cb-tab-pill"
                              className="absolute inset-0 rounded-full bg-[var(--cb-pill)]"
                              transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            />
                          )}
                          <span className="relative z-10">{item.label}</span>
                        </button>
                      );
                    })}

                    {!wide && (
                      <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={openMenu === "more"}
                        onClick={() => setOpenMenu(openMenu === "more" ? null : "more")}
                        className={`relative inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-3 text-[12.5px] font-semibold transition-colors ${
                          moreActive
                            ? "text-[var(--cb-on-pill)]"
                            : "text-[var(--cb-muted)] hover:text-[var(--cb-text)]"
                        }`}
                      >
                        {moreActive && (
                          <motion.span
                            layoutId="cb-tab-pill"
                            className="absolute inset-0 rounded-full bg-[var(--cb-pill)]"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1">
                          <Ellipsis className="size-4" />
                          Lainnya
                        </span>
                      </button>
                    )}
                  </div>
                </nav>

                <div className="ml-auto flex items-center gap-2">
                  <div className="hidden items-center -space-x-2 sm:flex">
                    {MEMBERS.map((member) => (
                      <Avatar
                        key={member.nim}
                        initials={member.initials}
                        hue={member.hue}
                      />
                    ))}
                  </div>

                  <span className="hidden h-8 items-center gap-1.5 rounded-full bg-[var(--cb-glass-2)] px-3 text-[11.5px] font-semibold ring-1 ring-[var(--cb-line)] xl:inline-flex">
                    <i className="size-1.5 rounded-full bg-[var(--cb-up)]" />5 anggota ·
                    3 model
                  </span>

                  <div className="relative">
                    <button
                      type="button"
                      aria-label={`Temuan kunci (${INSIGHTS.length})`}
                      aria-expanded={openMenu === "insights"}
                      onClick={() =>
                        setOpenMenu(openMenu === "insights" ? null : "insights")
                      }
                      className="relative grid size-10 place-items-center rounded-full bg-[var(--cb-glass-2)] ring-1 ring-[var(--cb-line-2)] transition hover:bg-[var(--cb-glass-3)]"
                    >
                      <Bell className="size-[18px]" />
                      <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-[var(--cb-pill)] text-[9px] font-extrabold text-[var(--cb-on-pill)]">
                        {INSIGHTS.length}
                      </span>
                    </button>

                    {openMenu === "insights" && (
                      <div
                        role="dialog"
                        aria-label="Temuan kunci"
                        className="cb-float absolute right-0 top-[calc(100%+12px)] z-40 w-[320px] max-w-[calc(100vw-32px)] rounded-[20px] p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-[13px] font-extrabold">Temuan kunci</p>
                          <button
                            type="button"
                            aria-label="Tutup temuan kunci"
                            onClick={() => setOpenMenu(null)}
                            className="cb-btn cb-btn-ghost cb-btn-sm px-2"
                          >
                            <X className="size-3.5" />
                          </button>
                        </div>
                        <ul className="mt-2 space-y-3">
                          {INSIGHTS.map((insight) => (
                            <li
                              key={insight.id}
                              className="flex gap-2.5 text-[12px] leading-snug"
                            >
                              <i
                                className="mt-1.5 size-2 shrink-0 rounded-full"
                                style={{ background: TONE_COLOR[insight.tone] }}
                              />
                              <span>{insight.text}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-label={
                      theme === "light" ? "Aktifkan tema gelap" : "Aktifkan tema terang"
                    }
                    onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                    className="grid size-10 place-items-center rounded-full bg-[var(--cb-glass-2)] ring-1 ring-[var(--cb-line-2)] transition hover:bg-[var(--cb-glass-3)]"
                  >
                    {theme === "light" ? (
                      <Moon className="size-[18px]" />
                    ) : (
                      <Sun className="size-[18px]" />
                    )}
                  </button>
                </div>

                {!wide && openMenu === "more" && (
                  <div
                    role="menu"
                    aria-label="Bagian lainnya"
                    className="cb-float absolute right-0 top-full z-40 mt-2 w-56 rounded-[18px] p-1.5"
                  >
                    {moreItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => navigate(item.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[12.5px] font-semibold transition-colors ${
                          view === item.id ? "bg-[var(--cb-well)]" : "hover:bg-[var(--cb-well)]"
                        }`}
                      >
                        <item.icon className="size-4 text-[var(--cb-muted)]" />
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </header>

            <main className="mx-auto w-full max-w-[1480px] px-4 pb-28 pt-4 lg:px-6 lg:pb-10">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={view}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.26, ease: "easeOut" }}
                >
                  {renderView()}
                </motion.div>
              </AnimatePresence>

              <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cb-line)] pt-4 text-[11.5px] text-[var(--cb-muted)]">
                <span>
                  Sumber angka: output tugas-projek-c-kelompok-9.ipynb · tidak untuk
                  diagnosis medis.
                </span>
                <span>Kelompok 9 · 5 anggota · 3 model</span>
              </footer>
            </main>
          </div>
        </div>

        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-8">
          <AnimatePresence>
            {toast && (
              <motion.div
                role="status"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="cb-tip rounded-full px-4 py-2.5 text-[12.5px] font-semibold"
              >
                {toast}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </div>
  );
}

import { MODEL_ORDER, MODELS } from "./ml-data";

/** CSV metrik test + confusion matrix; angka memakai titik agar mudah dibaca mesin. */
export function downloadMetricsCsv() {
  const header = [
    "model",
    "accuracy",
    "precision",
    "recall",
    "f1",
    "roc_auc",
    "pr_auc",
    "cv_average_precision",
    "tn",
    "fp",
    "fn",
    "tp",
  ];
  const rows = MODEL_ORDER.map((name) => {
    const m = MODELS[name];
    return [
      `"${name}"`,
      m.metrics.accuracy,
      m.metrics.precision,
      m.metrics.recall,
      m.metrics.f1,
      m.metrics.rocAuc,
      m.metrics.prAuc,
      m.cvAp,
      m.confusion.tn,
      m.confusion.fp,
      m.confusion.fn,
      m.confusion.tp,
    ].join(",");
  });

  const blob = new Blob([[header.join(","), ...rows].join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "metrik-model-diabetes-kelompok-9.csv";
  a.click();
  URL.revokeObjectURL(url);
}

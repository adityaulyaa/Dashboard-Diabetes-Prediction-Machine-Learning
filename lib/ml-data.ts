/* Semua angka dan fakta di dashboard ini berasal dari output tugas-projek-c-kelompok-9.ipynb. */

export type DashboardView =
  | "overview"
  | "dataset"
  | "eda"
  | "preprocessing"
  | "models"
  | "evaluation"
  | "conclusion"
  | "appearance";

export const PROJECT = {
  title: "Diabetes Prediction Using Machine Learning",
  shortTitle: "Diabetes Prediction",
  subtitle: "Comparative Study of Logistic Regression, Decision Tree, and Random Forest",
  group: "Kelompok 9",
  datasetName: "Diabetes Prediction Dataset",
  datasetUrl: "https://www.kaggle.com/datasets/iammustafatz/diabetes-prediction-dataset",
  sourcePath:
    "/kaggle/input/datasets/iammustafatz/diabetes-prediction-dataset/diabetes_prediction_dataset.csv",
  randomState: 42,
  outputDir: "/kaggle/working",
} as const;

export interface Member {
  name: string;
  nim: string;
  initials: string;
  hue: number;
}

export const MEMBERS: Member[] = [
  { name: "Adelia Clearesta", nim: "24060124140204", initials: "AC", hue: 206 },
  { name: "Aditya Sultonul Ulya", nim: "24060124120006", initials: "AS", hue: 162 },
  { name: "Aswalila Adha Putri", nim: "24060124120014", initials: "AA", hue: 12 },
  { name: "Claudia Meitania Putri", nim: "24060124140188", initials: "CM", hue: 330 },
  {
    name: "Christianna Olivia Juniarti Manullang",
    nim: "24060124140168",
    initials: "CO",
    hue: 181,
  },
];

export interface ClassCount {
  label: string;
  short: string;
  value: number;
  pct: number;
}

export const DATASET = {
  rawRows: 100000,
  columnsCount: 9,
  missing: 0,
  duplicates: 3854,
  cleanRows: 96146,
  conflictingLabelGroups: 91,
  numericFeatures: [
    "age",
    "hypertension",
    "heart_disease",
    "bmi",
    "HbA1c_level",
    "blood_glucose_level",
  ],
  categoricalFeatures: ["gender", "smoking_history"],
  target: "diabetes",
  targetRaw: [
    { label: "Tidak diabetes (0)", short: "Non-diabetes", value: 91500, pct: 91.5 },
    { label: "Diabetes (1)", short: "Diabetes", value: 8500, pct: 8.5 },
  ] satisfies ClassCount[],
  targetClean: [
    { label: "Non-diabetes (0)", short: "Non-diabetes", value: 87664, pct: 91.18 },
    { label: "Diabetes (1)", short: "Diabetes", value: 8482, pct: 8.82 },
  ] satisfies ClassCount[],
  split: {
    train: 67302,
    test: 28844,
    trainPct: 70,
    testPct: 30,
    testNegative: 26299,
    testPositive: 2545,
    trainNegative: 61365,
    trainPositive: 5937,
  },
} as const;

export interface ColumnInfo {
  name: string;
  dtype: string;
  role: "numerik" | "kategorikal" | "target";
  unique: number;
  summary: string;
  note: string;
  numeric?: {
    mean: number;
    std: number;
    min: number;
    q1: number;
    median: number;
    q3: number;
    max: number;
  };
  frequencies?: { label: string; value: number }[];
}

export const COLUMNS: ColumnInfo[] = [
  {
    name: "gender",
    dtype: "object",
    role: "kategorikal",
    unique: 3,
    summary: "Female 58.552 · Male 41.430 · Other 18",
    note: "Kategori Other sangat kecil (18 baris). OneHotEncoder memakai handle_unknown=\"ignore\" agar kategori tak dikenal saat inference tidak membuat error.",
    frequencies: [
      { label: "Female", value: 58552 },
      { label: "Male", value: 41430 },
      { label: "Other", value: 18 },
    ],
  },
  {
    name: "age",
    dtype: "float64",
    role: "numerik",
    unique: 102,
    summary: "0,08–80 tahun · median 43",
    note: "Sebaran cukup merata, dengan lonjakan kecil pada usia 80 tahun. Tidak ada outlier menurut metode IQR.",
    numeric: {
      mean: 41.885856,
      std: 22.51684,
      min: 0.08,
      q1: 24,
      median: 43,
      q3: 60,
      max: 80,
    },
  },
  {
    name: "hypertension",
    dtype: "int64",
    role: "numerik",
    unique: 2,
    summary: "Biner 0/1 · 7,49% hipertensi",
    note: "Fitur biner; nilai 1 mencakup sekitar 7.485 baris dari 100.000 data awal.",
    frequencies: [
      { label: "0 — tidak", value: 92515 },
      { label: "1 — ya", value: 7485 },
    ],
  },
  {
    name: "heart_disease",
    dtype: "int64",
    role: "numerik",
    unique: 2,
    summary: "Biner 0/1 · 3,94% penyakit jantung",
    note: "Fitur biner; nilai 1 mencakup sekitar 3.942 baris dari 100.000 data awal.",
    frequencies: [
      { label: "0 — tidak", value: 96058 },
      { label: "1 — ya", value: 3942 },
    ],
  },
  {
    name: "smoking_history",
    dtype: "object",
    role: "kategorikal",
    unique: 6,
    summary: "No Info 35.816 · never 35.095 · former 9.352",
    note: "Kategori No Info dipertahankan sebagai kategori tersendiri karena tercatat di dataset, bukan nilai kosong (NaN).",
    frequencies: [
      { label: "No Info", value: 35816 },
      { label: "never", value: 35095 },
      { label: "former", value: 9352 },
      { label: "current", value: 9286 },
      { label: "not current", value: 6447 },
      { label: "ever", value: 4004 },
    ],
  },
  {
    name: "bmi",
    dtype: "float64",
    role: "numerik",
    unique: 4247,
    summary: "10,01–95,69 · median 27,32",
    note: "Nilai banyak terkumpul di sekitar 27. Outlier BMI dipertahankan karena masih masuk akal secara medis; nilai di atas 90 perlu ditinjau.",
    numeric: {
      mean: 27.320767,
      std: 6.636783,
      min: 10.01,
      q1: 23.63,
      median: 27.32,
      q3: 29.58,
      max: 95.69,
    },
  },
  {
    name: "HbA1c_level",
    dtype: "float64",
    role: "numerik",
    unique: 18,
    summary: "3,5–9,0 · median 5,8",
    note: "Hanya memiliki 18 nilai unik. Sebaran paling banyak berada di kisaran 5,8–6,5.",
    numeric: {
      mean: 5.527507,
      std: 1.070672,
      min: 3.5,
      q1: 4.8,
      median: 5.8,
      q3: 6.2,
      max: 9.0,
    },
  },
  {
    name: "blood_glucose_level",
    dtype: "int64",
    role: "numerik",
    unique: 18,
    summary: "80–300 · median 140",
    note: "Sebaran memuncak sekitar 150 dan semakin sedikit di atas 200.",
    numeric: {
      mean: 138.05806,
      std: 40.708136,
      min: 80,
      q1: 100,
      median: 140,
      q3: 159,
      max: 300,
    },
  },
  {
    name: "diabetes",
    dtype: "int64",
    role: "target",
    unique: 2,
    summary: "Tidak 91.500 (91,5%) · Ya 8.500 (8,5%)",
    note: "Target tidak seimbang. Metrik utama eksperimen adalah PR-AUC, dengan recall dan F1 tetap diperhatikan; accuracy saja tidak cukup.",
    frequencies: [
      { label: "0 — tidak diabetes", value: 91500 },
      { label: "1 — diabetes", value: 8500 },
    ],
  },
];

export const OUTLIERS = [
  { feature: "age", lower: -30.0, upper: 114.0, count: 0, pct: 0.0 },
  { feature: "bmi", lower: 14.7, upper: 38.5, count: 7086, pct: 7.09 },
  { feature: "HbA1c_level", lower: 2.7, upper: 8.3, count: 1315, pct: 1.32 },
  { feature: "blood_glucose_level", lower: 11.5, upper: 247.5, count: 2038, pct: 2.04 },
] as const;

export const CORR_LABELS = [
  "age",
  "hypertension",
  "heart_disease",
  "bmi",
  "HbA1c_level",
  "blood_glucose_level",
  "diabetes",
] as const;
export const CORR_SHORT = ["age", "HTN", "HD", "BMI", "HbA1c", "Glukosa", "Diabetes"] as const;

export const CORR_MATRIX: number[][] = [
  [1, 0.25, 0.23, 0.34, 0.1, 0.11, 0.26],
  [0.25, 1, 0.12, 0.15, 0.081, 0.084, 0.2],
  [0.23, 0.12, 1, 0.061, 0.068, 0.07, 0.17],
  [0.34, 0.15, 0.061, 1, 0.083, 0.091, 0.21],
  [0.1, 0.081, 0.068, 0.083, 1, 0.17, 0.4],
  [0.11, 0.084, 0.07, 0.091, 0.17, 1, 0.42],
  [0.26, 0.2, 0.17, 0.21, 0.4, 0.42, 1],
];

export const SMOKING_RATES = [
  { label: "former", value: 17.0 },
  { label: "ever", value: 11.79 },
  { label: "not current", value: 10.7 },
  { label: "current", value: 10.21 },
  { label: "never", value: 9.53 },
  { label: "No Info", value: 4.06 },
] as const;

export const COMBO_RATES = [
  { label: "Tanpa hipertensi & tanpa heart disease", short: "0 / 0", value: 6.15 },
  { label: "Tanpa hipertensi, ada heart disease", short: "0 / 1", value: 30.04 },
  { label: "Hipertensi, tanpa heart disease", short: "1 / 0", value: 26.34 },
  { label: "Hipertensi & heart disease", short: "1 / 1", value: 39.08 },
] as const;

export type ModelName = "Random Forest" | "Decision Tree" | "Logistic Regression";

export interface ModelMetricValues {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  rocAuc: number;
  prAuc: number;
}

export type MetricKey = keyof ModelMetricValues;

export interface MetricDef {
  key: MetricKey;
  label: string;
  tip: string;
}

export const METRIC_DEFS: MetricDef[] = [
  {
    key: "accuracy",
    label: "Accuracy",
    tip: "Proporsi prediksi benar dari seluruh data test.",
  },
  {
    key: "precision",
    label: "Precision",
    tip: "Dari semua yang diprediksi diabetes, berapa yang benar-benar diabetes.",
  },
  {
    key: "recall",
    label: "Recall",
    tip: "Dari seluruh kasus diabetes, berapa yang berhasil ditemukan model.",
  },
  {
    key: "f1",
    label: "F1-score",
    tip: "Rata-rata harmonik precision dan recall.",
  },
  {
    key: "rocAuc",
    label: "ROC-AUC",
    tip: "Kemampuan model membedakan kelas positif dan negatif di berbagai threshold.",
  },
  {
    key: "prAuc",
    label: "PR-AUC",
    tip: "Metrik utama: kualitas model menemukan kelas positif pada dataset tidak seimbang.",
  },
];

export const METRIC_LABELS: Record<MetricKey, string> = {
  accuracy: "Accuracy",
  precision: "Precision",
  recall: "Recall",
  f1: "F1-score",
  rocAuc: "ROC-AUC",
  prAuc: "PR-AUC",
};

export interface Confusion {
  tn: number;
  fp: number;
  fn: number;
  tp: number;
}

export interface ModelInfo {
  name: ModelName;
  short: string;
  role: string;
  cvAp: number;
  bestParams: string[];
  bestParamsPartial: boolean;
  metrics: ModelMetricValues;
  confusion: Confusion;
  classWeight: string;
  config: string[];
}

/** Urutan mengikuti peringkat PR-AUC pada tabel notebook. */
export const MODEL_ORDER: ModelName[] = [
  "Random Forest",
  "Decision Tree",
  "Logistic Regression",
];

export const MODELS: Record<ModelName, ModelInfo> = {
  "Random Forest": {
    name: "Random Forest",
    short: "Random Forest",
    role: "Ensemble dari banyak pohon keputusan.",
    cvAp: 0.879034,
    bestParams: ["classifier__max_depth = 12"],
    bestParamsPartial: true,
    metrics: {
      accuracy: 0.911,
      precision: 0.4975,
      recall: 0.888,
      f1: 0.6377,
      rocAuc: 0.9742,
      prAuc: 0.8756,
    },
    confusion: { tn: 24016, fp: 2283, fn: 285, tp: 2260 },
    classWeight: "balanced_subsample",
    config: ["n_estimators=100", "class_weight=balanced_subsample", "random_state=42", "n_jobs=1"],
  },
  "Decision Tree": {
    name: "Decision Tree",
    short: "Decision Tree",
    role: "Pohon keputusan tunggal yang membentuk aturan pemisahan fitur.",
    cvAp: 0.863396,
    bestParams: ["classifier__criterion = entropy"],
    bestParamsPartial: true,
    metrics: {
      accuracy: 0.9035,
      precision: 0.4748,
      recall: 0.8861,
      f1: 0.6183,
      rocAuc: 0.9705,
      prAuc: 0.8689,
    },
    confusion: { tn: 23805, fp: 2494, fn: 290, tp: 2255 },
    classWeight: "balanced",
    config: ["class_weight=balanced", "random_state=42"],
  },
  "Logistic Regression": {
    name: "Logistic Regression",
    short: "Logistic Reg.",
    role: "Model linear sekaligus baseline klasifikasi.",
    cvAp: 0.820194,
    bestParams: ["classifier__C = 10"],
    bestParamsPartial: false,
    metrics: {
      accuracy: 0.8838,
      precision: 0.4236,
      recall: 0.8806,
      f1: 0.572,
      rocAuc: 0.96,
      prAuc: 0.8148,
    },
    confusion: { tn: 23250, fp: 3049, fn: 304, tp: 2241 },
    classWeight: "balanced",
    config: [
      "max_iter=1500",
      "solver=lbfgs",
      "class_weight=balanced",
      "random_state=42",
    ],
  },
};

export const BEST_MODEL: ModelName = "Random Forest";

export const PARAM_GRIDS: Record<
  ModelName,
  { combos: number; fits: number; grid: string[] }
> = {
  "Random Forest": {
    combos: 4,
    fits: 12,
    grid: ["classifier__max_depth: 12, None", "classifier__min_samples_leaf: 1, 3"],
  },
  "Decision Tree": {
    combos: 24,
    fits: 72,
    grid: [
      "classifier__criterion: gini, entropy",
      "classifier__max_depth: 5, 10, None",
      "classifier__min_samples_split: 2, 10",
      "classifier__min_samples_leaf: 1, 5",
    ],
  },
  "Logistic Regression": {
    combos: 3,
    fits: 9,
    grid: ["classifier__C: 0.1, 1, 10"],
  },
};

export const TUNING = {
  scoring: "average_precision",
  cv: "StratifiedKFold(n_splits=3, shuffle=True, random_state=42)",
  refit: true,
  nJobs: 2,
  totalCombos: 31,
  totalFits: 93,
  note: "Setiap kombinasi dievaluasi pada tiga fold. Setelah parameter terbaik ditemukan, refit=True melatih ulang estimator terbaik dengan seluruh data training. Data testing tidak digunakan dalam pemilihan parameter.",
} as const;

export const BEST_PARAMS_NOTE =
  "Output pandas di notebook memotong sisa best_params. Dashboard hanya menampilkan parameter yang terlihat di output; parameter lain tidak direka.";

export const PREPROCESSING = {
  numericLR: ['SimpleImputer(strategy="median")', "StandardScaler()"],
  numericTree: ['SimpleImputer(strategy="median")'],
  categorical: [
    'SimpleImputer(strategy="most_frequent")',
    'OneHotEncoder(handle_unknown="ignore")',
  ],
  leakageNote:
    "Seluruh preprocessing diletakkan di dalam Pipeline. Pada setiap fold cross-validation, imputasi, scaling, dan encoding di-fit hanya pada bagian data training fold tersebut, sehingga data testing tidak bocor ke proses training.",
  imbalanceNote:
    "Class weight memberi bobot lebih besar pada kelas minoritas saat training tanpa mengubah distribusi data testing.",
} as const;

export const EDA_INSIGHTS = {
  histogram:
    "Setiap fitur memiliki pola sebaran berbeda. Usia cukup merata dengan lonjakan pada usia 80 tahun. BMI banyak terkumpul di sekitar 27. HbA1c paling banyak berada di kisaran 5,8–6,5, sementara glukosa darah memuncak sekitar 150 dan makin sedikit di atas 200.",
  boxplot:
    "Kelompok diabetes memiliki nilai lebih tinggi pada keempat fitur dibanding non-diabetes. Perbedaan paling jelas terlihat pada HbA1c dan glukosa darah; rentang keduanya hampir tidak tumpang tindih antar kelas.",
  outliers:
    "Outlier tidak dihapus otomatis. Sebagian besar outlier BMI berasal dari kelompok non-diabetes dan nilainya masih masuk akal secara medis. Nilai BMI di atas 90 perlu ditinjau kembali saat preprocessing.",
  correlation:
    "Korelasi tertinggi terhadap diabetes adalah glukosa darah (0,42) dan HbA1c (0,40), diikuti age, bmi, hypertension, dan heart_disease. Korelasi antarfitur rendah sehingga tidak ada indikasi multikolinearitas. Korelasi tidak membuktikan sebab-akibat.",
  categories:
    "Persentase diabetes tertinggi tercatat pada riwayat merokok former (17,00%) dan pada kombinasi hipertensi + heart disease (39,08%). Nilai ini deskriptif dan tidak boleh ditafsirkan sebagai pengaruh kausal.",
} as const;

export const INSIGHTS = [
  {
    id: "n1",
    tone: "warn" as const,
    text: "Kelas diabetes hanya 8,82% dari 96.146 data bersih — accuracy saja menyesatkan.",
  },
  {
    id: "n2",
    tone: "primary" as const,
    text: "Glukosa darah (r = 0,42) dan HbA1c (r = 0,40) punya korelasi tertinggi dengan diabetes.",
  },
  {
    id: "n3",
    tone: "up" as const,
    text: "Random Forest terbaik: PR-AUC 0.8756, recall 0.8880, F1-score 0.6377.",
  },
  {
    id: "n4",
    tone: "down" as const,
    text: "Random Forest masih menghasilkan 285 false negative dari 2.545 kasus diabetes.",
  },
  {
    id: "n5",
    tone: "warn" as const,
    text: "Precision Random Forest 0.4975: sekitar separuh prediksi positif adalah false positive.",
  },
];

export const LIMITATIONS = [
  "Dataset memiliki distribusi kelas yang tidak seimbang: jumlah data non-diabetes jauh lebih banyak dibanding data diabetes.",
  "Dataset yang digunakan adalah dataset publik, sehingga hasil eksperimen belum tentu menggambarkan kondisi pada populasi lain.",
  "Evaluasi metrik berbasis prediksi kelas memakai threshold default 0,5. Pemilihan threshold optimal untuk kebutuhan klasifikasi tertentu belum dilakukan.",
];

export const CONCLUSION_PARAGRAPHS = [
  "Berdasarkan hasil pengujian pada data testing, ketiga model memiliki performa yang berbeda dalam memprediksi diabetes. Random Forest dipilih sebagai model terbaik karena memiliki PR-AUC tertinggi, yaitu 0.8756.",
  "PR-AUC digunakan sebagai metrik utama karena distribusi kelas tidak seimbang. Recall dan F1-score tetap diperhatikan untuk menilai kemampuan menemukan kelas diabetes serta keseimbangan antara precision dan recall.",
  "Hasil eksperimen ini hanya menunjukkan performa model pada dataset yang digunakan dan tidak dapat dijadikan acuan untuk diagnosis medis.",
];

export const REFERENCES = [
  {
    label: "iammustafatz — Diabetes Prediction Dataset, Kaggle",
    url: PROJECT.datasetUrl,
  },
  {
    label: "Scikit-learn — Pipeline",
    url: "https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html",
  },
  {
    label: "Scikit-learn — ColumnTransformer",
    url: "https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html",
  },
  {
    label: "Scikit-learn — GridSearchCV",
    url: "https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html",
  },
  {
    label: "Scikit-learn — Classification metrics",
    url: "https://scikit-learn.org/stable/modules/model_evaluation.html#classification-metrics",
  },
];

export const NOTEBOOK_IMAGES = {
  numericDistributions: "/notebook/numeric_distributions.png",
  boxplots: "/notebook/boxplots.png",
  rocPrCurves: "/notebook/roc_pr_curves.png",
} as const;

export const NOTE_CATATAN =
  "Penomoran bagian di notebook asli melompat dari 19 ke 22 dan judulnya menyebut “dua algoritma” padahal eksperimen membandingkan tiga model. Dashboard ini menomori ulang alur dan memakai ketiga model.";

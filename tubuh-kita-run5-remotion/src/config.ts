// Visual configuration per segment — Tubuh Kita run5 (Remotion).
// Standar visual BARU: KOMBINASI kartun/animasi 3D (utama) + footage
// bebas lisensi Mixkit sebagai latar di segmen 15, 23, 24 (lihat
// SUMBER_LISENSI.md). Gaya Zack (satu objek utama per adegan, slow
// zoom/pan, close-up + highlight, adegan progresif) + aturan edit baru
// 2026-12-07 22:46 WIB: maskot "Tulang" bergerak + bereaksi, subtitle
// Poppins Bold, frame baru tiap <=4 detik. Shorts: referensi Xenost.
// Facts/numbers come ONLY from stock entry #093.
export type BigSpec =
  | { kind: "count"; value: number; suffix: string; label: string }
  | { kind: "text"; text: string; label: string };

export type Mood =
  | "takjub"
  | "kagum"
  | "senang"
  | "tertawa"
  | "khawatir"
  | "sedih"
  | "tenang"
  | "bangga"
  | "berani"
  | "lega"
  | "semangat";

export interface SegCfg {
  template: string;
  headline: string;
  big?: BigSpec;
  accent: string;
  mood: Mood;
  footage?: string; // file di public/footage/, dipakai sebagai latar adegan
}

export const ACCENTS = ["#F87171", "#FB7185", "#FBBF24", "#34D399", "#22D3EE", "#A78BFA"];

export const CFG: Record<number, SegCfg> = {
  1: { template: "femur", headline: "TULANG PAHAMU LEBIH KUAT DARI BETON", big: { kind: "text", text: "FEMUR", label: "TULANG TERPANJANG & TERKUAT" }, accent: "#FBBF24", mood: "takjub" },
  2: { template: "steelbone", headline: "TULANG LEBIH KUAT DARI BAJA & BETON", big: { kind: "text", text: "PER BERAT", label: "LEBIH KUAT DARI BAJA" }, accent: "#F87171", mood: "kagum" },
  3: { template: "babybones", headline: "BAYI LAHIR DENGAN 300 TULANG", big: { kind: "text", text: "300 → 206", label: "TULANG MENYATU SAAT TUMBUH" }, accent: "#FB7185", mood: "senang" },
  4: { template: "stapes", headline: "TULANG TERKECIL: STAPES DI TELINGA", big: { kind: "text", text: "BEBERAPA MM", label: "UKURAN STAPES" }, accent: "#22D3EE", mood: "takjub" },
  5: { template: "handsfeet", headline: "SEPARUH TULANGMU DI TANGAN & KAKI", big: { kind: "text", text: ">50%", label: "TULANG DI TANGAN & KAKI" }, accent: "#A78BFA", mood: "bangga" },
  6: { template: "masseter", headline: "OTOT RAHANGMU PALING KUAT MENGGIGIT", big: { kind: "text", text: "MASSETER", label: "OTOT TERKUAT BERDASAR GIGITAN" }, accent: "#F87171", mood: "kagum" },
  7: { template: "gluteus", headline: "OTOT TERBESAR: GLUTEUS MAXIMUS", big: { kind: "text", text: "GLUTEUS MAXIMUS", label: "PENJAGA TEGAKMU" }, accent: "#A78BFA", mood: "semangat" },
  8: { template: "heartmuscle", headline: "OTOT JANTUNG: TAK PERNAH LIBUR", big: { kind: "text", text: "SEUMUR HIDUP", label: "BEKERJA TANPA HENTI" }, accent: "#FB7185", mood: "kagum" },
  9: { template: "muscles600", headline: "600+ OTOT RANGKA DI TUBUHMU", big: { kind: "count", value: 600, suffix: "+", label: "OTOT RANGKA MANUSIA" }, accent: "#34D399", mood: "takjub" },
  10: { template: "pullonly", headline: "OTOT HANYA MENARIK, TAK PERNAH MENDORONG", big: { kind: "text", text: "TARIK SAJA", label: "CARA KERJA OTOT" }, accent: "#FBBF24", mood: "takjub" },
  11: { template: "morningheight", headline: "KAMU LEBIH TINGGI DI PAGI HARI", big: { kind: "text", text: "PAGI > MALAM", label: "CAKRAM MENGEMBANG SAAT TIDUR" }, accent: "#22D3EE", mood: "takjub" },
  12: { template: "renewal", headline: "KERANGKAMU DIGANTI TIAP 10 TAHUN", big: { kind: "text", text: "±10 TAHUN", label: "SIKLUS PEMBARUAN TULANG" }, accent: "#FBBF24", mood: "tenang" },
  13: { template: "calcium", headline: "KALSIUM: MINERAL UTAMA TULANG", big: { kind: "text", text: "KALSIUM", label: "JUGA UNTUK SARAF & OTOT" }, accent: "#F8FAFC", mood: "senang" },
  14: { template: "vitamind", headline: "VITAMIN D: PENUNTUN KALSIUM", big: { kind: "text", text: "VITAMIN D", label: "BANTU SERAP KALSIUM" }, accent: "#FBBF24", mood: "senang" },
  15: { template: "weighttrain", headline: "ANGKAT BEBAN = TULANG MAKIN PADAT", big: { kind: "text", text: "OLAHRAGA BEBAN", label: "RANGSANG TULANG PADAT" }, accent: "#34D399", mood: "semangat", footage: "footage/seg-15.mp4" },
  16: { template: "knee", headline: "LUTUTMU: SENDI TERBESAR & PALING RUMIT", big: { kind: "text", text: "SENDI LUTUT", label: "TERBESAR & KOMPLEKS" }, accent: "#22D3EE", mood: "kagum" },
  17: { template: "patella", headline: "TEMPURUNG LUTUT: PERISAI DI TENDON", big: { kind: "text", text: "SESAMOID TERBESAR", label: "TERTANAM DI TENDON" }, accent: "#FB7185", mood: "bangga" },
  18: { template: "hyoid", headline: "TULANG HYOID: MELAYANG SENDIRIAN", big: { kind: "text", text: "HYOID", label: "TAK TERHUBUNG TULANG LAIN" }, accent: "#34D399", mood: "tenang" },
  19: { template: "enamel", headline: "GIGIMU BUKAN TULANG — ENAMEL TERKERAS!", big: { kind: "text", text: "ENAMEL", label: "ZAT TERKERAS DI TUBUH" }, accent: "#FBBF24", mood: "takjub" },
  20: { template: "eyemuscle", headline: "OTOT MATAMU PALING CEPAT & AKTIF", big: { kind: "text", text: "OTOT MATA", label: "TERCEPAT & PALING AKTIF" }, accent: "#22D3EE", mood: "semangat" },
  21: { template: "diaphragm", headline: "DIAFRAGMA: KUBAH PENAPASMU", big: { kind: "text", text: "DIAFRAGMA", label: "OTOT UTAMA PERNAPASAN" }, accent: "#FB7185", mood: "tenang" },
  22: { template: "cramp", headline: "KRAM: OTOTMU MINTA TOLONG", big: { kind: "text", text: "KRAM", label: "LELAH • DEHIDRASI • ELEKTROLIT" }, accent: "#FBBF24", mood: "khawatir" },
  23: { template: "fibers", headline: "SPRINTER VS PELARI MARATON: SERAT OTOT", big: { kind: "text", text: "SPRINT VS MARATON", label: "SEBAGIAN GENETIK" }, accent: "#F87171", mood: "semangat", footage: "footage/seg-23.mp4" },
  24: { template: "sarcopenia", headline: "OTOT MENYUSUT SEIRING USIA — BISA DILAWAN", big: { kind: "text", text: "SARKOPENIA", label: "DILAWAN LATIHAN + PROTEIN" }, accent: "#34D399", mood: "semangat", footage: "footage/seg-24.mp4" },
  25: { template: "cartilage", headline: "TULANG RAWAN: TANPA PEMBULUH DARAH", big: { kind: "text", text: "TANPA PEMBULUH", label: "SEMBUH LEBIH LAMBAT" }, accent: "#22D3EE", mood: "khawatir" },
  26: { template: "callus", headline: "TULANG PATAH SEMBUH LEWAT KALUS", big: { kind: "text", text: "KALUS", label: "DIBENTUK ULANG JADI TULANG KUAT" }, accent: "#34D399", mood: "lega" },
  27: { template: "posture", headline: "POSTURMU MENENTUKAN NYERI PUNGGUNGMU", big: { kind: "text", text: "POSTUR + OTOT", label: "NYERI PUNGGUNG KANTORAN" }, accent: "#A78BFA", mood: "tenang" },
};

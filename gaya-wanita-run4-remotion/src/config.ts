// Visual configuration per segment — Gaya Wanita Hari Ini run4 (Remotion, 100% motion grafis ILUSTRATIF).
// Topik: "Nutrisi & Hormon Wanita" (30 fakta orisinal, naskah-segmen/seg-01..30.txt).
// pose = pose karakter animasi pendamping "Mira" (aturan edit baru 2026-12-07 22:46 WIB:
// karakter BERGERAK + BEREAKSI menemani narasi, bukan stiker diam).
export type BigSpec =
  | { kind: "count"; value: number; suffix: string; label: string }
  | { kind: "text"; text: string; label: string };

export type Pose = "walk" | "lift" | "stretch" | "point" | "nod" | "balance" | "rest" | "cheer";

export interface SegCfg {
  template: string;
  headline: string;
  big: BigSpec;
  accent: string;
  pose: Pose;
}

export const CFG: Record<number, SegCfg> = {
  1: { template: "iron", headline: "ZAT BESI: 18 LAWAN 8", big: { kind: "text", text: "18 mg", label: "ZAT BESI WANITA / HARI — PRIA CUMA 8 MG" }, accent: "#EF4444", pose: "point" },
  2: { template: "anemia", headline: "SEPERTIGA WANITA ANEMIA", big: { kind: "text", text: "30%", label: "WANITA USIA SUBUR ALAMI ANEMIA" }, accent: "#F87171", pose: "nod" },
  3: { template: "bone", headline: "TULANGMU BANK KALSIUM", big: { kind: "text", text: "1.000 mg", label: "KALSIUM / HARI UNTUK WANITA" }, accent: "#FDE68A", pose: "point" },
  4: { template: "vitD", headline: "VITAMIN D: DOMPET KALSIUM", big: { kind: "text", text: "15 MNT", label: "BERJEMUR PAGI, 3× / MINGGU" }, accent: "#FCD34D", pose: "cheer" },
  5: { template: "fiber", headline: "SERAT: SAPU USUSMU", big: { kind: "text", text: "25 g", label: "SERAT / HARI UNTUK WANITA" }, accent: "#6EE7B7", pose: "walk" },
  6: { template: "water", headline: "OTAKMU 73% AIR", big: { kind: "text", text: "2,7 L", label: "TOTAL AIR / HARI (MAKANAN + MINUMAN)" }, accent: "#38BDF8", pose: "point" },
  7: { template: "protein", headline: "PROTEIN BUKAN CUMA ATLET", big: { kind: "text", text: "0,8 g/kg", label: "PROTEIN / KG BERAT BADAN / HARI" }, accent: "#FDBA74", pose: "lift" },
  8: { template: "sugarcube", headline: "SATU GELAS LEWATI BATAS", big: { kind: "text", text: "25 g", label: "BATAS GULA TAMBAHAN WANITA / HARI" }, accent: "#F472B6", pose: "point" },
  9: { template: "greens", headline: "FOLAT: 400 MIKROGRAM", big: { kind: "text", text: "400 mcg", label: "ASAM FOLAT / HARI, WANITA USIA SUBUR" }, accent: "#6EE7B7", pose: "nod" },
  10: { template: "cycle", headline: "ORKESTRA HORMON 28 HARI", big: { kind: "text", text: "28 HARI", label: "SIKLUS ESTROGEN & PROGESTERON" }, accent: "#FDA4AF", pose: "nod" },
  11: { template: "rise", headline: "SEBELUM HAID: MESIN MEMANAS", big: { kind: "text", text: "+100–300", label: "KALORI TERBAKAR LEBIH BANYAK / HARI" }, accent: "#FDBA74", pose: "stretch" },
  12: { template: "crave", headline: "NGIDAM COKELAT ADA ALASANNYA", big: { kind: "text", text: "70%", label: "KAKAO — COKELAT HITAM SEPOTONG CUKUP" }, accent: "#D97706", pose: "cheer" },
  13: { template: "night", headline: "KURANG TIDUR = LAPAR PALSU", big: { kind: "text", text: "GHRELIN NAIK", label: "HORMON LAPAR NAIK, LEPTIN TURUN" }, accent: "#C4B5FD", pose: "rest" },
  14: { template: "breakfast", headline: "SARAPAN: BENSIN PENUH", big: { kind: "text", text: "PROTEIN PAGI", label: "KENYANG SAMPAI MAKAN SIANG" }, accent: "#FCD34D", pose: "nod" },
  15: { template: "mag", headline: "MAGNESIUM SANG MULTITUGAS", big: { kind: "text", text: "310–320 mg", label: "MAGNESIUM / HARI UNTUK WANITA" }, accent: "#C4B5FD", pose: "rest" },
  16: { template: "fish", headline: "OTAKMU 60% LEMAK", big: { kind: "text", text: "2× / MINGGU", label: "IKAN BERLEMAK UNTUK OTAK & MOOD" }, accent: "#38BDF8", pose: "point" },
  17: { template: "coffee", headline: "KOPI: TEMAN, BUKAN MUSUH", big: { kind: "text", text: "400 mg", label: "BATAS AMAN KAFEIN / HARI" }, accent: "#D97706", pose: "point" },
  18: { template: "tea", headline: "TEH SETELAH MAKAN? TUNGGU DULU", big: { kind: "text", text: "1–2 JAM", label: "JARAK TEH/KOPI SETELAH MAKAN" }, accent: "#FDBA74", pose: "nod" },
  19: { template: "plate", headline: "JERUK NIPIS DI ATAS BAYAM", big: { kind: "text", text: "VITAMIN C", label: "LIPATGANDAKAN SERAPAN ZAT BESI" }, accent: "#6EE7B7", pose: "point" },
  20: { template: "gut", headline: "TRILIUNAN TEMAN DI USUSMU", big: { kind: "text", text: "TRILIUNAN", label: "BAKTERI BAIK DI DALAM USUSMU" }, accent: "#6EE7B7", pose: "cheer" },
  21: { template: "mealclock", headline: "TUBUHMU SUKA JADWAL", big: { kind: "text", text: "3× / HARI", label: "MAKAN TERATUR JAGA GULA DARAH" }, accent: "#FCD34D", pose: "nod" },
  22: { template: "sugar", headline: "GULA DARAH ROLLER COASTER", big: { kind: "text", text: "NAIK–TURUN", label: "MANIS CEPAT NAIK, CEPAT JATUH" }, accent: "#F472B6", pose: "point" },
  23: { template: "glow", headline: "KOLAGEN BUTUH VITAMIN C", big: { kind: "text", text: "VITAMIN C", label: "BAHAN BAKU KOLAGEN KULITMU" }, accent: "#FDBA74", pose: "point" },
  24: { template: "pair", headline: "PASANGAN TEPAT DI PIRING", big: { kind: "text", text: "BAYAM + TOMAT", label: "ZAT BESI + VITAMIN C = TERSERAP" }, accent: "#6EE7B7", pose: "cheer" },
  25: { template: "spot", headline: "JERAWAT SEBELUM HAID", big: { kind: "text", text: "PROGESTERON", label: "MEMICU MINYAK BERLEBIH" }, accent: "#FDA4AF", pose: "nod" },
  26: { template: "drop", headline: "AIR: PELEMBAP PERTAMA", big: { kind: "text", text: "2% SAJA", label: "DEHIDRASI TURUNKAN FOKUS & ENERGI" }, accent: "#38BDF8", pose: "point" },
  27: { template: "late", headline: "MAKAN MALAM? JANGAN MELEPET TIDUR", big: { kind: "text", text: "2–3 JAM", label: "JARAK MAKAN MALAM & WAKTU TIDUR" }, accent: "#C4B5FD", pose: "rest" },
  28: { template: "myplate", headline: "ISI PIRINGKU: SETENGAH SAYUR", big: { kind: "text", text: "½ SAYUR", label: "½ SAYUR & BUAH, ¼ KARBO, ¼ LAUK" }, accent: "#6EE7B7", pose: "point" },
  29: { template: "full", headline: "SERAT = KENYANG LAMA", big: { kind: "text", text: "25 g", label: "SERAT / HARI, KENYANG TANPA TERSIKSA" }, accent: "#FDBA74", pose: "walk" },
  30: { template: "choice", headline: "FAKTA MANA PALING MENGEJUTKAN?", big: { kind: "text", text: "TULIS DI KOMENTAR", label: "FAKTA NOMOR BERAPA PALING BIKIN KAGET?" }, accent: "#F472B6", pose: "cheer" },
};

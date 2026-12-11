// Visual configuration per segment — Dunia Hewan Liar run5 (Remotion, KOMBINASI).
// Facts/numbers come ONLY from the locked stock entry #029 (26 Hewan Malam
// yang Ternyata Punya Kekuatan Super!). Visual utama: kartun/animasi SVG
// ilustratif (GAYA ZACK) latar malam gelap biru/ungu + footage bebas lisensi
// tercatat (Wikimedia Commons, CC BY/CC0 — lihat SUMBER_LISENSI.md).
export type BigSpec =
  | { kind: "count"; value: number; suffix: string; label: string }
  | { kind: "text"; text: string; label: string };

export interface SegCfg {
  template: string;
  headline: string;
  big?: BigSpec;
  accent: string;
  footage?: string;
}

export const CFG: Record<number, SegCfg> = {
  1: { template: "owl", headline: "KEPALA BERPUTAR 270 DERAJAT", big: { kind: "count", value: 270, suffix: " DERAJAT", label: "KEPALA BURUNG HANTU BERPUTAR" }, accent: "#FBBF24", footage: "footage/seg-01.mp4" },
  2: { template: "moth", headline: "TELINGA PENDETEKSI SONAR", big: { kind: "text", text: "RADAR DINI", label: "NGENGAT DENGAR SONAR KELELAWAR" }, accent: "#38BDF8" },
  3: { template: "gecko", headline: "BERJALAN DI LANGIT-LANGIT", big: { kind: "text", text: "TANPA JATUH", label: "TOKEK LAWAN GRAVITASI" }, accent: "#4ADE80" },
  4: { template: "firefly", headline: "CAHAYA DINGIN 100% EFISIEN", big: { kind: "count", value: 100, suffix: "%", label: "CAHAYA KUNANG-KUNANG JADI CAHAYA" }, accent: "#FDE047" },
  5: { template: "civet", headline: "PETANI KOPI DIAM-DIAM", big: { kind: "text", text: "PENYEBAR BIJI", label: "LUWAK SEBARKAN BIJI KOPI" }, accent: "#FB923C" },
  6: { template: "hedgehog", headline: "DURI DARI RAMBUT MENGERAS", big: { kind: "text", text: "BENTENG JALAN", label: "LANDAK — DURI DARI KERATIN" }, accent: "#F472B6" },
  7: { template: "raccoon", headline: "MENCUCI UNTUK MERASAKAN", big: { kind: "text", text: "TANGAN PEKA", label: "RAKUN MERABA DENGAN TANGAN BASAH" }, accent: "#7DD3FC" },
  8: { template: "vampirebat", headline: "BERBAGI DARAH DEMI TEMAN", big: { kind: "text", text: "BERBAGI = HIDUP", label: "KELELAWAR VAMPIR BAGI DARAH" }, accent: "#FB7185", footage: "footage/seg-08.mp4" },
  9: { template: "cat", headline: "MATA MENYALA DI GELAP", big: { kind: "text", text: "LAPISAN PEMANTUL", label: "MATA KUCING TANGKAP CAHAYA 2X" }, accent: "#A3E635" },
  10: { template: "cricket", headline: "BERNYANYI DENGAN SAYAP", big: { kind: "text", text: "BIOLA MINI", label: "JANGKRIK GESEK SAYAP" }, accent: "#FBBF24" },
  11: { template: "glassfrog", headline: "TUBUH TEMBUS PANDANG", big: { kind: "text", text: "HILANG SAAT TIDUR", label: "KATAK KACA SEMBUNYIKAN DARAH" }, accent: "#34D399" },
  12: { template: "tarsier", headline: "MATA SEBESAR OTAKNYA", big: { kind: "text", text: "MATA TERBESAR", label: "TARSIUS — MATA VS TUBUH" }, accent: "#C084FC" },
  13: { template: "kiwi", headline: "HIDUNG DI UJUNG PARUH", big: { kind: "text", text: "SATU-SATUNYA", label: "KIWI — HIDUNG DI UJUNG PARUH" }, accent: "#F59E0B" },
  14: { template: "ayeaye", headline: "MENGETUK KAYU CARI LARVA", big: { kind: "text", text: "PENGETUK KAYU", label: "AYE-AYE — JARI SEPERTI SUMPIT" }, accent: "#38BDF8" },
  15: { template: "sugarglider", headline: "MELUNCUR LEBIH DARI 50 METER", big: { kind: "count", value: 50, suffix: " M", label: "SUGAR GLIDER MELUNCUR ANTAR POHON" }, accent: "#7DD3FC" },
  16: { template: "pangolin", headline: "BERJALAN DENGAN BUKU JARI", big: { kind: "text", text: "CAKAR TETAP TAJAM", label: "TRENGGILING JAGA CAKAR" }, accent: "#A78BFA" },
  17: { template: "loris", headline: "LAMBAT TAPI BERBISA", big: { kind: "text", text: "PRIMATA BERBISA", label: "KUKANG — LAMBAT + BERBISA" }, accent: "#FB923C" },
  18: { template: "wolf", headline: "MELOLONG BUKAN KE BULAN", big: { kind: "text", text: "PERCAKAPAN JAUH", label: "SERIGALA LOLONG UNTUK KAWANAN" }, accent: "#E2E8F0" },
  19: { template: "fox", headline: "BERBURU PAKAI MEDAN MAGNET", big: { kind: "text", text: "KOMPAS DI KEPALA", label: "RUBAH BACA MEDAN MAGNET BUMI" }, accent: "#38BDF8" },
  20: { template: "molerat", headline: "TAHAN TANPA OKSIGEN", big: { kind: "text", text: "TEROWONGAN GELAP", label: "TIKUS MOL — TAHAN OKSIGEN TIPIS" }, accent: "#F472B6" },
  21: { template: "binturong", headline: "BAU POPCORN MENTEGA", big: { kind: "text", text: "BAU POPCORN", label: "BINTURONG — TANDA PENGENAL" }, accent: "#FDE047" },
  22: { template: "opossum", headline: "PURA-PURA MATI OTOMATIS", big: { kind: "text", text: "AKTING OTOMATIS", label: "OPOSUM — TUBUH YANG BERAKTING" }, accent: "#A3E635" },
  23: { template: "horseshoebat", headline: "SONAR LEWAT HIDUNG", big: { kind: "text", text: "RADAR HIDUNG", label: "KELELAWAR TAPAL KUDA" }, accent: "#22D3EE" },
  24: { template: "horseshoecrab", headline: "DARAH BIRU PENGUJI OBAT", big: { kind: "text", text: "DARAH BIRU", label: "BELANGKAS UJI OBAT & VAKSIN" }, accent: "#38BDF8" },
  25: { template: "earthworm", headline: "KELUAR SAAT LEMBAP", big: { kind: "text", text: "JADWAL MALAM", label: "CACING TANAH — EMBUN MALAM" }, accent: "#4ADE80" },
  26: { template: "lunamoth", headline: "HIDUP SEMINGGU TANPA MAKAN", big: { kind: "text", text: "7 HARI", label: "NGENGAT LUNA DEWASA TANPA MAKAN" }, accent: "#86EFAC" },
};

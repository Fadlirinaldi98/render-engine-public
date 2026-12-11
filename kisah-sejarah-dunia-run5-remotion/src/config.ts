// Visual configuration per segment — Kisah Sejarah Dunia run5 (Remotion, KOMBINASI).
// Standar visual: kartun/animasi SVG ilustratif (visual utama) + footage bebas lisensi
// tercatat di SUMBER_LISENSI.md pada segmen 1, 20, 21 (acuan @saifulhidayat4k).
// Facts/numbers come ONLY from stock entry #045 + naskah-based visual ideation
// (RISET_GEMINI.md — Gemini timeout, ideasi dari naskah).
// focus = [x, y] in the 1600x700 scene viewBox: main object highlighted on shot 3 (Gaya Zack close-up).
// mood drives the historian mascot expression: "happy" | "serious" | "amazed".
export type BigSpec =
  | { kind: "count"; value: number; suffix: string; label: string }
  | { kind: "text"; text: string; label: string };

export interface SegCfg {
  template: string;
  headline: string;
  big?: BigSpec;
  accent: string;
  focus: [number, number];
  mood: "happy" | "serious" | "amazed";
  footage?: string;
}

export const CFG: Record<number, SegCfg> = {
  1: { template: "emu", headline: "AUSTRALIA KALAH PERANG LAWAN BURUNG", big: { kind: "count", value: 50, suffix: " KM/JAM", label: "LARI EMU — PELURU TENTARA MELESET SEMUA" }, accent: "#F59E0B", focus: [800, 330], mood: "amazed", footage: "footage/seg-01.mp4" },
  2: { template: "bucket", headline: "PERANG BESAR KARENA SEBUAH EMBER", big: { kind: "text", text: "2.000 JIWA", label: "TEWAS DALAM PERANG EMBER 1325" }, accent: "#B45309", focus: [800, 330], mood: "amazed" },
  3: { template: "zanzibar", headline: "PERANG PALING PENDEK: CUMA 38 MENIT", big: { kind: "count", value: 38, suffix: " MENIT", label: "PERANG INGGRIS-ZANZIBAR 1896 — TERPENDEK DALAM SEJARAH" }, accent: "#38BDF8", focus: [800, 330], mood: "amazed" },
  4: { template: "liechtenstein", headline: "BERANGKAT 80 TENTARA, PULANG 81", big: { kind: "text", text: "80 → 81", label: "TENTARA BERANGKAT 1866, PULANG BERTAMBAH SATU" }, accent: "#34D399", focus: [800, 330], mood: "happy" },
  5: { template: "pig", headline: "SEEKOR BABI HAMPIR MEMICU PERANG", big: { kind: "text", text: "10 DOLAR", label: "HARGA BABI YANG HAMPIR MEMICU PERANG AS-INGGRIS" }, accent: "#F472B6", focus: [800, 330], mood: "amazed" },
  6: { template: "hans", headline: "PERANG BOTOL MINUMAN SELAMA 50 TAHUN", big: { kind: "text", text: "2022 DAMAI", label: "PULAU HANS AKHIRNYA DIBAGI DUA — TANPA SATU PELURU" }, accent: "#7DD3FC", focus: [800, 330], mood: "happy" },
  7: { template: "losangeles", headline: "MERIAM MENEMBAK LANGIT KOSONG", big: { kind: "text", text: "0 PESAWAT", label: "PESAWAT MUSUH DITEMUKAN — TAPI MERIAM MENEMBAK BERJAM-JAM" }, accent: "#A78BFA", focus: [800, 330], mood: "serious" },
  8: { template: "wojtek", headline: "BERUANG YANG JADI TENTARA RESMI", big: { kind: "text", text: "KOPRAL WOJTEK", label: "BERUANG TENTARA POLANDIA — PEMBAWA AMUNISI MONTE CASSINO" }, accent: "#92400E", focus: [800, 330], mood: "happy" },
  9: { template: "ghostarmy", headline: "TENTARA HANTU DENGAN TANK BALON", big: { kind: "count", value: 1100, suffix: " ORANG", label: "SENIMAN & AKTOR YANG MENIPU NAZI DENGAN TANK KARET" }, accent: "#94A3B8", focus: [800, 330], mood: "amazed" },
  10: { template: "gunnerside", headline: "9 ORANG MENGHENTIKAN BOM ATOM NAZI", big: { kind: "count", value: 9, suffix: " ORANG", label: "KOMANDO NORWEGIA MELEDAKKAN PABRIK AIR BERAT 1943" }, accent: "#38BDF8", focus: [800, 330], mood: "serious" },
  11: { template: "madjack", headline: "PRAJURIT YANG BERPERANG DENGAN PEDANG", big: { kind: "count", value: 42, suffix: " TAWANAN", label: "DITAWAN MAD JACK CHURCHILL SENDIRIAN DI NORWEGIA" }, accent: "#FACC15", focus: [800, 330], mood: "amazed" },
  12: { template: "englishcivil", headline: "PERANG YANG MEMENGGAL SEORANG RAJA", big: { kind: "text", text: "1649", label: "RAJA CHARLES I DIEKSEKUSI — RAJA PERTAMA DIADILI RAKYAT" }, accent: "#7C3AED", focus: [800, 330], mood: "serious" },
  13: { template: "agincourt", headline: "5.000 PEMANAH KALAHKAN 20.000 TENTARA", big: { kind: "text", text: "6.000 VS 20.000", label: "INGGRIS VS PRANCIS DI AGINCOURT 1415 — LUMPUR MENANG" }, accent: "#65A30D", focus: [800, 330], mood: "amazed" },
  14: { template: "malta", headline: "700 KESATRIA TAHAN 40.000 TENTARA", big: { kind: "text", text: "700 VS 40.000", label: "PENGEPUNGAN MALTA 1565 — 4 BULAN BERTAHAN" }, accent: "#F97316", focus: [800, 330], mood: "serious" },
  15: { template: "hundredyears", headline: "PERANG 100 TAHUN YANG 116 TAHUN", big: { kind: "count", value: 116, suffix: " TAHUN", label: "1337–1453 — LEBIH LAMA DARI SATU ABAD" }, accent: "#F59E0B", focus: [800, 330], mood: "amazed" },
  16: { template: "alexander", headline: "RAJA YANG TIDAK PERNAH KALAH", big: { kind: "text", text: "0 KALAH", label: "ALEXANDER AGUNG — TAK PERNAH KALAH SEUMUR HIDUP" }, accent: "#EAB308", focus: [800, 330], mood: "amazed" },
  17: { template: "hannibal", headline: "GAJAH MENYEBERANGI PEGUNUNGAN ALPEN", big: { kind: "count", value: 37, suffix: " GAJAH", label: "GAJAH PERANG HANNIBAL MELINTASI ALPEN 218 SM" }, accent: "#60A5FA", focus: [800, 330], mood: "amazed" },
  18: { template: "spartacus", headline: "BUDAK YANG MENANTANG ROMA", big: { kind: "count", value: 120000, suffix: "", label: "BUDAK BERGABUNG DENGAN SPARTACUS MELAWAN ROMA" }, accent: "#DC2626", focus: [800, 330], mood: "serious" },
  19: { template: "opium", headline: "PERANG KARENA CANDU", big: { kind: "count", value: 400, suffix: " JUTA JIWA", label: "PENDUDUK TIONGKOK SAAT KALAH DARI INGGRIS" }, accent: "#14B8A6", focus: [800, 330], mood: "serious" },
  20: { template: "midway", headline: "4 KAPAL INDUK TENGGELAM DALAM SEHARI", big: { kind: "count", value: 4, suffix: " KAPAL INDUK", label: "JEPANG KEHILANGAN 4 KAPAL INDUK DI MIDWAY 1942" }, accent: "#2563EB", focus: [800, 330], mood: "serious", footage: "footage/seg-20.mp4" },
  21: { template: "dday", headline: "INVASI LAUT TERBESAR DALAM SEJARAH", big: { kind: "count", value: 156000, suffix: " TENTARA", label: "MENDARAT DI NORMANDIA 6 JUNI 1944" }, accent: "#475569", focus: [800, 330], mood: "serious", footage: "footage/seg-21.mp4" },
  22: { template: "korea", headline: "PERANG YANG TIDAK PERNAH RESMI BERAKHIR", big: { kind: "text", text: "1953", label: "GENCATAN SENJATA — BUKAN PERJANJIAN DAMAI" }, accent: "#16A34A", focus: [800, 330], mood: "serious" },
  23: { template: "cuba", headline: "13 HARI DUNIA DI UJUNG KIAMAT", big: { kind: "count", value: 13, suffix: " HARI", label: "KRISIS RUDAL KUBA 1962 — SELANGKAH DARI PERANG NUKLIR" }, accent: "#EF4444", focus: [800, 330], mood: "serious" },
  24: { template: "arkhipov", headline: "SATU ORANG MENOLAK KIAMAT NUKLIR", big: { kind: "text", text: "1 SUARA MENOLAK", label: "VASILI ARKHIPOV MENOLAK TORPEDO NUKLIR 1962" }, accent: "#0EA5E9", focus: [800, 330], mood: "serious" },
  25: { template: "petrov", headline: "ALARM PALSU YANG DIABAIKAN", big: { kind: "count", value: 5, suffix: " RUDAL PALSU", label: "STANISLAV PETROV MENILAI ALARM 1983 SEBAGAI KESALAHAN SISTEM" }, accent: "#F59E0B", focus: [800, 330], mood: "serious" },
  26: { template: "falkland", headline: "PERANG 74 HARI DI UJUNG DUNIA", big: { kind: "count", value: 74, suffix: " HARI", label: "PERANG FALKLAND 1982 — ARMADA BERLAYAR 13.000 KM" }, accent: "#38BDF8", focus: [800, 330], mood: "serious" },
  27: { template: "gurkha", headline: "PASUKAN ELITE SELAMA 200 TAHUN", big: { kind: "count", value: 200, suffix: "+ TAHUN", label: "GURKHA BERTUGAS UNTUK INGGRIS SEJAK 1815" }, accent: "#16A34A", focus: [800, 330], mood: "happy" },
};

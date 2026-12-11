// Visual configuration per segment — Tekno Masa Depan run3 (Remotion).
// Standar visual BARU: KOMBINASI kartun/animasi (utama) + footage bebas
// lisensi Mixkit sebagai latar di segmen 16, 17, 22 (lihat SUMBER_LISENSI.md).
// Gaya Zack (satu objek utama per adegan, slow zoom/pan, close-up + highlight,
// adegan progresif) + aturan edit baru 2026-12-07 22:46 WIB: maskot "Bolt"
// bergerak + bereaksi, subtitle Poppins Bold, frame baru tiap <=4 detik.
// Shorts: segmen 1, 10, 20, 21 (referensi Xenost).
// Facts/numbers come ONLY from stock entry #059.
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

export const ACCENTS = ["#22D3EE", "#A78BFA", "#F472B6", "#34D399", "#FBBF24"];

export const CFG: Record<number, SegCfg> = {
  1: { template: "eniac", headline: "KOMPUTER PERTAMA BERAT 27 TON", big: { kind: "count", value: 27, suffix: " TON", label: "BERAT KOMPUTER ENIAC" }, accent: "#22D3EE", mood: "takjub" },
  2: { template: "harddisk", headline: "HARD DISK 5 MB SEBESAR 2 KULKAS", big: { kind: "text", text: "5 MB", label: "KAPASITAS HARD DISK IBM 1956" }, accent: "#A78BFA", mood: "kagum" },
  3: { template: "apollo", headline: "KOMPUTER APOLLO KALAH DARI HP", big: { kind: "text", text: "LEBIH LEMAH", label: "KOMPUTER APOLLO VS HP MURAH" }, accent: "#F472B6", mood: "takjub" },
  4: { template: "ada", headline: "PROGRAMMER PERTAMA: PEREMPUAN", big: { kind: "text", text: "ABAD 19", label: "ADA LOVELACE MENULIS ALGORITMA" }, accent: "#34D399", mood: "kagum" },
  5: { template: "bug", headline: "NGENGAT ASLI DI DALAM KOMPUTER", big: { kind: "text", text: "1947", label: "TAHUN NGENGAT DITEMUKAN DI HARVARD" }, accent: "#FBBF24", mood: "tertawa" },
  6: { template: "mouse", headline: "MOUSE PERTAMA DARI KAYU", big: { kind: "text", text: "1960-AN", label: "DOUG ENGELBART MEMBUAT MOUSE" }, accent: "#22D3EE", mood: "senang" },
  7: { template: "terminal", headline: "LAYAR CUMA TEKS HIJAU-ORANYE", big: { kind: "text", text: "TEKS SAJA", label: "TANPA GAMBAR, TANPA IKON" }, accent: "#A78BFA", mood: "tenang" },
  8: { template: "floppy", headline: "FLOPPY MENYUSUT JADI 3,5 INCI", big: { kind: "text", text: "8 → 3,5 INCI", label: "UKURAN FLOPPY DISK MENYUSUT" }, accent: "#F472B6", mood: "kagum" },
  9: { template: "cd", headline: "1 CD = RATUSAN DISKET", big: { kind: "text", text: "700 MB", label: "CD VS FLOPPY 1,44 MB" }, accent: "#34D399", mood: "takjub" },
  10: { template: "dialup", headline: "INTERNET BERISIK LEWAT TELEPON", big: { kind: "text", text: "DIAL-UP", label: "MODEM LEWAT SALURAN TELEPON" }, accent: "#FBBF24", mood: "tertawa" },
  11: { template: "searchold", headline: "MESIN PENCARI SEBELUM GOOGLE", big: { kind: "text", text: "DIKURASI MANUSIA", label: "ALTAVISTA • LYCOS • YAHOO" }, accent: "#22D3EE", mood: "kagum" },
  12: { template: "mosaic", headline: "MOSAIC BUKA PINTU INTERNET", big: { kind: "text", text: "1993", label: "BROWSER GRAFIS PERTAMA POPULER" }, accent: "#A78BFA", mood: "semangat" },
  13: { template: "wifi", headline: "WI-FI AWAL SELAMBAT SIPUT", big: { kind: "text", text: "AKHIR 1990-AN", label: "WI-FI KOMERSIAL PERTAMA" }, accent: "#F472B6", mood: "tenang" },
  14: { template: "bluetooth", headline: "BLUETOOTH DARI RAJA VIKING", big: { kind: "text", text: "RAJA HARALD", label: "PENYATU SUKU DENMARK" }, accent: "#34D399", mood: "bangga" },
  15: { template: "usb", headline: "USB 1996: SATU COLOKAN SAJA", big: { kind: "text", text: "1996", label: "TAHUN USB PERTAMA MUNCUL" }, accent: "#FBBF24", mood: "senang" },
  16: { template: "appleibm", headline: "APPLE II & IBM PC MASUK RUMAH", big: { kind: "text", text: "SUKSES MASSAL", label: "KOMPUTER PRIBADI PERTAMA" }, accent: "#22D3EE", mood: "bangga", footage: "footage/seg-16.mp4" },
  17: { template: "fortran", headline: "FORTRAN: BAHASA DARI 1950-AN", big: { kind: "text", text: "1950-AN", label: "BAHASA TINGKAT TINGGI PERTAMA" }, accent: "#A78BFA", mood: "kagum", footage: "footage/seg-17.mp4" },
  18: { template: "osgui", headline: "DARI TEKS HITAM KE JENDELA WARNA", big: { kind: "text", text: "GUI", label: "MACINTOSH & WINDOWS MEMOPULERKAN" }, accent: "#F472B6", mood: "semangat" },
  19: { template: "email", headline: "EMAIL LEBIH TUA DARI WEB", big: { kind: "text", text: "1 DEKADE+", label: "EMAIL ADA SEBELUM WEB LAHIR" }, accent: "#34D399", mood: "takjub" },
  20: { template: "camera", headline: "KAMERA 4 KG, 23 DETIK 1 FOTO", big: { kind: "text", text: "4 KG", label: "BERAT KAMERA DIGITAL PERTAMA 1975" }, accent: "#FBBF24", mood: "tertawa" },
  21: { template: "dynatac", headline: "PONSEL BATU BATA 1 KG", big: { kind: "text", text: "30 MENIT", label: "BATERAI DYNATAC UNTUK BICARA" }, accent: "#22D3EE", mood: "tertawa" },
  22: { template: "sms", headline: "SMS PERTAMA: MERRY CHRISTMAS", big: { kind: "text", text: "1992", label: "TAHUN SMS PERTAMA DIKIRIM" }, accent: "#A78BFA", mood: "senang", footage: "footage/seg-22.mp4" },
  23: { template: "spacewar", headline: "GAME PERTAMA DI KOMPUTER RUANGAN", big: { kind: "text", text: "1962", label: "TAHUN SPACEWAR DIBUAT" }, accent: "#F472B6", mood: "semangat" },
  24: { template: "tetris", headline: "TETRIS DARI SOVIET 1984", big: { kind: "text", text: "1984", label: "ALEXEY PAJITNOV MENCIPTAKAN TETRIS" }, accent: "#34D399", mood: "senang" },
  25: { template: "zetta", headline: "INTERNET KINI ZETTABYTE", big: { kind: "text", text: "ZETTABYTE", label: "KAPASITAS INTERNET PER TAHUN" }, accent: "#FBBF24", mood: "kagum" },
};

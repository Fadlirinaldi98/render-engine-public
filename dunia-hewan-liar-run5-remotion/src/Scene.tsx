import React from "react";
import {
  AbsoluteFill,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "./fonts";
import type { SegCfg } from "./config";

// =====================================================================
// Dunia Hewan Liar run5 — KOMBINASI (keputusan user 2026-12-08 23:19):
// kartun/animasi 3D SVG ilustratif sebagai visual utama (GAYA ZACK) +
// footage bebas lisensi tercatat di segmen 1, 8 (Wikimedia Commons
// CC BY-SA 3.0 / CC BY 2.0 — SUMBER_LISENSI.md). Tema: HEWAN MALAM — latar gelap
// biru/ungu + bulan + bintang di tiap segmen. Setiap segmen = adegan
// animasi SVG dalam panggung 1200x800: satu objek utama, slow zoom/pan,
// adegan progresif mengikuti narasi. Angka hanya StatChip kecil terintegrasi.
// Maskot "Rimba" (tunas hijau penasaran, mata besar) menemani narasi di
// tiap segmen: bergerak, berkedip, bereaksi (aturan edit 2026-12-07 22:46).
// Elemen penting di 78% atas frame; zona subtitle bawah bebas.
// =====================================================================

export function rng(seed: number) {
  let a = (seed * 2654435761) % 4294967296;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const TAU = Math.PI * 2;

// ---------- headline ----------
export const Headline: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short" }> = ({ cfg, seg, layout }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 15, stiffness: 140 } });
  const long = layout === "long";
  return (
    <div style={{ position: "absolute", top: long ? 40 : 104, left: long ? 66 : 60, right: long ? undefined : 60, transform: `translateX(${(1 - s) * -50}px)`, opacity: s, fontFamily: FONT }}>
      <div style={{ display: "inline-block", background: cfg.accent, color: "#06283D", fontWeight: 800, fontSize: long ? 19 : 23, padding: "5px 13px", borderRadius: 999, letterSpacing: 2 }}>
        FAKTA {seg} / 26
      </div>
      <div style={{ marginTop: 10, fontSize: long ? 29 : 36, fontWeight: 800, color: "#fff", lineHeight: 1.15, maxWidth: long ? 1150 : 1240, textShadow: "0 3px 14px rgba(0,0,0,.65)" }}>
        {cfg.headline}
      </div>
    </div>
  );
};

// ---------- integrated stat chip ----------
export const StatChip: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!cfg.big) return null;
  const enter = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 120 } });
  const big = cfg.big;
  const num = big.kind === "count"
    ? Math.round(interpolate(frame, [8, Math.round(fps * 1.1) + 8], [0, big.value], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))
    : null;
  const main = big.kind === "count" ? `${num.toLocaleString("id-ID")}${big.suffix}` : big.text;
  const long = layout === "long";
  return (
    <div style={{ position: "absolute", left: long ? 66 : 60, top: long ? 168 : 300, transform: `translateY(${(1 - enter) * 26}px)`, opacity: enter, fontFamily: FONT, background: "rgba(6,24,44,.80)", border: `2px solid ${cfg.accent}88`, borderLeft: `7px solid ${cfg.accent}`, borderRadius: 16, padding: long ? "12px 20px 10px" : "15px 24px 12px", boxShadow: "0 10px 30px rgba(0,0,0,.45)", maxWidth: long ? 520 : 860, zIndex: 5 }}>
      <div style={{ fontSize: long ? 38 : 48, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.05 }}>{main}</div>
      <div style={{ marginTop: 5, fontSize: long ? 16 : 20, fontWeight: 700, color: cfg.accent, letterSpacing: 1.6 }}>{big.label}</div>
    </div>
  );
};

// ---------- shared primitives (stage coords 1200x800) ----------
const Leaves: React.FC<{ seed: number; n?: number; frame: number; tint?: string }> = ({ seed, n = 12, frame, tint = "#BFE9FF" }) => {
  const r = rng(seed);
  const items = Array.from({ length: n }, () => ({ x: 40 + r() * 1120, rad: 4 + r() * 7, sp: 0.25 + r() * 0.6, off: r() * 800, rot: r() * 360 }));
  return (
    <g fill={tint}>
      {items.map((b, i) => {
        const y = ((frame * b.sp + b.off) % 840);
        const x = b.x + Math.sin((frame + b.off) / 40) * 10;
        return <ellipse key={i} cx={x} cy={y} rx={b.rad} ry={b.rad * 0.55} opacity={0.10 + (b.rad / 11) * 0.14} transform={`rotate(${b.rot + frame * 0.2} ${x} ${y})`} />;
      })}
    </g>
  );
};

const Ground: React.FC<{ color?: string }> = ({ color = "#0B2D4D" }) => (
  <path d="M0 800 L0 716 Q 200 684 420 706 Q 640 728 830 700 Q 1030 676 1200 706 L1200 800 Z" fill={color} />
);

// ---------- latar malam: gradient gelap biru/ungu + bintang + bulan ----------
const Night: React.FC<{ seed: number; moonX?: number; moonY?: number; top?: string; bottom?: string; frame: number }> = ({ seed, moonX = 980, moonY = 130, top = "#0B1030", bottom = "#1B1440", frame }) => {
  const r = rng(seed);
  const stars = Array.from({ length: 42 }, () => ({ x: 30 + r() * 1140, y: 20 + r() * 420, s: 1.5 + r() * 3, tw: r() * TAU }));
  return (
    <g>
      <rect x={0} y={0} width={1200} height={800} fill={top} />
      <rect x={0} y={0} width={1200} height={800} fill={bottom} opacity={0.55} />
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#FFFFFF" opacity={0.35 + 0.45 * Math.abs(Math.sin(frame / 24 + s.tw))} />
      ))}
      <circle cx={moonX} cy={moonY} r={86} fill="#FDE68A" opacity={0.18} />
      <circle cx={moonX} cy={moonY} r={64} fill="#FDE68A" opacity={0.95} />
      <circle cx={moonX - 20} cy={moonY - 14} r={10} fill="#EAB308" opacity={0.5} />
      <circle cx={moonX + 16} cy={moonY + 18} r={7} fill="#EAB308" opacity={0.5} />
      <circle cx={moonX + 24} cy={moonY - 24} r={5} fill="#EAB308" opacity={0.4} />
    </g>
  );
};

// ---------- maskot "Rimba" — tunas hijau penasaran, mata besar ----------
// Sifat terkunci (Xenost): penasaran + mudah takjub; selalu di kanan bawah
// panggung; melompat kecil di awal segmen, berkedip, mata membesar saat
// angka besar muncul (frame 8-40), melambai saat segmen berakhir.
export const Rimba: React.FC<{ frame: number; p: number; accent: string }> = ({ frame, p, accent }) => {
  const bob = Math.sin(frame / 18) * 6;
  const blink = (frame % 110) < 5 ? 0.12 : 1;
  const wow = p > 0.03 && p < 0.22 ? 1.25 : 1;
  const jump = p > 0.01 && p < 0.12 ? Math.sin(((p - 0.01) / 0.11) * Math.PI) * -22 : 0;
  const wave = Math.sin(frame / 8) * 14;
  return (
    <g transform={`translate(1058 ${648 + bob + jump})`}>
      <ellipse cx={0} cy={128} rx={72} ry={14} fill="#000000" opacity={0.25} />
      <path d="M-14 118 Q-18 60 -8 34 L8 34 Q18 60 14 118 Z" fill="#22C55E" />
      <path d="M-8 40 Q-52 8 -78 -22 Q-30 -30 -6 22 Z" fill="#4ADE80" />
      <path d="M8 40 Q52 8 78 -22 Q30 -30 6 22 Z" fill="#86EFAC" />
      <circle cx={0} cy={0} r={46} fill="#BBF7D0" stroke="#16A34A" strokeWidth={4} />
      <circle cx={-17} cy={-6} r={8} fill="#14532D" transform={`scale(1 ${blink})`} />
      <circle cx={17} cy={-6} r={8} fill="#14532D" transform={`scale(1 ${blink})`} />
      <circle cx={-17} cy={-6} r={8 * wow} fill="#14532D" opacity={wow > 1 ? 0.9 : 0} />
      <circle cx={17} cy={-6} r={8 * wow} fill="#14532D" opacity={wow > 1 ? 0.9 : 0} />
      <circle cx={-14} cy={-9} r={2.6} fill="#FFFFFF" />
      <circle cx={20} cy={-9} r={2.6} fill="#FFFFFF" />
      <path d="M-12 16 Q0 26 12 16" stroke="#14532D" strokeWidth={4} fill="none" strokeLinecap="round" />
      <circle cx={-28} cy={8} r={6} fill="#FCA5A5" opacity={0.7} />
      <circle cx={28} cy={8} r={6} fill="#FCA5A5" opacity={0.7} />
      <path d={`M-40 62 Q-64 ${44 + wave} -70 ${26 + wave}`} stroke="#16A34A" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M40 62 Q64 44 70 26" stroke="#16A34A" strokeWidth={7} fill="none" strokeLinecap="round" />
      <circle cx={0} cy={-52} r={7} fill={accent} opacity={0.9 + 0.1 * Math.sin(frame / 9)} />
    </g>
  );
};

const StageLabel: React.FC<{ text: string; accent: string; y?: number }> = ({ text, accent, y = 752 }) => (
  <text x={600} y={y} textAnchor="middle" fill="#E0F7FF" fontSize={24} fontWeight={700} fontFamily="Poppins">{text}</text>
);

// ---------- per-template scenes ----------
const SceneInner: React.FC<{ t: string; p: number; f: number; a: string; seg: number; footage: boolean }> = ({ t, p, f, a, seg, footage }) => {
  const pulse = 0.72 + 0.28 * Math.sin(f / 9);
  switch (t) {
    case "owl": {
      // Footage burung hantu sebagai latar; overlay: kepala berputar 270°.
      const rot = interpolate(p, [0.08, 0.85], [0, 270], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const blink = (f % 100) < 5 ? 0.12 : 1;
      return (<g>
        <rect x={0} y={0} width={1200} height={800} fill="#04101F" opacity={0.25} />
        <g transform={`translate(600 430)`}>
          <ellipse cx={0} cy={0} rx={150} ry={170} fill="#92400E" />
          <ellipse cx={-110} cy={-20} rx={46} ry={110} fill="#78350F" transform="rotate(14 -110 -20)" />
          <ellipse cx={110} cy={-20} rx={46} ry={110} fill="#78350F" transform="rotate(-14 110 -20)" />
          <ellipse cx={0} cy={90} rx={110} ry={80} fill="#FDE68A" opacity={0.55} />
          <path d="M-150 130 Q-190 190 -150 230 M150 130 Q190 190 150 230" stroke="#78350F" strokeWidth={14} fill="none" strokeLinecap="round" />
          <g transform={`rotate(${rot} 0 -150)`}>
            <circle cx={0} cy={-150} r={96} fill="#B45309" />
            <circle cx={-34} cy={-168} r={30} fill="#FEF3C7" />
            <circle cx={34} cy={-168} r={30} fill="#FEF3C7" />
            <circle cx={-34} cy={-168} r={13} fill="#111827" transform={`scale(1 ${blink})`} />
            <circle cx={34} cy={-168} r={13} fill="#111827" transform={`scale(1 ${blink})`} />
            <circle cx={-31} cy={-172} r={4} fill="#FFFFFF" />
            <circle cx={37} cy={-172} r={4} fill="#FFFFFF" />
            <path d="M-8 -138 L8 -138 L0 -118 Z" fill="#F59E0B" />
            <path d="M-96 -190 L-110 -230 L-82 -206 Z" fill="#78350F" />
            <path d="M96 -190 L110 -230 L82 -206 Z" fill="#78350F" />
          </g>
          <path d="M-96 -246 A 120 120 0 0 1 96 -246" fill="none" stroke={a} strokeWidth={6} strokeDasharray="12 10" opacity={0.85} />
          <text x={0} y={-300} textAnchor="middle" fill={a} fontSize={26} fontWeight={800} fontFamily="Poppins">270°</text>
        </g>
        <path d="M180 640 Q600 600 1020 640" stroke="#451A03" strokeWidth={26} fill="none" strokeLinecap="round" />
        <StageLabel text="KEPALA BERPUTAR — MATA TETAP MENGUNCI MANGSA" accent={a} />
      </g>);
    }
    case "moth": {
      const mx = 600 + Math.sin(f / 26) * 60;
      const my = 330 + Math.sin(f / 18) * 26;
      const flap = Math.sin(f / 4) * 0.5;
      const ring = ((f * 2.4) % 260);
      return (<g>
        <Night seed={2} frame={f} />
        <g transform={`translate(240 210)`}>
          <ellipse cx={0} cy={0} rx={60} ry={36} fill="#475569" />
          <circle cx={48} cy={-8} r={22} fill="#475569" />
          <path d="M-60 0 Q-110 -30 -120 10 M-60 10 Q-110 40 -116 60" stroke="#475569" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M48 -8 Q70 -50 100 -70 M48 -8 Q90 -20 120 -26" stroke="#475569" strokeWidth={5} fill="none" strokeLinecap="round" />
          <circle cx={52} cy={-12} r={3.4} fill="#EF4444" />
        </g>
        {[0, 1, 2].map((i) => (<circle key={i} cx={240} cy={210} r={((ring + i * 90) % 270)} fill="none" stroke="#38BDF8" strokeWidth={4} opacity={0.75 * (1 - ((ring + i * 90) % 270) / 280)} />))}
        <g transform={`translate(${mx} ${my})`}>
          <ellipse cx={-34} cy={-10} rx={44} ry={26} fill="#D9B878" transform={`rotate(${-18 - flap * 24} -34 -10)`} />
          <ellipse cx={34} cy={-10} rx={44} ry={26} fill="#C9A227" transform={`rotate(${18 + flap * 24} 34 -10)`} />
          <ellipse cx={0} cy={0} rx={16} ry={40} fill="#78350F" />
          <circle cx={0} cy={-34} r={14} fill="#92400E" />
          <circle cx={-5} cy={-36} r={3} fill="#111827" />
          <circle cx={5} cy={-36} r={3} fill="#111827" />
          <path d="M-6 -46 Q-16 -70 -28 -74 M6 -46 Q16 -70 28 -74" stroke="#92400E" strokeWidth={4} fill="none" strokeLinecap="round" />
          <circle cx={0} cy={-34} r={20} fill={a} opacity={0.25 + 0.25 * pulse} />
        </g>
        <text x={600} y={150} textAnchor="middle" fill="#E0F7FF" fontSize={24} fontWeight={700} fontFamily="Poppins">SONAR KELELAWAR DATANG — NGENGAT SUDAH TAHU</text>
        <Ground color="#0F172A" />
        <StageLabel text="TELINGA MUNGIL = RADAR PERINGATAN DINI" accent={a} />
      </g>);
    }
    case "gecko": {
      const gx = interpolate(p, [0.05, 0.9], [180, 1020], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const step = Math.sin(f / 6) * 8;
      const tail = Math.sin(f / 14) * 14;
      return (<g>
        <Night seed={3} frame={f} top="#0A0A1E" bottom="#171233" moonY={250} />
        <rect x={0} y={0} width={1200} height={110} fill="#1E293B" />
        <rect x={0} y={110} width={1200} height={14} fill="#334155" />
        {[0, 1, 2, 3, 4, 5].map((i) => (<rect key={i} x={120 + i * 190} y={110} width={10} height={26} fill="#334155" opacity={0.7} />))}
        <g transform={`translate(${gx} 108) scale(1 -1)`}>
          <ellipse cx={0} cy={-30} rx={110} ry={34} fill="#4ADE80" />
          <circle cx={-96} cy={-30} r={26} fill="#22C55E" />
          <circle cx={-104} cy={-34} r={5} fill="#111827" />
          <path d="M-118 -40 Q-128 -52 -138 -50 M-118 -24 Q-128 -14 -138 -16" stroke="#22C55E" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d={`M96 -30 Q150 -30 190 ${-30 + tail}`} stroke="#22C55E" strokeWidth={16} fill="none" strokeLinecap="round" />
          {[[-70, -52], [-24, -56], [24, -56], [70, -52]].map(([lx, ly], i) => (
            <g key={i}><line x1={lx} y1={-30} x2={lx} y2={ly + (i % 2 ? step : -step)} stroke="#16A34A" strokeWidth={10} strokeLinecap="round" /><ellipse cx={lx} cy={ly + (i % 2 ? step : -step)} rx={16} ry={9} fill="#BBF7D0" /></g>
          ))}
          {Array.from({ length: 6 }, (_, i) => (<circle key={i} cx={-70 + i * 28} cy={-44} r={5} fill="#166534" opacity={0.8} />))}
        </g>
        <rect x={60} y={560} width={1080} height={120} rx={20} fill="#0F172A" opacity={0.7} />
        <text x={600} y={606} textAnchor="middle" fill="#E0F7FF" fontSize={26} fontWeight={700} fontFamily="Poppins">JUTAAN RAMBUT MIKROSKOPIS DI KAKI</text>
        <text x={600} y={648} textAnchor="middle" fill={a} fontSize={24} fontWeight={800} fontFamily="Poppins">MENEMPEL LEMBUT — MENAHAN SELURUH TUBUH</text>
        <Ground color="#0F172A" />
        <StageLabel text="DINDING KACA LICIN PUN BISA DIPANJAT" accent={a} />
      </g>);
    }
    case "firefly": {
      // Footage kunang-kunang sebagai latar; overlay: kunang besar berkedip.
      const glow = 0.5 + 0.5 * Math.sin(f / 10);
      const r = rng(4);
      const flies = Array.from({ length: 14 }, () => ({ x: 120 + r() * 960, y: 180 + r() * 420, ph: r() * TAU, s: 4 + r() * 6 }));
      return (<g>
        <Night seed={4} frame={f} top="#04101F" bottom="#0F2A1A" />
        {flies.map((fl, i) => (<circle key={i} cx={fl.x + Math.sin(f / 30 + fl.ph) * 18} cy={fl.y + Math.cos(f / 26 + fl.ph) * 14} r={fl.s} fill="#FDE047" opacity={0.25 + 0.7 * Math.abs(Math.sin(f / 12 + fl.ph))} />))}
        <g transform={`translate(600 380)`}>
          <circle cx={0} cy={0} r={110} fill="#FDE047" opacity={0.14 * glow + 0.06} />
          <circle cx={0} cy={0} r={70} fill="#FDE047" opacity={0.22 * glow + 0.1} />
          <ellipse cx={0} cy={-30} rx={52} ry={70} fill="#1E293B" />
          <circle cx={0} cy={-86} r={30} fill="#1E293B" />
          <circle cx={-11} cy={-90} r={6} fill="#FDE047" />
          <circle cx={11} cy={-90} r={6} fill="#FDE047" />
          <path d="M-10 -112 Q-24 -140 -40 -144 M10 -112 Q24 -140 40 -144" stroke="#1E293B" strokeWidth={4} fill="none" strokeLinecap="round" />
          <ellipse cx={-40} cy={-40} rx={34} ry={16} fill="#334155" transform={`rotate(-24 -40 -40)`} />
          <ellipse cx={40} cy={-40} rx={34} ry={16} fill="#334155" transform={`rotate(24 40 -40)`} />
          <ellipse cx={0} cy={42} rx={44} ry={26} fill="#FDE047" opacity={0.35 + 0.65 * glow} />
          <ellipse cx={0} cy={42} rx={26} ry={14} fill="#FEF9C3" opacity={0.5 + 0.5 * glow} />
        </g>
        <text x={600} y={620} textAnchor="middle" fill="#E0F7FF" fontSize={26} fontWeight={700} fontFamily="Poppins">HAMPIR TANPA PANAS — KODE MORSE DI HUTAN</text>
        <Ground color="#0F172A" />
        <StageLabel text="LAMPU PIJAR MEMBUANG PANAS — KUNANG-KUNANG TIDAK" accent={a} />
      </g>);
    }
    case "civet": {
      const beanDrop = interpolate(p, [0.2, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const sprout = interpolate(p, [0.55, 0.95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const tailSway = Math.sin(f / 16) * 10;
      return (<g>
        <Night seed={5} frame={f} top="#0B1030" bottom="#241A3A" />
        <Ground color="#14532D" />
        <path d="M120 700 Q600 640 1080 700" stroke="#451A03" strokeWidth={24} fill="none" strokeLinecap="round" />
        <g transform={`translate(300 470)`}>
          <path d="M0 0 Q60 40 140 30" stroke="#5D4037" strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M40 14 Q20 -30 60 -40 Q80 -10 40 14 Z" fill="#4ADE80" />
          <path d="M90 26 Q80 -16 120 -22 Q140 8 90 26 Z" fill="#22C55E" />
          <circle cx={70} cy={-28} r={13} fill="#DC2626" />
          <circle cx={104} cy={-10} r={13} fill="#DC2626" />
          <circle cx={128} cy={18} r={13} fill="#DC2626" />
        </g>
        <g transform={`translate(600 620) scale(1.1)`}>
          <ellipse cx={0} cy={-10} rx={130} ry={44} fill="#8D6E63" />
          <circle cx={-110} cy={-34} r={44} fill="#8D6E63" />
          <circle cx={-126} cy={-46} r={5} fill="#111827" />
          <path d="M-150 -44 Q-170 -30 -178 -18" stroke="#8D6E63" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={`M120 -10 Q210 -10 250 ${-30 + tailSway}`} stroke="#8D6E63" strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d="M-60 20 Q-80 60 -70 90 M60 20 Q80 60 70 90" stroke="#6D4C41" strokeWidth={12} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={-40} rx={60} ry={26} fill="#A1887F" opacity={0.8} />
        </g>
        <g transform={`translate(${760} ${300 + beanDrop * 330})`}>
          <ellipse cx={0} cy={0} rx={18} ry={24} fill="#D7CCC8" />
          <path d="M0 -22 Q6 0 0 22" stroke="#795548" strokeWidth={4} fill="none" />
        </g>
        <g transform={`translate(760 660) scale(${0.4 + sprout * 0.6})`} opacity={sprout}>
          <path d="M0 0 Q0 -50 0 -90" stroke="#22C55E" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M0 -60 Q-40 -80 -60 -60 Q-20 -40 0 -60 Z" fill="#4ADE80" />
          <path d="M0 -60 Q40 -80 60 -60 Q20 -40 0 -60 Z" fill="#86EFAC" />
        </g>
        <StageLabel text="MAKAN BUAH KOPI — BIJI TUMBUH JADI POHON BARU" accent={a} />
      </g>);
    }
    case "hedgehog": {
      const spines = interpolate(p, [0.1, 0.7], [0.4, 1.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const wiggle = Math.sin(f / 10) * 4;
      return (<g>
        <Night seed={6} frame={f} top="#0B1030" bottom="#2A1A3A" />
        <Ground color="#14532D" />
        <ellipse cx={200} cy={690} rx={90} ry={18} fill="#166534" />
        <ellipse cx={1000} cy={690} rx={90} ry={18} fill="#166534" />
        <g transform={`translate(600 560)`}>
          <circle cx={0} cy={0} r={190} fill="#92400E" />
          {Array.from({ length: 16 }, (_, i) => {
            const ang = (-Math.PI * 0.95) + (i / 15) * Math.PI * 0.9;
            const x = Math.cos(ang) * 170, y = Math.sin(ang) * 170;
            return <polygon key={i} points={`${x},${y} ${x + Math.cos(ang) * 70 * spines},${y + Math.sin(ang) * 70 * spines} ${x + Math.cos(ang + 0.28) * 30},${y + Math.sin(ang + 0.28) * 30}`} fill="#FDE68A" />;
          })}
          <circle cx={0} cy={0} r={150} fill="#B45309" />
          <circle cx={150} cy={-30} r={46} fill="#F2C49B" />
          <circle cx={166} cy={-40} r={6} fill="#111827" />
          <circle cx={192} cy={-18} r={10} fill="#451A03" />
          <ellipse cx={150} cy={-70} rx={14} ry={8} fill="#F2C49B" transform={`rotate(-20 150 -70)`} />
          <path d={`M150 -30 Q170 ${-10 + wiggle} 196 -22`} stroke="#451A03" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M-120 130 Q-140 160 -110 170 M120 130 Q140 160 110 170" stroke="#78350F" strokeWidth={12} fill="none" strokeLinecap="round" />
        </g>
        <g transform={`translate(940 300)`} opacity={0.9}>
          <ellipse cx={0} cy={0} rx={40} ry={60} fill="#78716C" />
          <circle cx={0} cy={-56} r={22} fill="#78716C" />
          <circle cx={-8} cy={-60} r={3} fill="#111827" />
          <circle cx={8} cy={-60} r={3} fill="#111827" />
          <text x={0} y={110} textAnchor="middle" fill="#E0F7FF" fontSize={22} fontWeight={700} fontFamily="Poppins">MUSUH MUNDUR</text>
        </g>
        <StageLabel text="RAMBUT MENGERAS JADI DURI — BENTENG BERJALAN" accent={a} />
      </g>);
    }
    case "raccoon": {
      const ripple = ((f * 2.2) % 160);
      const handBob = Math.sin(f / 12) * 6;
      return (<g>
        <Night seed={7} frame={f} top="#0A1030" bottom="#0F2A3A" />
        <path d="M0 800 L0 560 Q300 520 600 550 Q900 580 1200 540 L1200 800 Z" fill="#0E7490" />
        <WaveLine y={560} color="#BAE6FD" frame={f} />
        {[0, 1, 2].map((i) => (<circle key={i} cx={600} cy={640} r={((ripple + i * 55) % 165)} fill="none" stroke="#BAE6FD" strokeWidth={4} opacity={0.7 * (1 - ((ripple + i * 55) % 165) / 170)} />))}
        <g transform={`translate(600 480)`}>
          <ellipse cx={0} cy={0} rx={150} ry={120} fill="#9CA3AF" />
          <circle cx={0} cy={-110} r={76} fill="#9CA3AF" />
          <path d="M-76 -110 Q-40 -180 40 -180 Q76 -180 76 -110 Q40 -140 -0 -140 Q-40 -140 -76 -110 Z" fill="#1F2937" />
          <circle cx={-34} cy={-116} r={12} fill="#1F2937" />
          <circle cx={34} cy={-116} r={12} fill="#1F2937" />
          <circle cx={-34} cy={-116} r={4} fill="#FFFFFF" />
          <circle cx={34} cy={-116} r={4} fill="#FFFFFF" />
          <ellipse cx={0} cy={-84} rx={20} ry={12} fill="#1F2937" />
          <path d="M-70 -170 L-88 -200 L-52 -186 Z" fill="#9CA3AF" />
          <path d="M70 -170 L88 -200 L52 -186 Z" fill="#9CA3AF" />
          <path d="M-70 -186 L-88 -200 L-52 -186 Z" fill="#1F2937" />
          <path d="M70 -186 L88 -200 L52 -186 Z" fill="#1F2937" />
          <path d={`M-120 40 Q-170 ${90 + handBob} -150 160`} stroke="#9CA3AF" strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d={`M120 40 Q170 ${90 - handBob} 150 160`} stroke="#9CA3AF" strokeWidth={22} fill="none" strokeLinecap="round" />
          <circle cx={-150} cy={166} r={20} fill="#D1D5DB" />
          <circle cx={150} cy={166} r={20} fill="#D1D5DB" />
          {[0, 1, 2, 3].map((i) => (<line key={i} x1={-158 + i * 5} y1={158} x2={-158 + i * 5} y2={176} stroke="#9CA3AF" strokeWidth={3} />))}
          <ellipse cx={0} cy={40} rx={80} ry={50} fill="#E5E7EB" opacity={0.7} />
        </g>
        <g transform={`translate(920 640)`}>
          <ellipse cx={0} cy={0} rx={26} ry={16} fill="#EF4444" />
          <circle cx={20} cy={-8} r={12} fill="#EF4444" />
          <circle cx={-20} cy={-6} r={10} fill="#EF4444" />
        </g>
        <StageLabel text="BUKAN MENCUCI — TANGAN BASAH MERASAKAN TEKSTUR" accent={a} />
      </g>);
    }
    case "vampirebat": {
      // Footage kelelawar terbang sebagai latar; overlay: tetes darah berbagi.
      const dropY = interpolate(p, [0.2, 0.75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const flap = Math.sin(f / 5) * 0.35;
      return (<g>
        <rect x={0} y={0} width={1200} height={800} fill="#04101F" opacity={0.28} />
        <g transform={`translate(600 360)`}>
          <ellipse cx={-110} cy={0} rx={120} ry={46} fill="#1E293B" transform={`rotate(${-24 - flap * 22} -110 0)`} />
          <ellipse cx={110} cy={0} rx={120} ry={46} fill="#1E293B" transform={`rotate(${24 + flap * 22} 110 0)`} />
          <ellipse cx={0} cy={0} rx={52} ry={72} fill="#334155" />
          <circle cx={0} cy={-66} r={34} fill="#334155" />
          <circle cx={-12} cy={-70} r={6} fill="#FCA5A5" />
          <circle cx={12} cy={-70} r={6} fill="#FCA5A5" />
          <path d="M-8 -52 L8 -52 L0 -40 Z" fill="#FDE68A" />
          <path d="M-30 -92 L-40 -118 L-16 -104 Z" fill="#334155" />
          <path d="M30 -92 L40 -118 L16 -104 Z" fill="#334155" />
        </g>
        <g transform={`translate(330 300) scale(0.72)`}>
          <ellipse cx={0} cy={0} rx={52} ry={72} fill="#475569" />
          <circle cx={0} cy={-66} r={34} fill="#475569" />
          <circle cx={-12} cy={-70} r={6} fill="#FCA5A5" />
          <circle cx={12} cy={-70} r={6} fill="#FCA5A5" />
          <ellipse cx={-70} cy={-10} rx={60} ry={26} fill="#475569" transform="rotate(-30 -70 -10)" />
          <ellipse cx={70} cy={-10} rx={60} ry={26} fill="#475569" transform="rotate(30 70 -10)" />
        </g>
        <g transform={`translate(${480 - dropY * 90} ${330 + dropY * 130})`} opacity={dropY > 0 && dropY < 1 ? 1 : 0}>
          <path d="M0 -18 Q16 6 0 20 Q-16 6 0 -18 Z" fill="#DC2626" />
        </g>
        <g transform={`translate(330 300)`}>
          <path d="M0 60 Q-10 90 0 104 Q10 90 0 60 Z" fill="#EF4444" opacity={0.5 + 0.5 * dropY} />
        </g>
        <text x={600} y={620} textAnchor="middle" fill="#E0F7FF" fontSize={26} fontWeight={700} fontFamily="Poppins">DUA MALAM TANPA MAKAN = MATI</text>
        <StageLabel text="BERBAGI DARAH — PERSAHABATAN MENYELAMATKAN NYAWA" accent={a} />
      </g>);
    }
    case "cat": {
      const eyeGlow = 0.6 + 0.4 * Math.sin(f / 8);
      const beam = Math.sin(f / 40) * 220;
      const tailSway = Math.sin(f / 14) * 18;
      return (<g>
        <Night seed={9} frame={f} top="#050514" bottom="#14102A" />
        <polygon points={`180,120 ${480 + beam},640 660,640 180,120`} fill="#FDE68A" opacity={0.10} />
        <Ground color="#0F172A" />
        <g transform={`translate(600 560)`}>
          <path d={`M-160 140 Q-190 ${60 + tailSway} -140 -20`} stroke="#1F2937" strokeWidth={26} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={60} rx={170} ry={90} fill="#1F2937" />
          <circle cx={0} cy={-80} r={92} fill="#1F2937" />
          <path d="M-70 -150 L-88 -210 L-40 -176 Z" fill="#1F2937" />
          <path d="M70 -150 L88 -210 L40 -176 Z" fill="#1F2937" />
          <path d="M-70 -150 L-80 -196 L-48 -172 Z" fill="#F472B6" opacity={0.8} />
          <path d="M70 -150 L80 -196 L48 -172 Z" fill="#F472B6" opacity={0.8} />
          <ellipse cx={-36} cy={-86} rx={26} ry={16} fill="#A3E635" opacity={eyeGlow} />
          <ellipse cx={36} cy={-86} rx={26} ry={16} fill="#A3E635" opacity={eyeGlow} />
          <ellipse cx={-36} cy={-86} rx={8} ry={14} fill="#111827" />
          <ellipse cx={36} cy={-86} rx={8} ry={14} fill="#111827" />
          <circle cx={-30} cy={-92} r={4} fill="#FFFFFF" />
          <circle cx={42} cy={-92} r={4} fill="#FFFFFF" />
          <path d="M-12 -40 L12 -40 L0 -26 Z" fill="#F472B6" />
          <path d="M-16 -16 Q0 -4 16 -16" stroke="#6B7280" strokeWidth={4} fill="none" strokeLinecap="round" />
          {[0, 1, 2].map((i) => (<line key={i} x1={-120 + i * 8} y1={-50 + i * 6} x2={-190 + i * 8} y2={-70 + i * 6} stroke="#6B7280" strokeWidth={3} strokeLinecap="round" />))}
        </g>
        <rect x={80} y={120} width={300} height={64} rx={32} fill="#0F172A" opacity={0.85} />
        <text x={230} y={160} textAnchor="middle" fill="#A3E635" fontSize={24} fontWeight={800} fontFamily="Poppins">CAHAYA 2X</text>
        <StageLabel text="LAPISAN PEMANTUL — MATA MENYALA SAAT KENA SENTER" accent={a} />
      </g>);
    }
    case "cricket": {
      const rub = Math.sin(f / 2.2) * 0.4;
      const ring = ((f * 3) % 240);
      return (<g>
        <Night seed={10} frame={f} top="#0B1030" bottom="#1A2A1A" />
        <Ground color="#14532D" />
        <ellipse cx={600} cy={640} rx={340} ry={40} fill="#166534" />
        <ellipse cx={600} cy={620} rx={260} ry={26} fill="#22C55E" opacity={0.8} />
        {[0, 1, 2].map((i) => (<circle key={i} cx={600} cy={560} r={((ring + i * 80) % 240)} fill="none" stroke={a} strokeWidth={4} opacity={0.8 * (1 - ((ring + i * 80) % 240) / 250)} />))}
        <g transform={`translate(600 560)`}>
          <ellipse cx={0} cy={0} rx={90} ry={56} fill="#451A03" />
          <circle cx={-84} cy={-20} r={30} fill="#451A03" />
          <circle cx={-92} cy={-26} r={6} fill="#FDE68A" />
          <path d="M-100 -44 Q-120 -80 -140 -86 M-84 -46 Q-96 -84 -108 -92" stroke="#451A03" strokeWidth={4} fill="none" strokeLinecap="round" />
          <ellipse cx={-20} cy={-44} rx={56} ry={14} fill="#78350F" transform={`rotate(${-16 - rub * 22} -20 -44)`} />
          <ellipse cx={20} cy={-44} rx={56} ry={14} fill="#92400E" transform={`rotate(${16 + rub * 22} 20 -44)`} />
          {[0, 1, 2, 3, 4].map((i) => (<line key={i} x1={-40 + i * 16} y1={-52} x2={-40 + i * 16} y2={-40} stroke="#FDE68A" strokeWidth={3} />))}
          <path d="M-60 40 Q-90 90 -70 120 M60 40 Q90 90 70 120" stroke="#451A03" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M-70 120 Q-60 150 -80 170 M70 120 Q60 150 80 170" stroke="#451A03" strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
        <StageLabel text="TANPA PITA SUARA — SAYAP JADI BIOLA MINI" accent={a} />
      </g>);
    }
    case "glassfrog": {
      const clear = interpolate(p, [0.15, 0.8], [0.85, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const beat = 1 + 0.12 * Math.sin(f / 6);
      const zFloat = Math.sin(f / 20) * 8;
      return (<g>
        <Night seed={11} frame={f} top="#0B1030" bottom="#0F2A1A" />
        <Ground color="#14532D" />
        <ellipse cx={600} cy={620} rx={420} ry={60} fill="#16A34A" />
        <ellipse cx={600} cy={600} rx={320} ry={40} fill="#22C55E" opacity={0.9} />
        <g transform={`translate(600 560)`}>
          <ellipse cx={0} cy={0} rx={170} ry={90} fill="#86EFAC" opacity={clear} />
          <ellipse cx={0} cy={10} rx={130} ry={66} fill="#BBF7D0" opacity={clear * 0.8} />
          <circle cx={-120} cy={-40} r={52} fill="#86EFAC" opacity={clear} />
          <circle cx={120} cy={-40} r={52} fill="#86EFAC" opacity={clear} />
          <circle cx={-120} cy={-40} r={18} fill="#111827" />
          <circle cx={120} cy={-40} r={18} fill="#111827" />
          <circle cx={-114} cy={-46} r={5} fill="#FFFFFF" />
          <circle cx={126} cy={-46} r={5} fill="#FFFFFF" />
          <g transform={`scale(${beat})`}>
            <path d="M-14 20 Q0 34 14 20 Q0 44 -14 20 Z" fill="#EF4444" opacity={0.95} />
          </g>
          <path d="M-60 30 Q-20 50 0 40 Q20 50 60 30" stroke="#DC2626" strokeWidth={4} fill="none" opacity={0.55} />
          <circle cx={-40} cy={-10} r={10} fill="#FCA5A5" opacity={0.8} />
          <circle cx={40} cy={-10} r={10} fill="#FCA5A5" opacity={0.8} />
          <path d="M-150 60 Q-180 100 -160 120 M150 60 Q180 100 160 120" stroke="#16A34A" strokeWidth={12} fill="none" strokeLinecap="round" />
        </g>
        <g transform={`translate(800 ${300 + zFloat})`} fill="#E0F7FF" fontSize={30} fontWeight={800} fontFamily="Poppins">
          <text x={0} y={0}>Z</text>
          <text x={26} y={-26} fontSize={24}>Z</text>
          <text x={48} y={-50} fontSize={18}>Z</text>
        </g>
        <StageLabel text="DARAH DISEMBUNYIKAN DI HATI — TUBUH JADI KACA" accent={a} />
      </g>);
    }
    case "tarsier": {
      const eyeScale = 1 + interpolate(p, [0.1, 0.6], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const headTurn = Math.sin(f / 30) * 12;
      const blink = (f % 90) < 5 ? 0.12 : 1;
      return (<g>
        <Night seed={12} frame={f} top="#0B1030" bottom="#241A3A" />
        <Ground color="#14532D" />
        <path d="M120 700 Q600 640 1080 700" stroke="#451A03" strokeWidth={24} fill="none" strokeLinecap="round" />
        <g transform={`translate(600 560)`}>
          <ellipse cx={0} cy={40} rx={120} ry={100} fill="#92400E" />
          <path d="M-90 110 Q-110 160 -90 190 M90 110 Q110 160 90 190" stroke="#92400E" strokeWidth={14} fill="none" strokeLinecap="round" />
          <g transform={`rotate(${headTurn} 0 -90)`}>
            <circle cx={0} cy={-90} r={96} fill="#B45309" />
            <path d="M-70 -160 L-84 -200 L-48 -176 Z" fill="#92400E" />
            <path d="M70 -160 L84 -200 L48 -176 Z" fill="#92400E" />
            <circle cx={-40} cy={-100} r={30 * eyeScale} fill="#FEF3C7" transform={`scale(1 ${blink})`} />
            <circle cx={40} cy={-100} r={30 * eyeScale} fill="#FEF3C7" transform={`scale(1 ${blink})`} />
            <circle cx={-40} cy={-100} r={13} fill="#111827" />
            <circle cx={40} cy={-100} r={13} fill="#111827" />
            <circle cx={-36} cy={-105} r={4} fill="#FFFFFF" />
            <circle cx={44} cy={-105} r={4} fill="#FFFFFF" />
            <ellipse cx={0} cy={-52} rx={10} ry={7} fill="#451A03" />
            <path d="M-12 -30 Q0 -22 12 -30" stroke="#451A03" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
          <path d="M-100 20 Q-140 -10 -120 -40 M100 20 Q140 -10 120 -40" stroke="#92400E" strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
        {[0, 1, 2].map((i) => (<circle key={i} cx={180 + i * 90} cy={220 + (i % 2) * 60} r={5} fill="#FDE047" opacity={0.3 + 0.6 * Math.abs(Math.sin(f / 12 + i))} />))}
        <text x={600} y={180} textAnchor="middle" fill="#E0F7FF" fontSize={24} fontWeight={700} fontFamily="Poppins">SEKECIL TELAPAK TANGAN — MATA TERBESAR</text>
        <StageLabel text="MATA BESAR TANGKAP LEBIH BANYAK CAHAYA" accent={a} />
      </g>);
    }
    case "kiwi": {
      const sniff = Math.sin(f / 7) * 6;
      const puff = ((f * 1.6) % 90);
      const probe = Math.sin(f / 9) * 8;
      return (<g>
        <Night seed={13} frame={f} top="#0B1030" bottom="#1A2A1A" />
        <Ground color="#3F2D1E" />
        <ellipse cx={300} cy={690} rx={120} ry={20} fill="#166534" opacity={0.8} />
        <ellipse cx={950} cy={690} rx={120} ry={20} fill="#166534" opacity={0.8} />
        <g transform={`translate(600 560)`}>
          <ellipse cx={0} cy={0} rx={170} ry={120} fill="#78350F" />
          <ellipse cx={-40} cy={-30} rx={90} ry={70} fill="#92400E" opacity={0.8} />
          <path d="M-150 -20 Q-190 30 -150 80" stroke="#78350F" strokeWidth={16} fill="none" strokeLinecap="round" />
          <g transform={`rotate(${probe * 0.4} -150 0)`}>
            <path d="M-140 -40 Q-260 -10 -300 60" stroke="#B45309" strokeWidth={22} fill="none" strokeLinecap="round" />
            <circle cx={-300} cy={60} r={12} fill="#92400E" />
            <circle cx={-306} cy={54} r={2.6} fill="#111827" />
            <circle cx={-294} cy={54} r={2.6} fill="#111827" />
          </g>
          <circle cx={-120} cy={-60} r={10} fill="#111827" />
          <circle cx={-117} cy={-63} r={3} fill="#FFFFFF" />
          <path d="M-60 90 Q-80 130 -60 150 M60 90 Q80 130 60 150" stroke="#78350F" strokeWidth={14} fill="none" strokeLinecap="round" />
          {Array.from({ length: 8 }, (_, i) => (<line key={i} x1={-100 + i * 26} y1={-100} x2={-100 + i * 26} y2={-70} stroke="#451A03" strokeWidth={3} opacity={0.6} />))}
        </g>
        {[0, 1, 2].map((i) => (<circle key={i} cx={300 - (puff + i * 30) * 0.4} cy={620 - (puff + i * 30) * 0.5} r={4 + i * 2} fill="#BAE6FD" opacity={0.8 * (1 - (puff + i * 30) / 130)} />))}
        <g transform={`translate(880 640)`}>
          <path d="M0 0 Q10 -30 0 -50 Q-10 -30 0 0 Z" fill="#F472B6" opacity={0.9 + 0.1 * Math.sin(f / 6)} />
        </g>
        <StageLabel text="MENGENDUS CACING DI DALAM TANAH — MALAM HARI" accent={a} />
      </g>);
    }
    case "ayeaye": {
      const tap = Math.sin(f / 3) * 10;
      const larvaWiggle = Math.sin(f / 8) * 8;
      const echo = ((f * 2.6) % 200);
      return (<g>
        <Night seed={14} frame={f} top="#0B1030" bottom="#241A3A" />
        <Ground color="#14532D" />
        <g transform={`translate(560 700)`}>
          <path d="M-60 0 L-40 -420 L40 -420 L60 0 Z" fill="#451A03" />
          <path d="M-40 -420 Q-120 -480 -160 -440 M40 -420 Q120 -480 160 -440" stroke="#451A03" strokeWidth={14} fill="none" strokeLinecap="round" />
          <circle cx={-120} cy={-450} r={80} fill="#166534" />
          <circle cx={120} cy={-450} r={80} fill="#22C55E" />
          <circle cx={0} cy={-500} r={90} fill="#4ADE80" />
          <circle cx={0} cy={-260} r={56} fill="#FDE68A" opacity={0.22} />
          <circle cx={0} cy={-260} r={34} fill="#FDE68A" opacity={0.3} />
          <g transform={`translate(${larvaWiggle} -260)`}>
            <ellipse cx={0} cy={0} rx={22} ry={10} fill="#FCA5A5" />
            <circle cx={16} cy={-4} r={8} fill="#FCA5A5" />
          </g>
          {[0, 1].map((i) => (<circle key={i} cx={0} cy={-260} r={((echo + i * 100) % 200)} fill="none" stroke={a} strokeWidth={3} opacity={0.7 * (1 - ((echo + i * 100) % 200) / 210)} />))}
        </g>
        <g transform={`translate(760 480)`}>
          <ellipse cx={0} cy={0} rx={90} ry={70} fill="#1F2937" />
          <circle cx={0} cy={-70} r={56} fill="#1F2937" />
          <circle cx={-22} cy={-76} r={9} fill="#FDE68A" />
          <circle cx={22} cy={-76} r={9} fill="#FDE68A" />
          <circle cx={-22} cy={-76} r={3.6} fill="#111827" />
          <circle cx={22} cy={-76} r={3.6} fill="#111827" />
          <circle cx={-44} cy={-110} r={20} fill="#374151" />
          <circle cx={44} cy={-110} r={20} fill="#374151" />
          <path d={`M-70 0 Q-160 ${-60 + tap} -210 ${-40 + tap}`} stroke="#1F2937" strokeWidth={12} fill="none" strokeLinecap="round" />
          <line x1={-210} y1={-40 + tap} x2={-230} y2={-40 + tap} stroke="#9CA3AF" strokeWidth={5} strokeLinecap="round" />
          <path d="M-60 60 Q-80 110 -60 140 M60 60 Q80 110 60 140" stroke="#1F2937" strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M70 -10 Q130 -30 150 -70" stroke="#1F2937" strokeWidth={20} fill="none" strokeLinecap="round" />
        </g>
        <StageLabel text="KETUK — DENGAR GEMA — TEMUKAN LARVA" accent={a} />
      </g>);
    }
    case "sugarglider": {
      const gx = interpolate(p, [0.05, 0.9], [140, 1040], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const gy = 260 + Math.sin(p * Math.PI) * -60 + p * 180;
      const spread = interpolate(p, [0.05, 0.3], [0.5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const bob = Math.sin(f / 10) * 8;
      return (<g>
        <Night seed={15} frame={f} top="#0B1030" bottom="#1A1440" />
        <g transform={`translate(220 700)`}>
          <path d="M-24 0 L-16 -300 L16 -300 L24 0 Z" fill="#451A03" />
          <circle cx={0} cy={-320} r={120} fill="#166534" />
          <circle cx={-80} cy={-280} r={70} fill="#22C55E" />
          <circle cx={80} cy={-280} r={70} fill="#4ADE80" />
        </g>
        <g transform={`translate(980 700)`}>
          <path d="M-24 0 L-16 -300 L16 -300 L24 0 Z" fill="#451A03" />
          <circle cx={0} cy={-320} r={120} fill="#166534" />
          <circle cx={-80} cy={-280} r={70} fill="#22C55E" />
          <circle cx={80} cy={-280} r={70} fill="#4ADE80" />
        </g>
        <path d={`M140 260 Q600 ${80 + p * 60} 1040 440`} fill="none" stroke={a} strokeWidth={5} strokeDasharray="16 14" opacity={0.85} />
        <g transform={`translate(${gx} ${gy + bob})`}>
          <ellipse cx={-70} cy={0} rx={86 * spread} ry={26} fill="#9CA3AF" opacity={0.95} />
          <ellipse cx={70} cy={0} rx={86 * spread} ry={26} fill="#9CA3AF" opacity={0.95} />
          <ellipse cx={0} cy={0} rx={52} ry={34} fill="#6B7280" />
          <circle cx={-36} cy={-26} r={26} fill="#6B7280" />
          <circle cx={-42} cy={-30} r={6} fill="#111827" />
          <circle cx={-30} cy={-30} r={6} fill="#111827" />
          <path d="M-56 -34 L-64 -52 L-46 -44 Z" fill="#4B5563" />
          <path d="M-20 -34 L-12 -52 L-28 -44 Z" fill="#4B5563" />
          <ellipse cx={0} cy={10} rx={16} ry={10} fill="#E5E7EB" opacity={0.8} />
          <path d="M48 0 Q90 10 110 30" stroke="#6B7280" strokeWidth={12} fill="none" strokeLinecap="round" />
        </g>
        <Ground color="#0F172A" />
        <StageLabel text="SELAPUT TERBENTANG — MELUNCUR ANTAR POHON" accent={a} />
      </g>);
    }
    case "pangolin": {
      const px = interpolate(p, [0.05, 0.9], [220, 960], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const step = Math.sin(f / 7) * 10;
      return (<g>
        <Night seed={16} frame={f} top="#0B1030" bottom="#241A3A" />
        <Ground color="#3F2D1E" />
        <ellipse cx={200} cy={690} rx={110} ry={18} fill="#166534" opacity={0.8} />
        <ellipse cx={1000} cy={690} rx={110} ry={18} fill="#166534" opacity={0.8} />
        <g transform={`translate(${px} 580)`}>
          <path d="M120 20 Q220 30 260 70" stroke="#92400E" strokeWidth={18} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={0} rx={150} ry={84} fill="#B45309" />
          {[-90, -30, 30, 90].map((sx, i) => (
            <g key={i}>
              <path d={`M${sx - 34} ${-30 + (i % 2) * 10} Q${sx} ${-86 + (i % 2) * 10} ${sx + 34} ${-30 + (i % 2) * 10} Q${sx} ${-10 + (i % 2) * 10} ${sx - 34} ${-30 + (i % 2) * 10} Z`} fill="#D9A066" stroke="#78350F" strokeWidth={3} />
            </g>
          ))}
          <circle cx={-140} cy={-30} r={36} fill="#B45309" />
          <circle cx={-152} cy={-36} r={6} fill="#111827" />
          <path d="M-172 -20 L-186 -8" stroke="#78350F" strokeWidth={5} strokeLinecap="round" />
          <path d={`M-90 70 Q-100 ${100 + step} -80 120`} stroke="#92400E" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={`M90 70 Q100 ${100 - step} 80 120`} stroke="#92400E" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M-80 118 Q-70 128 -60 120 M80 118 Q70 128 60 120" stroke="#FDE68A" strokeWidth={6} fill="none" strokeLinecap="round" />
          <ellipse cx={-90} cy={60} rx={18} ry={26} fill="#92400E" opacity={0.9} />
          <ellipse cx={90} cy={60} rx={18} ry={26} fill="#92400E" opacity={0.9} />
        </g>
        <text x={600} y={180} textAnchor="middle" fill="#E0F7FF" fontSize={24} fontWeight={700} fontFamily="Poppins">CAKAR DILIPAT KE ATAS — BUKU JARI MENAPAK</text>
        <StageLabel text="SATU-SATUNYA MAMALIA BERSISIK — LANGKAH PELAN" accent={a} />
      </g>);
    }
    case "loris": {
      const lx = interpolate(p, [0.05, 0.95], [420, 480], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const slowBlink = (f % 140) < 6 ? 0.12 : 1;
      const venomGlow = 0.4 + 0.5 * Math.abs(Math.sin(f / 12));
      return (<g>
        <Night seed={17} frame={f} top="#0B1030" bottom="#241A3A" />
        <Ground color="#14532D" />
        <path d="M120 700 Q600 640 1080 700" stroke="#451A03" strokeWidth={24} fill="none" strokeLinecap="round" />
        <g transform={`translate(${lx} 470) scale(1.08)`}>
          <ellipse cx={0} cy={0} rx={116} ry={92} fill="#92400E" />
          <circle cx={0} cy={-88} r={66} fill="#B45309" />
          <circle cx={-52} cy={-142} r={18} fill="#92400E" />
          <circle cx={52} cy={-142} r={18} fill="#92400E" />
          <ellipse cx={-26} cy={-92} rx={28} ry={26} fill="#451A03" />
          <ellipse cx={26} cy={-92} rx={28} ry={26} fill="#451A03" />
          <circle cx={-26} cy={-90} r={20} fill="#FEF3C7" transform={`scale(1 ${slowBlink})`} />
          <circle cx={26} cy={-90} r={20} fill="#FEF3C7" transform={`scale(1 ${slowBlink})`} />
          <circle cx={-26} cy={-90} r={9} fill="#451A03" />
          <circle cx={26} cy={-90} r={9} fill="#451A03" />
          <circle cx={-23} cy={-94} r={3} fill="#FFFFFF" />
          <circle cx={29} cy={-94} r={3} fill="#FFFFFF" />
          <ellipse cx={0} cy={-58} rx={8} ry={6} fill="#451A03" />
          <path d="M-84 20 Q-104 90 -92 158" stroke="#92400E" strokeWidth={22} fill="none" strokeLinecap="round" />
          <circle cx={-92} cy={158} r={12} fill="#A3E635" opacity={venomGlow} />
          <circle cx={-92} cy={158} r={22} fill="#A3E635" opacity={venomGlow * 0.35} />
          <path d="M84 20 Q104 90 92 158" stroke="#92400E" strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d="M-64 76 Q-72 130 -62 168 M64 76 Q72 130 62 168" stroke="#92400E" strokeWidth={18} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={20} rx={50} ry={34} fill="#FDE68A" opacity={0.5} />
        </g>
        <text x={600} y={180} textAnchor="middle" fill="#E0F7FF" fontSize={24} fontWeight={700} fontFamily="Poppins">GERAKAN SEPELAN PATUNG — PEMANGSA TAK MELIHAT</text>
        <StageLabel text="JILAT KELENJAR DI LENGAN — GIGITAN BERBISA RINGAN" accent={a} />
      </g>);
    }
    case "wolf": {
      const howl = interpolate(p, [0.15, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const ring = ((f * 2.6) % 260);
      return (<g>
        <Night seed={18} moonX={880} moonY={180} frame={f} top="#0B1030" bottom="#1A1440" />
        <path d="M0 800 L0 640 Q300 560 600 600 Q900 640 1200 580 L1200 800 Z" fill="#14532D" />
        <path d="M0 640 Q300 560 600 600 Q900 640 1200 580" fill="none" stroke="#166534" strokeWidth={6} />
        {[0, 1, 2].map((i) => (<circle key={i} cx={560} cy={330} r={((ring + i * 90) % 270)} fill="none" stroke="#E2E8F0" strokeWidth={4} opacity={0.75 * howl * (1 - ((ring + i * 90) % 270) / 280)} />))}
        <g transform={`translate(560 560)`}>
          <ellipse cx={0} cy={60} rx={130} ry={80} fill="#475569" />
          <path d="M-100 100 Q-140 160 -120 190 M100 100 Q140 160 120 190" stroke="#475569" strokeWidth={16} fill="none" strokeLinecap="round" />
          <g transform={`rotate(${-howl * 38} 0 -60)`}>
            <path d="M-50 -60 L-40 -140 L0 -110 L40 -140 L50 -60 Z" fill="#475569" />
            <circle cx={0} cy={-60} r={52} fill="#64748B" />
            <path d="M-40 -100 L-52 -140 L-18 -122 Z" fill="#64748B" />
            <path d="M40 -100 L52 -140 L18 -122 Z" fill="#64748B" />
            <circle cx={-20} cy={-66} r={6} fill="#111827" opacity={howl > 0.4 ? 0 : 1} />
            <circle cx={20} cy={-66} r={6} fill="#111827" opacity={howl > 0.4 ? 0 : 1} />
            <ellipse cx={0} cy={-40} rx={14} ry={9} fill="#111827" />
            <ellipse cx={0} cy={-24 - howl * 10} rx={16} ry={6 + howl * 12} fill="#7F1D1D" opacity={howl} />
          </g>
          <path d="M110 40 Q180 20 220 -10" stroke="#475569" strokeWidth={20} fill="none" strokeLinecap="round" />
        </g>
        <g transform={`translate(880 640) scale(0.55)`} opacity={0.9}>
          <ellipse cx={0} cy={60} rx={130} ry={80} fill="#334155" />
          <circle cx={0} cy={-60} r={52} fill="#475569" />
          <path d="M-50 -60 L-40 -140 L0 -110 L40 -140 L50 -60 Z" fill="#475569" />
        </g>
        <StageLabel text="LOLONGAN = PESAN UNTUK KAWANAN YANG JAUH" accent={a} />
      </g>);
    }
    case "fox": {
      // Footage rubah salju sebagai latar; overlay: garis medan magnet + lompatan.
      const leap = Math.sin(p * Math.PI);
      const fx = interpolate(p, [0.05, 0.9], [240, 960], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const fy = 520 - leap * 220;
      const needle = Math.sin(f / 18) * 8;
      return (<g>
        <Night seed={19} frame={f} top="#0B1030" bottom="#2A1A3A" />
        {[0, 1, 2].map((i) => (<path key={i} d={`M${180 + i * 360} 120 Q ${360 + i * 360} ${300 + Math.sin(f / 20 + i) * 10} ${540 + i * 360} 120`} fill="none" stroke="#38BDF8" strokeWidth={4} opacity={0.55} strokeDasharray="14 10" />))}
        <path d="M0 800 L0 660 Q300 620 600 650 Q900 680 1200 630 L1200 800 Z" fill="#E0F2FE" opacity={0.9} />
        <ellipse cx={960} cy={660} rx={140} ry={34} fill="#FFFFFF" />
        <ellipse cx={960} cy={650} rx={90} ry={24} fill="#F1F5F9" />
        <g transform={`translate(${fx} ${fy}) rotate(${leap * -18})`}>
          <ellipse cx={0} cy={0} rx={110} ry={56} fill="#EA580C" />
          <ellipse cx={-60} cy={-30} rx={40} ry={30} fill="#EA580C" />
          <circle cx={-92} cy={-44} r={26} fill="#EA580C" />
          <path d="M-110 -62 L-120 -92 L-96 -74 Z" fill="#EA580C" />
          <path d="M-76 -62 L-70 -92 L-58 -74 Z" fill="#EA580C" />
          <circle cx={-98} cy={-48} r={5} fill="#111827" />
          <ellipse cx={-104} cy={-32} rx={8} ry={5} fill="#111827" />
          <path d="M60 10 Q130 0 170 -20" stroke="#EA580C" strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d="M150 -14 Q170 -20 180 -30" stroke="#FDE68A" strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d="M-60 40 Q-80 90 -60 120 M60 40 Q80 90 60 120" stroke="#EA580C" strokeWidth={14} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={20} rx={40} ry={20} fill="#FDE68A" opacity={0.8} />
        </g>
        <g transform={`translate(140 180)`}>
          <circle cx={0} cy={0} r={46} fill="#0F172A" opacity={0.85} />
          <circle cx={0} cy={0} r={38} fill="none" stroke="#FDE68A" strokeWidth={3} />
          <path d={`M0 -26 L8 8 L0 0 L-8 8 Z`} fill="#EF4444" transform={`rotate(${needle})`} />
          <path d={`M0 26 L-8 -8 L0 0 L8 -8 Z`} fill="#E2E8F0" transform={`rotate(${needle})`} />
          <text x={0} y={66} textAnchor="middle" fill="#E0F7FF" fontSize={20} fontWeight={800} fontFamily="Poppins">UTARA</text>
        </g>
        <rect x={150} y={712} width={900} height={52} rx={26} fill="#0F172A" opacity={0.75} />
        <StageLabel text="MELOMPAT MENGIKUTI GARIS MAGNET — TEPAT SASARAN" accent={a} />
      </g>);
    }
    case "molerat": {
      const mx = interpolate(p, [0.05, 0.9], [200, 1000], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const o2fade = 1 - interpolate(p, [0.1, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const wiggle = Math.sin(f / 8) * 6;
      return (<g>
        <rect x={0} y={0} width={1200} height={800} fill="#292524" />
        <rect x={0} y={0} width={1200} height={800} fill="#1C1917" opacity={0.5} />
        <path d="M0 300 Q300 260 600 300 Q900 340 1200 290 L1200 520 Q900 560 600 520 Q300 480 0 520 Z" fill="#78350F" />
        <path d="M0 300 Q300 260 600 300 Q900 340 1200 290" fill="none" stroke="#92400E" strokeWidth={6} />
        <path d="M0 520 Q300 480 600 520 Q900 560 1200 520" fill="none" stroke="#92400E" strokeWidth={6} />
        {[0, 1, 2, 3, 4].map((i) => (<g key={i} opacity={o2fade * 0.9}><circle cx={220 + i * 180} cy={180 + (i % 2) * 60} r={16} fill="none" stroke="#7DD3FC" strokeWidth={4} /><text x={220 + i * 180} y={186 + (i % 2) * 60} textAnchor="middle" fill="#7DD3FC" fontSize={18} fontWeight={800} fontFamily="Poppins">O2</text></g>))}
        <text x={600} y={130} textAnchor="middle" fill="#E0F7FF" fontSize={24} fontWeight={700} fontFamily="Poppins">OKSIGEN MENIPIS — TIKUS MOL TETAP SANTAI</text>
        <g transform={`translate(${mx} ${400 + wiggle})`}>
          <ellipse cx={0} cy={0} rx={110} ry={40} fill="#F2C49B" />
          <circle cx={-104} cy={-6} r={28} fill="#F2C49B" />
          <circle cx={-114} cy={-12} r={4} fill="#111827" />
          <circle cx={-128} cy={2} r={7} fill="#D9A066" />
          <path d="M-128 -4 L-146 -2 L-134 8 Z" fill="#FFFFFF" />
          <path d="M-128 8 L-146 10 L-134 2 Z" fill="#FFFFFF" />
          {[0, 1, 2, 3].map((i) => (<path key={i} d={`M${-70 + i * 44} -30 Q${-66 + i * 44} -44 ${-58 + i * 44} -32`} stroke="#D9A066" strokeWidth={5} fill="none" strokeLinecap="round" />))}
          <path d="M100 0 Q150 -6 180 10" stroke="#F2C49B" strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M-60 30 Q-70 60 -50 70 M60 30 Q70 60 50 70" stroke="#F2C49B" strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
        <path d="M80 620 Q300 580 600 610 Q900 640 1120 600" stroke="#57534E" strokeWidth={4} fill="none" strokeDasharray="10 12" opacity={0.7} />
        <StageLabel text="TEROWONGAN SEMPIT — UDARA YANG MEMBUNUH MAMALIA LAIN" accent={a} />
      </g>);
    }
    case "binturong": {
      const pop = (i: number) => { const q = ((f * 1.4 + i * 37) % 140); return { y: 420 - q * 1.6, x: 780 + Math.sin(i * 2.1) * 40 + (i % 2 ? q * 0.4 : -q * 0.3), o: 1 - q / 150 }; };
      const tailCurl = Math.sin(f / 16) * 12;
      return (<g>
        <Night seed={21} frame={f} top="#0B1030" bottom="#241A3A" />
        <Ground color="#14532D" />
        <path d="M120 700 Q600 640 1080 700" stroke="#451A03" strokeWidth={24} fill="none" strokeLinecap="round" />
        {[0, 1, 2, 3, 4].map((i) => { const pt = pop(i); return <g key={i} transform={`translate(${pt.x} ${pt.y})`} opacity={pt.o}><circle cx={0} cy={0} r={12} fill="#FDE68A" /><circle cx={-8} cy={-6} r={6} fill="#FEF9C3" /><circle cx={8} cy={4} r={6} fill="#FEF9C3" /></g>; })}
        <path d="M700 560 Q900 520 1060 600" fill="none" stroke="#FDE047" strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" opacity={0.8} />
        <g transform={`translate(600 520)`}>
          <ellipse cx={0} cy={0} rx={150} ry={100} fill="#1F2937" />
          <circle cx={-120} cy={-60} r={52} fill="#1F2937" />
          <circle cx={-136} cy={-66} r={7} fill="#FDE68A" />
          <circle cx={-104} cy={-66} r={7} fill="#FDE68A" />
          <ellipse cx={-120} cy={-34} rx={14} ry={9} fill="#9CA3AF" />
          <path d="M-160 -100 L-176 -132 L-140 -118 Z" fill="#1F2937" />
          <path d="M-84 -100 L-72 -132 L-100 -118 Z" fill="#1F2937" />
          <path d={`M140 -20 Q230 ${-40 + tailCurl} 260 ${-90 + tailCurl}`} stroke="#1F2937" strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d="M-90 80 Q-110 130 -90 160 M90 80 Q110 130 90 160" stroke="#1F2937" strokeWidth={14} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={30} rx={70} ry={40} fill="#374151" opacity={0.8} />
        </g>
        <g transform={`translate(880 300)`}>
          <path d="M-40 0 L-28 70 L28 70 L40 0 Z" fill="#DC2626" />
          <path d="M-40 0 L40 0 L32 -14 L-32 -14 Z" fill="#FEF9C3" />
          <circle cx={-14} cy={-18} r={12} fill="#FEF9C3" />
          <circle cx={10} cy={-20} r={12} fill="#FEF9C3" />
          <text x={0} y={110} textAnchor="middle" fill="#FDE68A" fontSize={22} fontWeight={800} fontFamily="Poppins">POPCORN!</text>
        </g>
        <StageLabel text="CIUM POPCORN DI HUTAN — CARI BINTURONGNYA" accent={a} />
      </g>);
    }
    case "opossum": {
      const fall = interpolate(p, [0.15, 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const rot = fall * 88;
      const flyOrbit = f / 14;
      return (<g>
        <Night seed={22} frame={f} top="#0B1030" bottom="#1A2A1A" />
        <Ground color="#14532D" />
        <g transform={`translate(600 ${560 - fall * 40}) rotate(${rot} 0 0)`}>
          <ellipse cx={0} cy={0} rx={150} ry={90} fill="#D1D5DB" />
          <circle cx={-130} cy={-50} r={46} fill="#D1D5DB" />
          <circle cx={-146} cy={-56} r={6} fill="#111827" />
          <circle cx={-114} cy={-56} r={6} fill="#111827" />
          <path d="M-130 -40 L-160 -20 L-130 -16 Z" fill="#FCA5A5" opacity={fall} />
          <ellipse cx={-130} cy={-30} rx={12} ry={6} fill="#111827" opacity={fall} />
          <path d="M-166 -86 L-182 -118 L-150 -104 Z" fill="#D1D5DB" />
          <path d="M-94 -86 L-80 -118 L-110 -104 Z" fill="#D1D5DB" />
          <path d="M130 0 Q200 -10 230 -50" stroke="#D1D5DB" strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d="M-80 70 Q-100 120 -80 150 M80 70 Q100 120 80 150" stroke="#D1D5DB" strokeWidth={14} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={20} rx={70} ry={40} fill="#9CA3AF" opacity={0.7} />
        </g>
        <g transform={`translate(${600 + Math.cos(flyOrbit) * 180} ${380 + Math.sin(flyOrbit) * 40})`}>
          <ellipse cx={0} cy={0} rx={14} ry={9} fill="#1F2937" />
          <circle cx={10} cy={-6} r={6} fill="#1F2937" />
          <path d="M-12 -6 Q-22 -16 -12 -20 M-12 6 Q-22 16 -12 20" stroke="#1F2937" strokeWidth={3} fill="none" />
        </g>
        <g opacity={fall}>
          {[0, 1, 2].map((i) => (<path key={i} d={`M${820 + i * 30} ${420 + (i % 2) * 30} Q${830 + i * 30} ${400 + (i % 2) * 30} ${840 + i * 30} ${420 + (i % 2) * 30}`} stroke="#A3E635" strokeWidth={5} fill="none" strokeLinecap="round" />))}
          <text x={880} y={470} textAnchor="middle" fill="#A3E635" fontSize={22} fontWeight={800} fontFamily="Poppins">BAU BUSUK!</text>
        </g>
        <text x={600} y={180} textAnchor="middle" fill="#E0F7FF" fontSize={24} fontWeight={700} fontFamily="Poppins">TIDAK DIPIKIRKAN — TUBUH MELAKUKANNYA SENDIRI</text>
        <StageLabel text="LEMAS • LIDAH MENJULUR • BANGUN LAGI SAAT AMAN" accent={a} />
      </g>);
    }
    case "horseshoebat": {
      const bx = interpolate(p, [0.05, 0.9], [180, 1020], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const by = 330 + Math.sin(f / 12) * 40;
      const flap = Math.sin(f / 5) * 0.4;
      const ring = ((f * 3) % 220);
      return (<g>
        <rect x={0} y={0} width={1200} height={800} fill="#0A0A1E" />
        <rect x={0} y={0} width={1200} height={800} fill="#1A1440" opacity={0.5} />
        <polygon points="0,0 140,0 80,220 0,160" fill="#1E293B" opacity={0.9} />
        <polygon points="1060,0 1200,0 1200,180 1140,240" fill="#1E293B" opacity={0.9} />
        <polygon points="300,0 420,0 380,140 340,120" fill="#334155" opacity={0.8} />
        <polygon points="800,0 900,0 870,160 830,130" fill="#334155" opacity={0.8} />
        {[0, 1, 2].map((i) => (<circle key={i} cx={bx} cy={by} r={((ring + i * 75) % 225)} fill="none" stroke="#22D3EE" strokeWidth={4} opacity={0.8 * (1 - ((ring + i * 75) % 225) / 235)} />))}
        <g transform={`translate(${bx} ${by})`}>
          <ellipse cx={-90} cy={-10} rx={100} ry={34} fill="#334155" transform={`rotate(${-20 - flap * 26} -90 -10)`} />
          <ellipse cx={90} cy={-10} rx={100} ry={34} fill="#334155" transform={`rotate(${20 + flap * 26} 90 -10)`} />
          <ellipse cx={0} cy={0} rx={44} ry={60} fill="#475569" />
          <circle cx={0} cy={-52} r={28} fill="#475569" />
          <path d="M-16 -44 Q0 -66 16 -44 Q0 -30 -16 -44 Z" fill="#F59E0B" />
          <circle cx={-10} cy={-58} r={4} fill="#111827" />
          <circle cx={10} cy={-58} r={4} fill="#111827" />
          <path d="M-14 -72 L-20 -92 L-6 -80 Z" fill="#475569" />
          <path d="M14 -72 L20 -92 L6 -80 Z" fill="#475569" />
        </g>
        <text x={600} y={640} textAnchor="middle" fill="#E0F7FF" fontSize={24} fontWeight={700} fontFamily="Poppins">GUA GELAP TOTAL — TANPA MENABRAK APA PUN</text>
        <StageLabel text="SONAR DARI HIDUNG — RADAR YANG TIDAK PERNAH TIDUR" accent={a} />
      </g>);
    }
    case "horseshoecrab": {
      const dropY = interpolate(p, [0.2, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const vialGlow = 0.4 + 0.6 * dropY * pulse;
      const waveY = Math.sin(f / 16) * 6;
      return (<g>
        <Night seed={24} frame={f} top="#0A1030" bottom="#0F2A3A" />
        <path d="M0 800 L0 620 Q300 590 600 610 Q900 630 1200 600 L1200 800 Z" fill="#0E7490" />
        <WaveLine y={620 + waveY} color="#BAE6FD" frame={f} />
        <g transform={`translate(480 560)`}>
          <ellipse cx={0} cy={0} rx={150} ry={60} fill="#78716C" />
          <path d="M-150 0 Q-170 -70 -120 -90 Q0 -120 120 -90 Q170 -70 150 0 Q0 30 -150 0 Z" fill="#A8A29E" />
          <circle cx={-50} cy={-60} r={10} fill="#111827" />
          <circle cx={50} cy={-60} r={10} fill="#111827" />
          <path d="M150 0 Q220 20 260 70" stroke="#78716C" strokeWidth={16} fill="none" strokeLinecap="round" />
          <path d="M120 30 Q190 70 240 110" stroke="#78716C" strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M-150 0 Q-200 30 -220 80" stroke="#78716C" strokeWidth={12} fill="none" strokeLinecap="round" />
          {[0, 1, 2, 3, 4, 5].map((i) => (<line key={i} x1={-120 + i * 48} y1={-20} x2={-120 + i * 48} y2={30} stroke="#57534E" strokeWidth={4} opacity={0.7} />))}
        </g>
        <g transform={`translate(880 520)`}>
          <rect x={-50} y={-80} width={100} height={180} rx={20} fill="#E0F2FE" opacity={0.35} />
          <rect x={-50} y={40} width={100} height={60} rx={16} fill="#38BDF8" opacity={0.35 + 0.6 * dropY} />
          <rect x={-58} y={-100} width={116} height={24} rx={12} fill="#94A3B8" />
          <circle cx={0} cy={-30} r={20} fill="#38BDF8" opacity={vialGlow} />
        </g>
        <g transform={`translate(880 ${380 + dropY * 60})`} opacity={dropY > 0 && dropY < 1 ? 1 : 0}>
          <path d="M0 -16 Q14 4 0 18 Q-14 4 0 -16 Z" fill="#38BDF8" />
        </g>
        <text x={600} y={180} textAnchor="middle" fill="#E0F7FF" fontSize={24} fontWeight={700} fontFamily="Poppins">DARAH BIRU — TEMBAGA, BUKAN ZAT BESI</text>
        <StageLabel text="TETES DARAH BIRU — OBAT AMAN SEBELUM DISUNTIK" accent={a} />
      </g>);
    }
    case "earthworm": {
      const rise = interpolate(p, [0.1, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const rainDrop = (f * 4) % 500;
      const wiggle = Math.sin(f / 9) * 8;
      return (<g>
        <Night seed={25} frame={f} top="#0B1030" bottom="#1A2A1A" />
        {Array.from({ length: 8 }, (_, i) => (<line key={i} x1={140 + i * 140} y1={(rainDrop + i * 63) % 520} x2={130 + i * 140} y2={(rainDrop + i * 63) % 520 + 26} stroke="#7DD3FC" strokeWidth={4} strokeLinecap="round" opacity={0.7} />))}
        <g transform={`translate(${600 + wiggle} ${700 - rise * 140})`}>
          <path d="M-24 0 Q-30 -80 -12 -130 Q0 -160 12 -130 Q30 -80 24 0 Q0 14 -24 0 Z" fill="#F472B6" />
          <path d="M-24 -20 Q0 -8 24 -20 M-22 -50 Q0 -38 22 -50 M-18 -80 Q0 -68 18 -80 M-14 -110 Q0 -100 14 -110" stroke="#BE185D" strokeWidth={4} fill="none" />
          <circle cx={0} cy={-140} r={12} fill="#F9A8D4" />
        </g>
        <path d="M0 800 L0 560 Q300 520 600 550 Q900 580 1200 540 L1200 800 Z" fill="#451A03" />
        <path d="M0 560 Q300 520 600 550 Q900 580 1200 540" fill="none" stroke="#78350F" strokeWidth={5} />
        <path d="M200 620 Q400 600 600 620 T1100 610" stroke="#78350F" strokeWidth={4} fill="none" opacity={0.6} />
        <path d="M300 700 Q500 680 700 700 T1100 690" stroke="#78350F" strokeWidth={4} fill="none" opacity={0.5} />
        {[0, 1, 2].map((i) => (<ellipse key={i} cx={300 + i * 260} cy={560} rx={30} ry={8} fill="#F472B6" opacity={0.5 + 0.4 * Math.sin(f / 14 + i)} />))}
        <ellipse cx={300} cy={520} rx={90} ry={18} fill="#166534" opacity={0.8} />
        <ellipse cx={900} cy={520} rx={90} ry={18} fill="#166534" opacity={0.8} />
        <StageLabel text="EMBUN TURUN — CACING NAIK KE PERMUKAAN" accent={a} />
      </g>);
    }
    case "lunamoth": {
      const flap = Math.sin(f / 6) * 0.45;
      const flyX = 600 + Math.sin(f / 24) * 120;
      const flyY = 340 + Math.sin(f / 16) * 40;
      const days = Math.floor(interpolate(p, [0.1, 0.9], [0, 7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
      return (<g>
        <Night seed={26} frame={f} top="#0B1030" bottom="#1A2A1A" />
        <Ground color="#14532D" />
        <g transform={`translate(${flyX} ${flyY})`}>
          <ellipse cx={-70} cy={-20} rx={90} ry={52} fill="#86EFAC" transform={`rotate(${-24 - flap * 26} -70 -20)`} />
          <ellipse cx={70} cy={-20} rx={90} ry={52} fill="#86EFAC" transform={`rotate(${24 + flap * 26} 70 -20)`} />
          <ellipse cx={-60} cy={50} rx={50} ry={70} fill="#A7F3D0" transform={`rotate(${-10 - flap * 10} -60 50)`} />
          <ellipse cx={60} cy={50} rx={50} ry={70} fill="#A7F3D0" transform={`rotate(${10 + flap * 10} 60 50)`} />
          <path d="M-70 30 Q-90 110 -70 150 M70 30 Q90 110 70 150" stroke="#86EFAC" strokeWidth={6} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={0} rx={20} ry={52} fill="#FDE68A" />
          <circle cx={0} cy={-46} r={18} fill="#FDE68A" />
          <circle cx={-6} cy={-48} r={3} fill="#111827" />
          <circle cx={6} cy={-48} r={3} fill="#111827" />
          <path d="M-8 -62 Q-20 -84 -34 -88 M8 -62 Q20 -84 34 -88" stroke="#FDE68A" strokeWidth={4} fill="none" strokeLinecap="round" />
          <circle cx={-70} cy={-20} r={8} fill="#FDE68A" opacity={0.8} />
          <circle cx={70} cy={-20} r={8} fill="#FDE68A" opacity={0.8} />
        </g>
        <g transform={`translate(600 620)`}>
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i}>
              <circle cx={-180 + i * 60} cy={0} r={20} fill={i < days ? a : "#1E293B"} stroke={a} strokeWidth={3} />
              <text x={-180 + i * 60} y={7} textAnchor="middle" fill={i < days ? "#06283D" : "#94A3B8"} fontSize={18} fontWeight={800} fontFamily="Poppins">{i + 1}</text>
            </g>
          ))}
          <text x={0} y={56} textAnchor="middle" fill="#E0F7FF" fontSize={22} fontWeight={700} fontFamily="Poppins">TUJUH HARI — KAWIN, BERTELUR, LALU PERGI</text>
        </g>
        <StageLabel text="TANPA MULUT YANG BERFUNGSI — HIDUP SEMINGGU" accent={a} />
      </g>);
    }
    default:
      return <g />;
  }
};

const WaveLine: React.FC<{ y: number; amp?: number; color: string; frame: number; speed?: number; width?: number; op?: number }> = ({ y, amp = 12, color, frame, speed = 0.06, width = 3, op = 0.8 }) => {
  let d = `M-20 ${y}`;
  for (let x = -20; x <= 1220; x += 40) {
    d += ` Q ${x + 20} ${y + Math.sin(x / 90 + frame * speed) * amp} ${x + 40} ${y}`;
  }
  return <path d={d} fill="none" stroke={color} strokeWidth={width} opacity={op} strokeLinecap="round" />;
};

// ---------- stage + scene visual ----------
export const SceneVisual: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short"; progress: number }> = ({ cfg, seg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const zoom = 1 + progress * 0.045; // slow zoom ala Zack
  const panX = (progress - 0.5) * -14;
  const stageW = long ? 1060 : 1360;
  const stageH = Math.round(stageW * (800 / 1200));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: "50%", top: long ? 126 : 470, transform: "translateX(-50%)", width: stageW, height: stageH, borderRadius: 28, overflow: "hidden", border: `2px solid ${cfg.accent}44`, boxShadow: "0 24px 70px rgba(0,0,0,.5)", background: "linear-gradient(180deg,#0A1930 0%,#0B1030 55%,#050914 100%)" }}>
        {cfg.footage ? (
          <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})` }}>
            <OffthreadVideo src={staticFile(cfg.footage)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ) : null}
        <svg viewBox="0 0 1200 800" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${600 + panX} 400) scale(${zoom}) translate(-600 -400)`}>
            <SceneInner t={cfg.template} p={progress} f={frame} a={cfg.accent} seg={seg} footage={!!cfg.footage} />
          </g>
          <Leaves seed={seg * 7 + 3} n={12} frame={frame} />
          <Rimba frame={frame} p={progress} accent={cfg.accent} />
        </svg>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 90% at 50% 30%, transparent 55%, rgba(2,10,20,.5) 100%)" }} />
      </div>
      {!long && (
        <svg viewBox="0 0 1440 400" style={{ position: "absolute", left: 0, right: 0, top: 1640, width: "100%" }}>
          <path d="M0 210 Q 240 150 480 200 T 960 195 T 1440 205 V400 H0 Z" fill="#0B2D4D" />
          <path d="M0 260 Q 240 205 480 252 T 960 248 T 1440 258 V400 H0 Z" fill="#07263F" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

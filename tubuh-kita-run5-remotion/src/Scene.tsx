import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "./fonts";
import type { Mood, SegCfg } from "./config";

// =====================================================================
// Tubuh Kita run5 — KOMBINASI kartun/animasi 3D (utama) + footage bebas
// lisensi Mixkit sebagai latar segmen 15, 23, 24 (SUMBER_LISENSI.md).
// Gaya Zack (satu objek utama per adegan, slow zoom/pan, close-up +
// highlight, adegan progresif) + Xenost untuk Shorts + aturan edit baru
// 2026-12-07 22:46 WIB: maskot "Tulang" bergerak + bereaksi, subtitle
// Poppins Bold, frame baru tiap <=4 detik (PhaseCam di Video.tsx).
// Semua elemen penting di 78% atas frame (long: y<842; short: y<1997).
// Fakta/angka HANYA dari stok entri #093.
// =====================================================================

export function rng(seed: number) {
  let a = seed * 2654435761 % 4294967296;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const TAU = Math.PI * 2;

// ---------- tulang kartun (batang + 4 bonggol) ----------
export const BoneShape: React.FC<{ x: number; y: number; w: number; h: number; fill?: string; stroke?: string; rotate?: number; opacity?: number }> = ({ x, y, w, h, fill = "#F8FAFC", stroke = "#CBD5E1", rotate = 0, opacity = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rotate})`} opacity={opacity}>
    <rect x={-w / 2 + 12} y={-h / 2} width={w - 24} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth={3} />
    <circle cx={-w / 2 + 12} cy={-h / 2 + 2} r={h * 0.52} fill={fill} stroke={stroke} strokeWidth={3} />
    <circle cx={-w / 2 + 12} cy={h / 2 - 2} r={h * 0.52} fill={fill} stroke={stroke} strokeWidth={3} />
    <circle cx={w / 2 - 12} cy={-h / 2 + 2} r={h * 0.52} fill={fill} stroke={stroke} strokeWidth={3} />
    <circle cx={w / 2 - 12} cy={h / 2 - 2} r={h * 0.52} fill={fill} stroke={stroke} strokeWidth={3} />
  </g>
);

// ---------- headline (kecil rapi, atas kiri) ----------
export const Headline: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short" }> = ({ cfg, seg, layout }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 15, stiffness: 140 } });
  const long = layout === "long";
  return (
    <div
      style={{
        position: "absolute",
        top: long ? 46 : 110,
        left: long ? 72 : 64,
        right: long ? undefined : 64,
        transform: `translateX(${(1 - s) * -50}px)`,
        opacity: s,
        fontFamily: FONT,
      }}
    >
      <div style={{ display: "inline-block", background: cfg.accent, color: "#0B1030", fontWeight: 700, fontSize: long ? 19 : 23, padding: "5px 13px", borderRadius: 999, letterSpacing: 2 }}>
        FAKTA {seg} / 27
      </div>
      <div style={{ marginTop: 11, fontSize: long ? 30 : 37, fontWeight: 700, color: "#fff", lineHeight: 1.15, maxWidth: long ? 1180 : 1240, textShadow: "0 3px 14px rgba(0,0,0,.65)" }}>
        {cfg.headline}
      </div>
    </div>
  );
};

// ---------- integrated stat chip (angka kecil terintegrasi adegan) ----------
export const StatChip: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!cfg.big) return null;
  const enter = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 120 } });
  const big = cfg.big;
  const num =
    big.kind === "count"
      ? Math.round(interpolate(frame, [8, Math.round(fps * 1.1) + 8], [0, big.value], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))
      : null;
  const main = big.kind === "count" ? `${num.toLocaleString("id-ID")}${big.suffix}` : big.text;
  const long = layout === "long";
  return (
    <div
      style={{
        position: "absolute",
        left: long ? 72 : 64,
        top: long ? 196 : 330,
        transform: `translateY(${(1 - enter) * 26}px)`,
        opacity: enter,
        fontFamily: FONT,
        background: "rgba(10,16,48,.78)",
        border: `2px solid ${cfg.accent}88`,
        borderLeft: `7px solid ${cfg.accent}`,
        borderRadius: 16,
        padding: long ? "13px 22px 11px" : "16px 26px 13px",
        boxShadow: "0 10px 30px rgba(0,0,0,.45)",
        maxWidth: long ? 560 : 900,
      }}
    >
      <div style={{ fontSize: long ? 40 : 50, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.05, letterSpacing: 0.5 }}>
        {main}
      </div>
      <div style={{ marginTop: 5, fontSize: long ? 17 : 21, fontWeight: 700, color: cfg.accent, letterSpacing: 1.6 }}>
        {big.label}
      </div>
    </div>
  );
};

// ---------- MASCOT "Tulang" — tulang kecil putih berwajah ----------
// Berdenyut pelan, menggerakkan lengan per fase (0: diam, 1: menunjuk,
// 2: melambai), ekspresi berubah per mood segmen. Posisi: pojok kanan
// bawah zona adegan. Sifat terkunci (Xenost): Tulang itu PENASARAN +
// PEMBERANI — selalu menunjuk fakta baru dengan mata berbinar.
export const Mascot: React.FC<{ mood: Mood; layout: "long" | "short"; phase: number }> = ({ mood, layout, phase }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const s = 1 + 0.04 * Math.sin(frame * 0.09);
  const bob = Math.sin(frame * 0.06) * 4;
  const size = long ? 168 : 230;
  const armR = phase === 1 ? -55 : phase === 2 ? -140 : -10;
  const armL = phase === 2 ? 140 : 10;
  const eye = (cx: number) => {
    if (mood === "tenang" || mood === "lega")
      return <path d={`M${cx - 11} 100 Q${cx} 88 ${cx + 11} 100`} stroke="#1E293B" strokeWidth={5} fill="none" strokeLinecap="round" />;
    if (mood === "takjub" || mood === "kagum" || mood === "semangat")
      return <circle cx={cx} cy={98} r={10} fill="#1E293B" />;
    return <circle cx={cx} cy={98} r={8} fill="#1E293B" />;
  };
  const mouth = () => {
    switch (mood) {
      case "takjub": return <ellipse cx={100} cy={128} rx={10} ry={13} fill="#1E293B" />;
      case "tertawa": case "semangat": return <ellipse cx={100} cy={126} rx={17} ry={14} fill="#1E293B" />;
      case "sedih": return <path d="M82 134 Q100 118 118 134" stroke="#1E293B" strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "khawatir": return <path d="M84 128 Q92 122 100 128 Q108 134 116 128" stroke="#1E293B" strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "tenang": case "lega": return <path d="M88 126 Q100 133 112 126" stroke="#1E293B" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
      default: return <path d="M84 124 Q100 140 116 124" stroke="#1E293B" strokeWidth={5} fill="none" strokeLinecap="round" />;
    }
  };
  const brow = () => {
    if (mood === "khawatir" || mood === "sedih")
      return (<g stroke="#1E293B" strokeWidth={4.5} strokeLinecap="round">
        <path d="M62 78 L84 84" /><path d="M138 78 L116 84" />
      </g>);
    if (mood === "bangga" || mood === "berani" || mood === "semangat")
      return (<g stroke="#1E293B" strokeWidth={4.5} strokeLinecap="round">
        <path d="M62 80 L84 76" /><path d="M116 76 L138 80" />
      </g>);
    return null;
  };
  return (
    <div style={{ position: "absolute", right: long ? 78 : 66, bottom: long ? 226 : 620, width: size, height: size, transform: `translateY(${bob}px)`, zIndex: 5 }}>
      <svg width={size} height={size} viewBox="0 0 200 200">
        <ellipse cx={100} cy={192} rx={34} ry={7} fill="#000" opacity={0.35} />
        <g style={{ transform: `scale(${s}) rotate(-8deg)`, transformOrigin: "100px 100px" }}>
          <rect x={28} y={78} width={144} height={46} rx={23} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
          <circle cx={30} cy={80} r={24} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
          <circle cx={30} cy={122} r={24} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
          <circle cx={170} cy={80} r={24} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
          <circle cx={170} cy={122} r={24} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
          {eye(78)}{eye(122)}{brow()}{mouth()}
          {(mood === "kagum" || mood === "bangga" || mood === "semangat") && (
            <g fill="#FDE047">
              <path d="M150 44 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" />
              <path d="M44 52 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z" />
            </g>
          )}
        </g>
        <g stroke="#64748B" strokeWidth={7} strokeLinecap="round">
          <line x1={46} y1={140} x2={26} y2={140 + armL * 0.45} style={{ transform: `rotate(${armL}deg)`, transformOrigin: "46px 140px" }} />
          <line x1={154} y1={140} x2={174} y2={140 + armR * 0.45} style={{ transform: `rotate(${armR}deg)`, transformOrigin: "154px 140px" }} />
        </g>
      </svg>
    </div>
  );
};

// ---------- serat otot (garis bergelombang) ----------
export const MuscleFiber: React.FC<{ x: number; y: number; len: number; color?: string; phase?: number; sw?: number }> = ({ x, y, len, color = "#EF4444", phase = 0, sw = 10 }) => {
  const frame = useCurrentFrame();
  const w = Math.sin(frame * 0.12 + phase) * 6;
  return (
    <path d={`M${x} ${y} Q${x + len / 2} ${y + w} ${x + len} ${y}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" />
  );
};

// Area adegan: kotak kerja tiap scene (long 1700x480 di y330; short 1200x1300 di y560).
export const box = (long: boolean) =>
  long ? { x: 110, y: 330, w: 1700, h: 480 } : { x: 120, y: 560, w: 1200, h: 1300 };
export const SceneBox: React.FC<{ layout: "long" | "short"; children: React.ReactNode }> = ({ layout, children }) => {
  const b = box(layout === "long");
  return (
    <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h }}>
      {children}
    </div>
  );
};
export const Cap: React.FC<{ text: string; long: boolean; top?: number; left?: number }> = ({ text, long, top, left }) => {
  if (!text) return null;
  return (
    <div style={{ position: "absolute", top: top ?? (long ? 400 : 1160), left: left ?? 0, fontFamily: FONT, fontWeight: 700, fontSize: long ? 22 : 27, color: "#C7D2FE" }}>
      {text}
    </div>
  );
};

type SceneProps = { cfg: SegCfg; layout: "long" | "short"; progress: number };

// ================= ADEGAN 1–9 =================

// SEG 1: femur raksasa seperti piala + balok beton retak (ide Gemini).
export const FemurScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.42 : W / 2, cy = long ? H * 0.52 : H * 0.38;
  const glow = 0.6 + 0.4 * Math.sin(frame * 0.08);
  const crackK = clamp01((progress - 0.4) / 0.4);
  const sparks = [0, 1, 2, 3, 4].map((i) => {
    const a = (i / 5) * TAU + frame * 0.01;
    return { x: cx + Math.cos(a) * 200, y: cy - 60 + Math.sin(a) * 150 };
  });
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* podium piala */}
        <rect x={cx - 190} y={cy + 130} width={380} height={46} rx={12} fill="#78350F" stroke="#FBBF24" strokeWidth={4} />
        <text x={cx} y={cy + 162} textAnchor="middle" fill="#FDE68A" fontSize={26} fontFamily={FONT} fontWeight={700}>JUARA TERKUAT</text>
        {/* femur vertikal */}
        <g transform={`translate(${cx},${cy - 50})`}>
          <rect x={-42} y={-150} width={84} height={300} rx={42} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
          <circle cx={-34} cy={-150} r={46} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
          <circle cx={34} cy={-150} r={46} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
          <circle cx={-30} cy={150} r={40} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
          <circle cx={30} cy={150} r={40} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
        </g>
        {sparks.map((s, i) => (
          <g key={i} opacity={glow}>
            <line x1={s.x - 12} y1={s.y} x2={s.x + 12} y2={s.y} stroke="#FDE047" strokeWidth={4} strokeLinecap="round" />
            <line x1={s.x} y1={s.y - 12} x2={s.x} y2={s.y + 12} stroke="#FDE047" strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
        {/* balok beton retak */}
        <g transform={`translate(${long ? W - 420 : 60},${long ? 90 : 900})`} opacity={0.9}>
          <rect width={long ? 300 : 420} height={140} rx={10} fill="#64748B" stroke="#334155" strokeWidth={4} />
          <path d="M60 10 L110 60 L80 100 L130 130" fill="none" stroke="#0F172A" strokeWidth={5} opacity={crackK} />
          <path d="M200 10 L170 70 L220 110" fill="none" stroke="#0F172A" strokeWidth={5} opacity={crackK} />
          <text x={long ? 150 : 210} y={180} textAnchor="middle" fill="#CBD5E1" fontSize={26} fontFamily={FONT} fontWeight={700}>BETON ✗ KALAH</text>
        </g>
      </svg>
      <Cap text="" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 2: tulang vs baja & beton — timbangan / tulang menghancurkan balok.
export const SteelBoneScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const smash = Math.sin(frame * 0.06) * 8;
  const items = [
    { label: "BAJA", color: "#94A3B8", x: long ? 300 : 200, broken: true },
    { label: "BETON", color: "#64748B", x: long ? 800 : 600, broken: true },
    { label: "TULANG", color: "#F8FAFC", x: long ? 1300 : 1000, broken: false },
  ];
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {items.map((it, i) => (
          <g key={i} transform={`translate(${it.x},${long ? 200 : 420 + i * 260})`}>
            {it.broken ? (
              <g>
                <rect x={-130} y={-50} width={260} height={100} rx={12} fill={it.color} stroke="#0F172A" strokeWidth={4} transform={`rotate(${-8 + smash * 0.3})`} />
                <path d="M-40 -50 L-10 0 L-40 50" fill="none" stroke="#0F172A" strokeWidth={5} />
                <text x={0} y={110} textAnchor="middle" fill="#FCA5A5" fontSize={26} fontFamily={FONT} fontWeight={700}>{it.label} ✗</text>
              </g>
            ) : (
              <g>
                <BoneShape x={0} y={0} w={280} h={64} />
                <text x={0} y={110} textAnchor="middle" fill="#34D399" fontSize={28} fontFamily={FONT} fontWeight={700}>{it.label} ✓ MENANG</text>
              </g>
            )}
          </g>
        ))}
        <text x={long ? 90 : 60} y={long ? 60 : 120} fill="#fff" fontSize={28} fontFamily={FONT} fontWeight={700}>GRAM DEMI GRAM — TULANG MENGALAHKAN BAJA</text>
      </svg>
      <Cap text="✦ ringan tapi berongga berlapis, seperti jembatan baja" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 3: 300 tulang bayi menyatu jadi 206 (ide Gemini).
export const BabyBonesScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const rand = rng(31);
  const pieces = Array.from({ length: 16 }, (_, i) => {
    const tx = long ? 1100 + (i % 4) * 130 : 700 + (i % 4) * 120;
    const ty = long ? 80 + Math.floor(i / 4) * 90 : 700 + Math.floor(i / 4) * 90;
    const sx = (long ? 700 : 500) + rand() * (long ? 900 : 600), sy = 40 + rand() * 200;
    const x = sx + (tx - sx) * progress;
    const y = sy + (ty - sy) * progress;
    return { x, y, r: 0.5 + progress * 0.5, i };
  });
  const shown = Math.round(300 - progress * 94);
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {pieces.map((p) => (
          <BoneShape key={p.i} x={p.x} y={p.y} w={90 * p.r + 30} h={26 * p.r + 12} fill="#FBCFE8" stroke="#BE185D" rotate={Math.sin(frame * 0.05 + p.i) * 12} />
        ))}
        <g transform={`translate(${long ? 130 : 60},${long ? 120 : 300})`}>
          <text x={0} y={0} fill="#FBCFE8" fontSize={long ? 44 : 56} fontFamily={FONT} fontWeight={700}>{shown} TULANG</text>
          <text x={0} y={long ? 52 : 66} fill="#fff" fontSize={28} fontFamily={FONT} fontWeight={700}>BAYI → DEWASA: 300 → 206</text>
          <text x={0} y={long ? 100 : 120} fill="#FDE68A" fontSize={26} fontFamily={FONT} fontWeight={700}>BUKAN HILANG — DIRAKIT JADI LEBIH KUAT</text>
        </g>
        {/* kerangka dewasa hasil rakitan */}
        <g transform={`translate(${long ? 1230 : 700},${long ? 330 : 1080})`} opacity={0.4 + 0.6 * progress}>
          <BoneShape x={0} y={0} w={220} h={52} />
        </g>
      </svg>
      <Cap text="✦ tulang bayi masih lunak, lalu menyatu jadi kokoh" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 4: stapes mungil di ujung pensil + kaca pembesar (ide Gemini).
export const StapesScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.4 : W / 2, cy = long ? H * 0.52 : H * 0.36;
  const glow = 0.7 + 0.3 * Math.sin(frame * 0.1);
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* pensil raksasa */}
        <g transform={`translate(${long ? 120 : 80},${long ? 300 : 900}) rotate(-8)`}>
          <rect width={long ? 900 : 900} height={60} rx={8} fill="#FBBF24" stroke="#B45309" strokeWidth={4} />
          <path d={`M${long ? 900 : 900} 0 L${long ? 990 : 990} 30 L${long ? 900 : 900} 60 Z`} fill="#FDE68A" stroke="#B45309" strokeWidth={4} />
          <circle cx={long ? 962 : 962} cy={30} r={7} fill="#1E293B" />
        </g>
        {/* stapes = sanggurdi mungil berkilau di ujung pensil */}
        <g transform={`translate(${cx},${cy - 40})`} opacity={glow}>
          <path d="M-46 -30 L-46 26 Q-46 62 0 62 Q46 62 46 26 L46 -30 L26 -30 L26 22 Q26 40 0 40 Q-26 40 -26 22 L-26 -30 Z" fill="#22D3EE" stroke="#0E7490" strokeWidth={4} />
          <rect x={-56} y={-46} width={112} height={20} rx={10} fill="#22D3EE" stroke="#0E7490" strokeWidth={4} />
        </g>
        <g transform={`translate(${long ? W - 460 : 60},${long ? 70 : 1050})`}>
          <circle cx={80} cy={80} r={74} fill="#0F172A" stroke="#E2E8F0" strokeWidth={5} />
          <path d="M64 60 Q80 44 96 60" fill="none" stroke="#38BDF8" strokeWidth={4} strokeLinecap="round" />
          <path d="M52 84 Q80 108 108 84" fill="none" stroke="#38BDF8" strokeWidth={4} strokeLinecap="round" />
          <text x={180} y={70} fill="#fff" fontSize={28} fontFamily={FONT} fontWeight={700}>GETARAN SUARA</text>
          <text x={180} y={112} fill="#BAE6FD" fontSize={26} fontFamily={FONT} fontWeight={700}>LEWAT SINI SEMUA</text>
        </g>
      </svg>
      <Cap text="✦ sekecil ujung pensil, penentu dunia suaramu" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 5: kerangka tangan & kaki menyala bergantian (ide Gemini).
export const HandsFeetScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const handOn = Math.sin(frame * 0.06) > -0.2;
  const footOn = Math.sin(frame * 0.06 + Math.PI) > -0.2;
  const hx = long ? 420 : W / 2, hy = long ? 230 : 380;
  const fx = long ? 1250 : W / 2, fy = long ? 230 : 950;
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* tangan: telapak + 5 jari tulang */}
        <g transform={`translate(${hx},${hy})`} opacity={handOn ? 1 : 0.35}>
          <rect x={-70} y={-40} width={140} height={150} rx={50} fill="#831843" stroke="#F472B6" strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <rect x={-64 + i * 28} y={-150 - (i === 2 ? 30 : i === 0 || i === 4 ? -20 : 0)} width={20} height={120} rx={10} fill="#F472B6" stroke="#831843" strokeWidth={3} />
              <circle cx={-54 + i * 28} cy={-150 - (i === 2 ? 30 : i === 0 || i === 4 ? -20 : 0)} r={12} fill="#FBCFE8" />
            </g>
          ))}
          <text x={0} y={150} textAnchor="middle" fill="#F9A8D4" fontSize={28} fontFamily={FONT} fontWeight={700}>TANGAN ✦ MENGETIK • MENGGENGGAM</text>
        </g>
        {/* kaki: telapak + jari */}
        <g transform={`translate(${fx},${fy})`} opacity={footOn ? 1 : 0.35}>
          <rect x={-80} y={-60} width={160} height={220} rx={70} fill="#4C0519" stroke="#F472B6" strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={-60 + i * 30} cy={-80} r={16} fill="#F472B6" stroke="#831843" strokeWidth={3} />
          ))}
          <text x={0} y={170} textAnchor="middle" fill="#F9A8D4" fontSize={28} fontFamily={FONT} fontWeight={700}>KAKI ✦ MENOPANG • MENYEIMBANGKAN</text>
        </g>
      </svg>
      <Cap text="✦ dari 206 tulangmu, lebih dari separuh di sini" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 6: masseter menggigit pemberat besi sampai memercik (ide Gemini).
export const MasseterScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const bite = 1 + 0.06 * Math.abs(Math.sin(frame * 0.25));
  const sparks = [0, 1, 2, 3].map((i) => {
    const t = (((frame * 0.02 + i * 0.25) % 1) + 1) % 1;
    return { x: (long ? 780 : 820) + t * 160, y: (long ? 190 : 620) - t * 120, o: 1 - t };
  });
  const jx = long ? 480 : W / 2, jy = long ? 230 : 400;
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* profil kepala + rahang */}
        <g transform={`translate(${jx},${jy}) scale(${bite})`}>
          <circle cx={0} cy={-60} r={120} fill="#FCD9B8" stroke="#B45309" strokeWidth={4} />
          <path d="M-110 20 Q-100 110 0 120 Q100 110 110 20 L90 20 Q80 80 0 88 Q-80 80 -90 20 Z" fill="#FCD9B8" stroke="#B45309" strokeWidth={4} />
          {/* masseter menyala */}
          <ellipse cx={-62} cy={30} rx={58} ry={40} fill="#EF4444" stroke="#7F1D1D" strokeWidth={4} />
          <text x={-62} y={38} textAnchor="middle" fill="#fff" fontSize={18} fontFamily={FONT} fontWeight={700}>MASSETER</text>
          <circle cx={-40} cy={-70} r={10} fill="#1E293B" />
          <circle cx={45} cy={-70} r={10} fill="#1E293B" />
          <path d="M-70 -20 Q-40 -10 -20 -22" fill="none" stroke="#1E293B" strokeWidth={4} strokeLinecap="round" />
        </g>
        {/* pemberat besi digigit */}
        <g transform={`translate(${long ? 780 : 820},${long ? 190 : 620})`}>
          <rect x={-70} y={-40} width={140} height={80} rx={12} fill="#475569" stroke="#94A3B8" strokeWidth={4} />
          <text x={0} y={10} textAnchor="middle" fill="#fff" fontSize={24} fontFamily={FONT} fontWeight={700}>BESI</text>
        </g>
        {sparks.map((s, i) => (
          <g key={i} opacity={s.o}>
            <line x1={s.x - 10} y1={s.y} x2={s.x + 10} y2={s.y} stroke="#FDE047" strokeWidth={4} strokeLinecap="round" />
            <line x1={s.x} y1={s.y - 10} x2={s.x} y2={s.y + 10} stroke="#FDE047" strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
      </svg>
      <Cap text="✦ otot pipi kecil, tenaga gigitan mengejutkan" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 7: gluteus maximus membal + sosok berjalan tegak (ide Gemini).
export const GluteusScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const bounce = 1 + 0.08 * Math.abs(Math.sin(frame * 0.15));
  const gx = long ? W * 0.42 : W / 2, gy = long ? 240 : 420;
  const step = Math.sin(frame * 0.2) * 26;
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* otot gluteus besar membal */}
        <g transform={`translate(${gx},${gy}) scale(${bounce})`}>
          <ellipse cx={0} cy={0} rx={210} ry={150} fill="#A78BFA" stroke="#5B21B6" strokeWidth={5} />
          <MuscleFiber x={-180} y={-60} len={360} color="#C4B5FD" phase={0} />
          <MuscleFiber x={-180} y={60} len={360} color="#C4B5FD" phase={2} />
          <text x={0} y={10} textAnchor="middle" fill="#fff" fontSize={34} fontFamily={FONT} fontWeight={700}>GLUTEUS MAXIMUS</text>
        </g>
        {/* sosok berjalan tegak */}
        <g transform={`translate(${long ? W - 520 : 60},${long ? 90 : 900})`}>
          <circle cx={60} cy={30} r={34} fill="#FCD9B8" stroke="#B45309" strokeWidth={3} />
          <line x1={60} y1={64} x2={60} y2={170} stroke="#4C1D95" strokeWidth={16} strokeLinecap="round" />
          <line x1={60} y1={170} x2={60 + step} y2={300} stroke="#1E293B" strokeWidth={13} strokeLinecap="round" />
          <line x1={60} y1={170} x2={60 - step} y2={300} stroke="#1E293B" strokeWidth={13} strokeLinecap="round" />
          <line x1={60} y1={100} x2={10} y2={150} stroke="#FCD9B8" strokeWidth={11} strokeLinecap="round" />
          <line x1={60} y1={100} x2={110} y2={150} stroke="#FCD9B8" strokeWidth={11} strokeLinecap="round" />
          <text x={60} y={340} textAnchor="middle" fill="#C4B5FD" fontSize={24} fontFamily={FONT} fontWeight={700}>TEGAK • NAIK TANGGA</text>
        </g>
      </svg>
      <Cap text="✦ mesin pendorong utama setiap langkahmu" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 8: jantung berdenyut di treadmill tanpa henti (ide Gemini).
export const HeartMuscleScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const beat = 1 + 0.12 * Math.max(0, Math.sin(frame * 0.3));
  const hx = long ? W * 0.42 : W / 2, hy = long ? 230 : 420;
  const beltX = (((frame * 6) % 400) + 400) % 400;
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* treadmill */}
        <rect x={long ? 150 : 80} y={long ? 360 : 820} width={long ? 1100 : 1040} height={40} rx={20} fill="#1E293B" stroke="#64748B" strokeWidth={4} />
        <line x1={long ? 150 + beltX : 80 + beltX} y1={long ? 380 : 840} x2={long ? 250 + beltX : 180 + beltX} y2={long ? 380 : 840} stroke="#F87171" strokeWidth={6} strokeLinecap="round" />
        {/* jantung berdenyut */}
        <g transform={`translate(${hx},${hy}) scale(${beat})`}>
          <path d="M0 90 C-140 -10 -110 -130 0 -60 C110 -130 140 -10 0 90 Z" fill="#F472B6" stroke="#BE185D" strokeWidth={5} />
          <circle cx={-30} cy={-70} r={8} fill="#1E293B" /><circle cx={30} cy={-70} r={8} fill="#1E293B" />
          <path d="M-22 -42 Q0 -22 22 -42" stroke="#1E293B" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
        {/* detak: gelombang EKG */}
        <polyline points={`${long ? 1150 : 60},${long ? 200 : 1000} ${long ? 1210 : 180},${long ? 200 : 1000} ${long ? 1240 : 240},${long ? 130 : 930} ${long ? 1270 : 300},${long ? 260 : 1060} ${long ? 1300 : 360},${long ? 200 : 1000} ${long ? 1410 : 600},${long ? 200 : 1000}`} fill="none" stroke="#34D399" strokeWidth={6} strokeLinecap="round" />
        <text x={long ? 1150 : 60} y={long ? 320 : 1120} fill="#34D399" fontSize={26} fontFamily={FONT} fontWeight={700}>SEJAK SEBELUM LAHIR</text>
      </svg>
      <Cap text="✦ otot paling setia, tak pernah berhenti" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 9: manekin 600+ serat otot menyala serentak (ide Gemini).
export const Muscles600Scene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.42 : W / 2, cy = long ? H * 0.5 : H * 0.38;
  const wave = (i: number) => 0.45 + 0.55 * Math.max(0, Math.sin(frame * 0.08 - i * 0.7));
  const fibers = [0, 1, 2, 3, 4, 5].map((i) => ({ y: -120 + i * 56, c: ["#EF4444", "#F59E0B", "#34D399", "#38BDF8"][i % 4] }));
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* badan manekin: bahu datar agar kepala menempel */}
        <path d={`M${cx - 130} ${cy + 190} L${cx - 130} ${cy - 100} Q${cx - 130} ${cy - 170} ${cx - 60} ${cy - 170} L${cx + 60} ${cy - 170} Q${cx + 130} ${cy - 170} ${cx + 130} ${cy - 100} L${cx + 130} ${cy + 190} Z`} fill="#3B4A63" stroke="#94A3B8" strokeWidth={4} />
        {fibers.map((f, i) => (
          <g key={i} opacity={wave(i)}>
            <MuscleFiber x={cx - 90} y={cy + f.y} len={180} color={f.c} phase={i} />
          </g>
        ))}
        {/* lengan berotot */}
        <line x1={cx - 130} y1={cy - 140} x2={cx - 250} y2={cy + 20} stroke="#DC2626" strokeWidth={26} strokeLinecap="round" opacity={wave(2)} />
        <line x1={cx + 130} y1={cy - 140} x2={cx + 250} y2={cy + 20} stroke="#DC2626" strokeWidth={26} strokeLinecap="round" opacity={wave(5)} />
        <circle cx={cx} cy={cy - 195} r={52} fill="#FCD9B8" stroke="#B45309" strokeWidth={3} />
        <text x={long ? W - 420 : 60} y={long ? 120 : 900} fill="#fff" fontSize={30} fontFamily={FONT} fontWeight={700}>600+ MESIN KECIL</text>
        <text x={long ? W - 420 : 60} y={long ? 165 : 945} fill="#FDE68A" fontSize={26} fontFamily={FONT} fontWeight={700}>BERGERAK SERENTAK</text>
        <text x={long ? W - 420 : 60} y={long ? 210 : 990} fill="#C7D2FE" fontSize={24} fontFamily={FONT} fontWeight={600}>tersenyum • berkedip • berjalan</text>
      </svg>
      <Cap text="✦ ratusan mesin kecil, satu komando dari otak" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// ================= ADEGAN 10–18 =================

// SEG 10: bisep menarik tali; dorong dicoret (ide Gemini).
export const PullOnlyScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const pull = 30 + Math.sin(frame * 0.15) * 14;
  const ax = long ? 380 : W / 2, ay = long ? 180 : 380;
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* lengan + bisep menarik tali */}
        <g transform={`translate(${ax},${ay})`}>
          <g transform="scale(1.3)">
            <ellipse cx={-30} cy={-30} rx={42} ry={30} fill="#EF4444" stroke="#7F1D1D" strokeWidth={4} transform={`rotate(-30 -10 0)`} />
            <circle cx={0} cy={-90} r={10} fill="#FCD9B8" />
            <line x1={0} y1={-80} x2={-60 + pull * 0.4} y2={20} stroke="#FCD9B8" strokeWidth={20} strokeLinecap="round" />
            <line x1={-60 + pull * 0.4} y1={20} x2={-60 + pull} y2={120} stroke="#FCD9B8" strokeWidth={18} strokeLinecap="round" />
          </g>
          {/* tali ke beban */}
          <line x1={(-60 + pull) * 1.3} y1={156} x2={long ? 700 : 250} y2={156} stroke="#E2E8F0" strokeWidth={5} strokeDasharray="10 8" />
          <rect x={long ? 700 : 250} y={140} width={110} height={80} rx={12} fill="#475569" stroke="#94A3B8" strokeWidth={4} />
          <text x={long ? 755 : 305} y={188} textAnchor="middle" fill="#fff" fontSize={24} fontFamily={FONT} fontWeight={700}>BEBAN</text>
          <text x={(-60 + pull) * 1.3} y={185} textAnchor="middle" fill="#34D399" fontSize={26} fontFamily={FONT} fontWeight={700}>← TARIK ✓</text>
        </g>
        {/* dorong dicoret */}
        <g transform={`translate(${long ? W - 480 : 60},${long ? 90 : 900})`} opacity={0.85}>
          <rect width={long ? 380 : 1080} height={120} rx={16} fill="rgba(10,16,48,.85)" stroke="#EF4444" strokeWidth={3} />
          <text x={24} y={50} fill="#fff" fontSize={28} fontFamily={FONT} fontWeight={700}>MENDORONG? ✗ TIDAK BISA</text>
          <text x={24} y={94} fill="#FCA5A5" fontSize={24} fontFamily={FONT} fontWeight={700}>otot lain yang menarik balik</text>
          <line x1={14} y1={14} x2={long ? 366 : 1066} y2={106} stroke="#EF4444" strokeWidth={6} strokeLinecap="round" />
        </g>
      </svg>
      <Cap text="✦ semua gerakanmu = tarik-menarik antar otot" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 11: cakram tulang belakang mengembang di pagi hari (ide Gemini).
export const MorningHeightScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const expand = 0.7 + 0.3 * Math.sin(frame * 0.05);
  const cx = long ? W * 0.42 : W / 2;
  const discs = [0, 1, 2, 3].map((i) => ({ y: 90 + i * 80, k: 0.8 + 0.2 * Math.sin(frame * 0.07 + i) }));
  const morningH = 100 + progress * 26;
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* tulang belakang + cakram jeli */}
        <g transform={`translate(${cx},${long ? 40 : 60})`}>
          {discs.map((d, i) => (
            <g key={i}>
              <rect x={-90} y={d.y - 26} width={180} height={34} rx={10} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={3} />
              <ellipse cx={0} cy={d.y + 26} rx={70 * d.k * expand} ry={16 * d.k * expand} fill="#7DD3FC" stroke="#0369A1" strokeWidth={3} />
            </g>
          ))}
          <rect x={-90} y={330} width={180} height={34} rx={10} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={3} />
        </g>
        {/* penggaris pagi vs malam */}
        <g transform={`translate(${long ? W - 460 : 60},${long ? 80 : 900})`}>
          <line x1={0} y1={0} x2={0} y2={300} stroke="#E2E8F0" strokeWidth={5} />
          <line x1={-16} y1={300 - morningH * 2} x2={16} y2={300 - morningH * 2} stroke="#34D399" strokeWidth={5} />
          <line x1={-16} y1={300 - 200} x2={16} y2={300 - 200} stroke="#F87171" strokeWidth={5} />
          <text x={34} y={300 - morningH * 2 + 8} fill="#34D399" fontSize={26} fontFamily={FONT} fontWeight={700}>PAGI ↑ LEBIH TINGGI</text>
          <text x={34} y={300 - 192} fill="#FCA5A5" fontSize={26} fontFamily={FONT} fontWeight={700}>MALAM — TERTEKAN SEHARIAN</text>
        </g>
      </svg>
      <Cap text="✦ tidur itu literally membuatmu lebih tinggi" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 12: tulang mengelupas lapisan lama jadi baru (ide Gemini).
export const RenewalScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.42 : W / 2, cy = long ? H * 0.5 : H * 0.38;
  const peelK = clamp01(progress * 1.3);
  const glow = 0.6 + 0.4 * Math.sin(frame * 0.08);
  const years = Math.round(progress * 10);
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* tulang baru berkilau */}
        <g transform={`translate(${cx},${cy})`}>
          <BoneShape x={0} y={0} w={520} h={110} />
          <g opacity={glow}>
            <path d="M-160 -20 l6 14 14 6 -14 6 -6 14 -6 -14 -14 -6 14 -6 z" fill="#FDE047" />
            <path d="M140 -30 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5 z" fill="#FDE047" />
          </g>
          {/* lapisan lama terkelupas */}
          <g opacity={1 - peelK} transform={`translate(${-peelK * 160},${-peelK * 60}) rotate(${-peelK * 24})`}>
            <rect x={-260} y={-120} width={520} height={40} rx={20} fill="#94A3B8" stroke="#475569" strokeWidth={3} opacity={0.85} />
            <text x={0} y={-94} textAnchor="middle" fill="#0F172A" fontSize={22} fontFamily={FONT} fontWeight={700}>LAPISAN LAMA</text>
          </g>
        </g>
        {/* timer 10 tahun */}
        <g transform={`translate(${long ? W - 420 : 60},${long ? 80 : 900})`}>
          <rect width={long ? 340 : W - 120} height={110} rx={16} fill="rgba(10,16,48,.85)" stroke="#FBBF24" strokeWidth={3} />
          <text x={20} y={46} fill="#fff" fontSize={26} fontFamily={FONT} fontWeight={700}>TAHUN KE-{years} DARI 10</text>
          <rect x={20} y={62} width={long ? 300 : W - 160} height={18} rx={9} fill="#1E293B" />
          <rect x={20} y={62} width={(long ? 300 : W - 160) * progress} height={18} rx={9} fill="#FBBF24" />
        </g>
      </svg>
      <Cap text="✦ pola makan hari ini = tulangmu 10 tahun lagi" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 13: kubus kalsium melompat ke rongga tulang (ide Gemini).
export const CalciumScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.45 : W / 2, cy = long ? H * 0.5 : H * 0.4;
  const cubes = [0, 1, 2, 3, 4].map((i) => {
    const t = clamp01((progress - i * 0.15) / 0.2);
    const tx = cx - 180 + i * 90, ty = cy - 60 + (i % 2) * 70;
    return { x: tx, y: ty, o: t, r: 0.6 + 0.4 * t, i };
  });
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* penampang tulang berongga */}
        <g transform={`translate(${cx},${cy})`}>
          <rect x={-220} y={-110} width={440} height={220} rx={40} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={5} opacity={0.3} />
          <text x={0} y={-130} textAnchor="middle" fill="#fff" fontSize={26} fontFamily={FONT} fontWeight={700}>BANK KALSIUM TERBESAR</text>
        </g>
        {cubes.map((c) => (
          <g key={c.i} opacity={c.o} transform={`translate(${c.x},${c.y}) scale(${c.r})`}>
            <rect x={-28} y={-28} width={56} height={56} rx={10} fill="#F8FAFC" stroke="#38BDF8" strokeWidth={4} />
            <text x={0} y={8} textAnchor="middle" fill="#0369A1" fontSize={22} fontFamily={FONT} fontWeight={700}>Ca</text>
          </g>
        ))}
        {/* saraf + otot ikut dapat kalsium */}
        <g transform={`translate(${long ? 90 : 60},${long ? 330 : 1080})`}>
          <text x={0} y={0} fill="#BAE6FD" fontSize={26} fontFamily={FONT} fontWeight={700}>✓ SARAF KIRIM SINYAL</text>
          <text x={0} y={40} fill="#BAE6FD" fontSize={26} fontFamily={FONT} fontWeight={700}>✓ OTOT BERKONTRAKSI</text>
        </g>
      </svg>
      <Cap text="✦ kurang kalsium = tubuh mengambilnya dari tulang" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 14: kapsul vitamin D menuntun kalsium masuk sel (ide Gemini).
export const VitaminDScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const sunR = 46 + Math.sin(frame * 0.06) * 4;
  const guideX = 200 + progress * 500;
  const cx = long ? W * 0.55 : W / 2, cy = long ? H * 0.5 : H * 0.42;
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* matahari */}
        <g transform={`translate(${long ? 220 : 200},${long ? 120 : 220})`}>
          <circle r={sunR} fill="#FBBF24" stroke="#B45309" strokeWidth={4} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * TAU + frame * 0.01;
            return <line key={i} x1={Math.cos(a) * (sunR + 10)} y1={Math.sin(a) * (sunR + 10)} x2={Math.cos(a) * (sunR + 26)} y2={Math.sin(a) * (sunR + 26)} stroke="#FBBF24" strokeWidth={6} strokeLinecap="round" />;
          })}
          <text x={0} y={sunR + 60} textAnchor="middle" fill="#FDE68A" fontSize={26} fontFamily={FONT} fontWeight={700}>MATAHARI → VITAMIN D</text>
        </g>
        {/* dinding sel */}
        <g transform={`translate(${cx},${cy - 40})`}>
          <rect x={-260} y={-100} width={520} height={200} rx={30} fill="#1E293B" stroke="#38BDF8" strokeWidth={4} />
          <text x={0} y={-120} textAnchor="middle" fill="#fff" fontSize={26} fontFamily={FONT} fontWeight={700}>DINDING SEL — TULANG</text>
          {/* kapsul vitamin D menuntun */}
          <g transform={`translate(${-180 + progress * 130},0)`}>
            <rect x={-46} y={-24} width={92} height={48} rx={24} fill="#FBBF24" stroke="#B45309" strokeWidth={4} />
            <text x={0} y={8} textAnchor="middle" fill="#0F172A" fontSize={20} fontFamily={FONT} fontWeight={700}>Vit D</text>
          </g>
          {/* kubus kalsium mengikuti */}
          <g transform={`translate(${-260 + progress * 130},10)`}>
            <rect x={-26} y={-26} width={52} height={52} rx={10} fill="#F8FAFC" stroke="#38BDF8" strokeWidth={4} />
            <text x={0} y={8} textAnchor="middle" fill="#0369A1" fontSize={20} fontFamily={FONT} fontWeight={700}>Ca</text>
          </g>
          <text x={0} y={70} textAnchor="middle" fill="#BAE6FD" fontSize={24} fontFamily={FONT} fontWeight={700}>TANPA VITAMIN D, KALSIUM TAK TERSERAP</text>
        </g>
      </svg>
      <Cap text="" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 15: tulang angkat barbel + meteran kepadatan (footage di latar).
export const WeightTrainScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const lift = Math.sin(frame * 0.12) * 26;
  const denseK = 0.5 + progress * 0.5;
  const cx = long ? W * 0.4 : W / 2, cy = long ? H * 0.52 : H * 0.4;
  return (
    <SceneBox layout={layout}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, borderRadius: 24, background: "rgba(10,16,48,.35)", border: "2px solid #ffffff22" }} />
      <svg width={W} height={H}>
        {/* tulang angkat barbel */}
        <g transform={`translate(${cx},${cy + lift * 0.4})`}>
          <BoneShape x={0} y={0} w={300} h={70} rotate={-90} />
          <g transform={`translate(0,${-150 + lift})`}>
            <line x1={-260} y1={0} x2={260} y2={0} stroke="#94A3B8" strokeWidth={10} strokeLinecap="round" />
            <circle cx={-260} cy={0} r={52} fill="#F97316" stroke="#7C2D12" strokeWidth={4} />
            <circle cx={260} cy={0} r={52} fill="#F97316" stroke="#7C2D12" strokeWidth={4} />
          </g>
        </g>
        {/* meteran kepadatan */}
        <g transform={`translate(${long ? W - 480 : 60},${long ? 70 : 950})`}>
          <rect width={long ? 400 : W - 120} height={120} rx={16} fill="rgba(10,16,48,.85)" stroke="#34D399" strokeWidth={3} />
          <text x={20} y={36} fill="#C7D2FE" fontSize={22} fontFamily={FONT} fontWeight={700}>KEPADATAN TULANG</text>
          <rect x={20} y={52} width={long ? 360 : W - 160} height={22} rx={11} fill="#1E293B" />
          <rect x={20} y={52} width={(long ? 360 : W - 160) * denseK} height={22} rx={11} fill="#34D399" />
          <text x={20} y={104} fill="#34D399" fontSize={24} fontFamily={FONT} fontWeight={700}>NAIK — TAHAN PATAH</text>
        </g>
        <text x={long ? 90 : 60} y={long ? 350 : 1180} fill="#fff" fontSize={28} fontFamily={FONT} fontWeight={700}>TULANG MENDENGARKAN: BERI TANTANGAN!</text>
      </svg>
      <Cap text="✦ duduk diam seharian justru membuat tulang melemah" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 16: sendi lutut berputar, engsel kompleks (ide Gemini).
export const KneeScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const bend = 25 + Math.sin(frame * 0.09) * 30;
  const cx = long ? W * 0.42 : W / 2, cy = long ? H * 0.5 : H * 0.38;
  const spin = Math.sin(frame * 0.01) * 0.12;
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        <g transform={`translate(${cx},${cy}) scale(${1 + spin})`}>
          {/* tulang paha */}
          <rect x={-46} y={-210} width={92} height={190} rx={40} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
          {/* tulang kering menekuk */}
          <g transform={`rotate(${bend} 0 0)`}>
            <rect x={-40} y={10} width={80} height={190} rx={36} fill="#E2E8F0" stroke="#94A3B8" strokeWidth={4} />
          </g>
          {/* tempurung lutut */}
          <circle cx={0} cy={0} r={52} fill="#F472B6" stroke="#831843" strokeWidth={4} />
          {/* ligamen */}
          <line x1={-46} y1={-30} x2={-20} y2={60} stroke="#FBBF24" strokeWidth={6} />
          <line x1={46} y1={-30} x2={20} y2={60} stroke="#FBBF24" strokeWidth={6} />
          {/* busur tekuk */}
          <path d="M-110 -90 Q-190 0 -110 90" fill="none" stroke="#38BDF8" strokeWidth={5} strokeDasharray="10 8" />
          {/* cairan pelumas */}
          <circle cx={-70} cy={90} r={10} fill="#38BDF8" opacity={0.8} />
          <circle cx={70} cy={110} r={8} fill="#38BDF8" opacity={0.8} />
        </g>
        <g transform={`translate(${long ? W - 460 : 60},${long ? 80 : 950})`}>
          <text x={0} y={0} fill="#fff" fontSize={28} fontFamily={FONT} fontWeight={700}>BUKAN ENGSEL BIASA:</text>
          <text x={0} y={44} fill="#BAE6FD" fontSize={26} fontFamily={FONT} fontWeight={700}>✓ menekuk ✓ sedikit memutar</text>
          <text x={0} y={88} fill="#BAE6FD" fontSize={26} fontFamily={FONT} fontWeight={700}>✓ menahan seluruh beban tubuh</text>
        </g>
      </svg>
      <Cap text="✦ mesin paling rumit = paling butuh perawatan" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 17: patela perisai + katrol (ide Gemini).
export const PatellaScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.42 : W / 2, cy = long ? H * 0.5 : H * 0.38;
  const floatY = Math.sin(frame * 0.07) * 12;
  const glow = 0.65 + 0.35 * Math.sin(frame * 0.09);
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* tendon atas & bawah */}
        <line x1={cx} y1={cy - 210} x2={cx} y2={cy - 80} stroke="#FCA5A5" strokeWidth={14} strokeLinecap="round" />
        <line x1={cx} y1={cy + 80} x2={cx} y2={cy + 210} stroke="#FCA5A5" strokeWidth={14} strokeLinecap="round" />
        {/* patela perisai */}
        <g transform={`translate(${cx},${cy + floatY})`} opacity={glow}>
          <path d="M0 -90 L80 -40 L80 20 Q80 90 0 110 Q-80 90 -80 20 L-80 -40 Z" fill="#F472B6" stroke="#831843" strokeWidth={5} />
          <path d="M0 -60 L50 -25 L50 15 Q50 60 0 78 Q-50 60 -50 15 L-50 -25 Z" fill="#FBCFE8" opacity={0.7} />
          <text x={0} y={10} textAnchor="middle" fill="#831843" fontSize={26} fontFamily={FONT} fontWeight={700}>PATELA</text>
        </g>
        {/* katrol: tali melengkung */}
        <path d={`M${cx - 320} ${cy - 120} Q${cx} ${cy - 200} ${cx + 320} ${cy - 120}`} fill="none" stroke="#FBBF24" strokeWidth={5} strokeDasharray="12 10" />
        <g transform={`translate(${long ? W - 460 : 60},${long ? 80 : 950})`}>
          <text x={0} y={0} fill="#fff" fontSize={28} fontFamily={FONT} fontWeight={700}>SEPERTI KATROL:</text>
          <text x={0} y={44} fill="#F9A8D4" fontSize={26} fontFamily={FONT} fontWeight={700}>otot paha → tenaga lebih efisien</text>
        </g>
      </svg>
      <Cap text="✦ tulang di dalam tendon — trik rekayasa tubuhmu" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 18: hyoid melayang menopang lidah (ide Gemini).
export const HyoidScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.42 : W / 2, cy = long ? H * 0.5 : H * 0.38;
  const floatY = Math.sin(frame * 0.05) * 10;
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* tulang lain di sekitar, hyoid tidak menempel */}
        <g transform={`translate(${long ? 200 : 80},${long ? 120 : 300})`} opacity={0.5}>
          <BoneShape x={0} y={0} w={200} h={44} rotate={-14} />
          <text x={0} y={90} textAnchor="middle" fill="#94A3B8" fontSize={22} fontFamily={FONT} fontWeight={700}>TULANG LAIN</text>
        </g>
        <g transform={`translate(${long ? W - 300 : W - 200},${long ? 120 : 300})`} opacity={0.5}>
          <BoneShape x={0} y={0} w={200} h={44} rotate={14} />
          <text x={0} y={90} textAnchor="middle" fill="#94A3B8" fontSize={22} fontFamily={FONT} fontWeight={700}>TULANG LAIN</text>
        </g>
        {/* lidah di atas hyoid */}
        <g transform={`translate(${cx},${cy - 110 + floatY * 0.5})`}>
          <path d="M-120 0 Q-120 -70 0 -70 Q120 -70 120 0 Q120 50 0 50 Q-120 50 -120 0 Z" fill="#F472B6" stroke="#BE185D" strokeWidth={4} />
          <line x1={0} y1={-60} x2={0} y2={30} stroke="#BE185D" strokeWidth={4} />
        </g>
        {/* hyoid bentuk U melayang */}
        <g transform={`translate(${cx},${cy + 60 + floatY})`}>
          <path d="M-130 -40 Q-130 60 0 60 Q130 60 130 -40" fill="none" stroke="#34D399" strokeWidth={18} strokeLinecap="round" />
          <circle cx={-130} cy={-40} r={14} fill="#34D399" />
          <circle cx={130} cy={-40} r={14} fill="#34D399" />
        </g>
        <text x={long ? 90 : 60} y={long ? 320 : 900} fill="#6EE7B7" fontSize={26} fontFamily={FONT} fontWeight={700}>HYOID — MELAYANG, TAK MENEMPEL</text>
      </svg>
      <Cap text="✦ satu-satunya tulang tanpa tetangga" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// ================= ADEGAN 19–27 =================

// SEG 19: gigi + enamel seperti berlian (ide Gemini).
export const EnamelScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.42 : W / 2, cy = long ? H * 0.52 : H * 0.38;
  const shine = 0.5 + 0.5 * Math.sin(frame * 0.1);
  const sparks = [0, 1, 2, 3].map((i) => {
    const a = (i / 4) * TAU + frame * 0.012;
    return { x: cx + Math.cos(a) * 190, y: cy - 40 + Math.sin(a) * 130 };
  });
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* gigi */}
        <g transform={`translate(${cx},${cy})`}>
          <path d="M-110 -120 Q-110 -190 0 -190 Q110 -190 110 -120 L100 40 Q95 110 60 110 Q40 110 35 60 L25 10 Q0 -10 -25 10 L-35 60 Q-40 110 -60 110 Q-95 110 -100 40 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth={4} />
          {/* lapisan enamel berkilau */}
          <path d="M-110 -120 Q-110 -190 0 -190 Q110 -190 110 -120 L104 -60 Q0 -110 -104 -60 Z" fill="#BAE6FD" opacity={0.55 + 0.45 * shine} />
          <path d="M-60 -170 L-20 -120 L-50 -80" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={shine} />
        </g>
        {sparks.map((s, i) => (
          <g key={i} opacity={shine}>
            <line x1={s.x - 12} y1={s.y} x2={s.x + 12} y2={s.y} stroke="#E0F2FE" strokeWidth={4} strokeLinecap="round" />
            <line x1={s.x} y1={s.y - 12} x2={s.x} y2={s.y + 12} stroke="#E0F2FE" strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
        {/* tulang dicoret: gigi bukan tulang */}
        <g transform={`translate(${long ? W - 460 : 60},${long ? 80 : 950})`}>
          <BoneShape x={80} y={40} w={150} h={36} rotate={-10} />
          <line x1={-10} y1={-10} x2={170} y2={90} stroke="#EF4444" strokeWidth={7} strokeLinecap="round" />
          <text x={0} y={140} fill="#fff" fontSize={28} fontFamily={FONT} fontWeight={700}>GIGI ≠ TULANG</text>
          <text x={0} y={184} fill="#FCA5A5" fontSize={24} fontFamily={FONT} fontWeight={700}>enamel tak bisa tumbuh kembali!</text>
        </g>
      </svg>
      <Cap text="✦ zat terkeras tubuhmu justru butuh sikat paling rajin" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 20: bola mata melirik cepat + garis kecepatan (ide Gemini).
export const EyeMuscleScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.42 : W / 2, cy = long ? H * 0.5 : H * 0.38;
  const look = Math.sin(frame * 0.35) * 46;
  const blink = Math.abs(Math.sin(frame * 0.09)) > 0.96 ? 0.12 : 1;
  const lines = [0, 1, 2].map((i) => ({ y: cy - 60 + i * 60, x: cx - 330 + ((frame * 14 + i * 90) % 260) - 130 }));
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* garis kecepatan */}
        {lines.map((l, i) => (
          <line key={i} x1={l.x} y1={l.y} x2={l.x + 130} y2={l.y} stroke="#22D3EE" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
        ))}
        {/* bola mata */}
        <g transform={`translate(${cx},${cy}) scale(1,${blink})`}>
          <ellipse rx={210} ry={150} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={4} />
          <circle cx={look} cy={0} r={74} fill="#2563EB" stroke="#1E40AF" strokeWidth={4} />
          <circle cx={look} cy={0} r={34} fill="#0F172A" />
          <circle cx={look - 22} cy={-24} r={12} fill="#FFFFFF" opacity={0.9} />
        </g>
        <g transform={`translate(${long ? W - 560 : 60},${long ? 80 : 950})`}>
          <text x={0} y={0} fill="#fff" fontSize={28} fontFamily={FONT} fontWeight={700}>MEMBACA KALIMAT INI SAJA:</text>
          <text x={0} y={44} fill="#BAE6FD" fontSize={26} fontFamily={FONT} fontWeight={700}>matamu melompat</text>
          <text x={0} y={88} fill="#BAE6FD" fontSize={26} fontFamily={FONT} fontWeight={700}>kata demi kata — tanpa sadar</text>
        </g>
      </svg>
      <Cap text="✦ otot sekecil ujung jari, tersibuk seharian" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 21: diafragma kubah mengembang-mengempis (ide Gemini).
export const DiaphragmScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.42 : W / 2, cy = long ? H * 0.5 : H * 0.38;
  const breath = Math.sin(frame * 0.09);
  const domeY = cy + 40 - breath * 26;
  const lungK = 1 + breath * 0.06;
  const inhale = breath > 0;
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* paru-paru */}
        <g transform={`translate(${cx},${cy - 90}) scale(${lungK})`}>
          <ellipse cx={-90} cy={0} rx={70} ry={110} fill="#F472B6" stroke="#BE185D" strokeWidth={4} />
          <ellipse cx={90} cy={0} rx={70} ry={110} fill="#F472B6" stroke="#BE185D" strokeWidth={4} />
          <line x1={0} y1={-120} x2={0} y2={-20} stroke="#FBCFE8" strokeWidth={12} strokeLinecap="round" />
        </g>
        {/* diafragma kubah */}
        <path d={`M${cx - 260} ${domeY + 90} Q${cx} ${domeY - 130} ${cx + 260} ${domeY + 90} Q${cx} ${domeY + 40} ${cx - 260} ${domeY + 90} Z`} fill="#FB7185" stroke="#9F1239" strokeWidth={4} />
        <g transform={`translate(${long ? W - 520 : 60},${long ? 100 : 950})`}>
          <text x={0} y={0} fill="#fff" fontSize={28} fontFamily={FONT} fontWeight={700}>{inhale ? "TARIK NAPAS ↑" : "HEMBUSKAN ↓"}</text>
          <text x={0} y={44} fill="#FECDD3" fontSize={24} fontFamily={FONT} fontWeight={700}>{inhale ? "kubah mendatar" : "kubah melengkung"}</text>
        </g>
        {/* panah udara */}
        <g opacity={0.8}>
          <line x1={cx} y1={cy - 260} x2={cx} y2={cy - 190} stroke="#BAE6FD" strokeWidth={7} strokeLinecap="round" strokeDasharray="10 10" />
        </g>
      </svg>
      <Cap text="✦ napas tenangmu = kerja otot kubah yang setia" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 22: betis kram + petir + 3 pemicu (ide Gemini).
export const CrampScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.42 : W / 2, cy = long ? H * 0.5 : H * 0.38;
  const knot = 0.8 + 0.2 * Math.abs(Math.sin(frame * 0.2));
  const bolts = [0, 1, 2].map((i) => ({ x: cx - 200 + i * 200, y: cy - 180 + (i % 2) * 60, o: Math.abs(Math.sin(frame * 0.2 + i)) }));
  const causes = ["LELAH", "DEHIDRASI", "ELEKTROLIT TAK SEIMBANG"];
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* betis mengerut */}
        <g transform={`translate(${cx},${cy}) scale(${knot})`}>
          <path d="M-70 -140 Q-110 0 -70 140 Q0 180 70 140 Q110 0 70 -140 Q0 -170 -70 -140 Z" fill="#F97316" stroke="#7C2D12" strokeWidth={5} />
          <path d="M-40 -80 Q0 -40 40 -80 M-40 0 Q0 40 40 0 M-40 80 Q0 120 40 80" fill="none" stroke="#7C2D12" strokeWidth={5} strokeLinecap="round" />
          <text x={0} y={10} textAnchor="middle" fill="#fff" fontSize={30} fontFamily={FONT} fontWeight={700}>KRAM!</text>
        </g>
        {bolts.map((b, i) => (
          <g key={i} opacity={b.o}>
            <path d={`M${b.x} ${b.y} L${b.x - 14} ${b.y + 44} L${b.x + 4} ${b.y + 44} L${b.x - 10} ${b.y + 88} L${b.x + 22} ${b.y + 30} L${b.x + 2} ${b.y + 30} L${b.x + 18} ${b.y} Z`} fill="#FDE047" stroke="#B45309" strokeWidth={2} />
          </g>
        ))}
        <g transform={`translate(${long ? W - 480 : 60},${long ? 80 : 950})`}>
          {causes.map((c, i) => (
            <g key={i}>
              <rect x={0} y={i * 64} width={long ? 400 : W - 120} height={48} rx={12} fill="rgba(10,16,48,.85)" stroke="#FBBF24" strokeWidth={3} />
              <text x={20} y={i * 64 + 32} fill="#FDE68A" fontSize={24} fontFamily={FONT} fontWeight={700}>⚠ {c}</text>
            </g>
          ))}
        </g>
      </svg>
      <Cap text="✦ kram = sinyal darurat tubuhmu" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 23: serat cepat vs lambat di garis start (footage di latar).
export const FibersScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const dash = Math.sin(frame * 0.1) * 10;
  const trackY = long ? 300 : 800;
  const fastX = 200 + progress * 700;
  const slowX = 200 + progress * 420;
  return (
    <SceneBox layout={layout}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, borderRadius: 24, background: "rgba(10,16,48,.45)", border: "2px solid #ffffff22" }} />
      <svg width={W} height={H}>
        {/* lintasan */}
        <rect x={60} y={trackY - 90} width={W - 120} height={210} rx={20} fill="#7C2D12" stroke="#FDBA74" strokeWidth={4} />
        <line x1={80} y1={trackY + 15} x2={W - 80} y2={trackY + 15} stroke="#fff" strokeWidth={4} strokeDasharray="30 20" />
        <line x1={200} y1={trackY - 90} x2={200} y2={trackY + 120} stroke="#fff" strokeWidth={6} />
        <text x={200} y={trackY - 110} textAnchor="middle" fill="#fff" fontSize={26} fontFamily={FONT} fontWeight={700}>START</text>
        {/* serat cepat merah */}
        <g transform={`translate(${fastX},${trackY - 45 + dash})`}>
          <MuscleFiber x={-160} y={0} len={320} color="#EF4444" phase={0} sw={18} />
          <text x={0} y={-40} textAnchor="middle" fill="#FCA5A5" fontSize={24} fontFamily={FONT} fontWeight={700}>SERAT CEPAT — SPRINT ⚡</text>
        </g>
        {/* serat lambat putih */}
        <g transform={`translate(${slowX},${trackY + 50 - dash * 0.5})`}>
          <MuscleFiber x={-160} y={0} len={320} color="#F8FAFC" phase={3} sw={18} />
          <text x={0} y={44} textAnchor="middle" fill="#E2E8F0" fontSize={24} fontFamily={FONT} fontWeight={700}>SERAT LAMBAT — MARATON</text>
        </g>
        <text x={long ? 90 : 60} y={long ? 60 : 120} fill="#fff" fontSize={28} fontFamily={FONT} fontWeight={700}>SEBAGIAN SUDAH DITENTUKAN GENETIK</text>
      </svg>
      <Cap text="✦ sprinter & maratonis dibangun berbeda sejak lahir" long={long} top={long ? 430 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 24: otot menyusut lalu membesar — dumbbell + protein (footage di latar).
export const SarcopeniaScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.42 : W / 2, cy = long ? H * 0.5 : H * 0.38;
  const growK = 0.6 + 0.4 * clamp01((progress - 0.35) / 0.65);
  const armR = 60 * growK + 30;
  const lift = Math.sin(frame * 0.15) * 10;
  return (
    <SceneBox layout={layout}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, borderRadius: 24, background: "rgba(10,16,48,.35)", border: "2px solid #ffffff22" }} />
      <svg width={W} height={H}>
        {/* sosok mengangkat dumbbell, bisep membesar */}
        <g transform={`translate(${cx},${cy})`}>
          <circle cx={0} cy={-130} r={46} fill="#FCD9B8" stroke="#B45309" strokeWidth={3} />
          <line x1={0} y1={-84} x2={0} y2={90} stroke="#FCD9B8" strokeWidth={22} strokeLinecap="round" />
          <circle cx={-72} cy={-34} r={armR} fill="#EF4444" stroke="#7F1D1D" strokeWidth={4} />
          <line x1={0} y1={-60} x2={-80} y2={-10} stroke="#FCD9B8" strokeWidth={24} strokeLinecap="round" />
          <line x1={-80} y1={-10} x2={-80} y2={-90} stroke="#FCD9B8" strokeWidth={22} strokeLinecap="round" />
          <text x={-72} y={60} textAnchor="middle" fill="#fff" fontSize={22} fontFamily={FONT} fontWeight={700}>OTOT</text>
          {/* dumbbell di tangan */}
          <g transform={`translate(-140,${-150 + lift})`}>
            <line x1={-70} y1={0} x2={70} y2={0} stroke="#94A3B8" strokeWidth={8} strokeLinecap="round" />
            <circle cx={-70} cy={0} r={30} fill="#475569" stroke="#94A3B8" strokeWidth={3} />
            <circle cx={70} cy={0} r={30} fill="#475569" stroke="#94A3B8" strokeWidth={3} />
          </g>
        </g>
        {/* botol protein */}
        <g transform={`translate(${long ? W - 420 : 60},${long ? 90 : 950})`}>
          <rect x={0} y={0} width={90} height={150} rx={14} fill="#F8FAFC" stroke="#34D399" strokeWidth={4} />
          <rect x={20} y={-26} width={50} height={30} rx={8} fill="#34D399" />
          <text x={45} y={80} textAnchor="middle" fill="#14532D" fontSize={20} fontFamily={FONT} fontWeight={700}>PROTEIN</text>
          <text x={120} y={70} fill="#fff" fontSize={26} fontFamily={FONT} fontWeight={700}>+ LATIHAN BEBAN</text>
          <text x={120} y={112} fill="#86EFAC" fontSize={24} fontFamily={FONT} fontWeight={700}>= OTOT BERTAHAN</text>
        </g>
      </svg>
      <Cap text="✦ usia bertambah, otot tetap bisa bertahan" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 25: tulang rawan bening tanpa pembuluh + jam lambat (ide Gemini).
export const CartilageScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.42 : W / 2, cy = long ? H * 0.5 : H * 0.38;
  const shine = 0.5 + 0.5 * Math.sin(frame * 0.07);
  const clockHand = progress * 300;
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* bantalan tulang rawan */}
        <g transform={`translate(${cx},${cy})`}>
          <ellipse rx={280} ry={130} fill="#7DD3FC" opacity={0.55 + 0.3 * shine} stroke="#0369A1" strokeWidth={4} />
          <ellipse rx={200} ry={88} fill="#BAE6FD" opacity={0.7} />
          <text x={0} y={10} textAnchor="middle" fill="#0C4A6E" fontSize={30} fontFamily={FONT} fontWeight={700}>TULANG RAWAN</text>
          {/* pembuluh darah dicoret */}
          <g transform={`translate(0,-190)`}>
            <path d="M-60 0 Q0 -30 60 0" fill="none" stroke="#EF4444" strokeWidth={6} />
            <line x1={-80} y1={-30} x2={80} y2={30} stroke="#EF4444" strokeWidth={7} strokeLinecap="round" />
            <text x={0} y={70} textAnchor="middle" fill="#FCA5A5" fontSize={24} fontFamily={FONT} fontWeight={700}>TANPA PEMBULUH DARAH ✗</text>
          </g>
        </g>
        {/* jam penyembuhan lambat */}
        <g transform={`translate(${long ? W - 560 : 60},${long ? 90 : 950})`}>
          <circle cx={70} cy={70} r={64} fill="#0F172A" stroke="#E2E8F0" strokeWidth={4} />
          <line x1={70} y1={70} x2={70 + Math.sin(clockHand * 0.01) * 44} y2={70 - Math.cos(clockHand * 0.01) * 44} stroke="#FDE68A" strokeWidth={5} strokeLinecap="round" />
          <text x={150} y={60} fill="#fff" fontSize={26} fontFamily={FONT} fontWeight={700}>SEMBUH LEBIH LAMBAT</text>
          <text x={150} y={100} fill="#BAE6FD" fontSize={26} fontFamily={FONT} fontWeight={700}>DARI TULANG</text>
        </g>
      </svg>
      <Cap text="✦ itu sebabnya cedera lutut terasa lama pulihnya" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 26: tulang retak → kalus hijau → halus kembali (ide Gemini).
export const CallusScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const cx = long ? W * 0.45 : W / 2, cy = long ? H * 0.55 : H * 0.38;
  const callusK = clamp01((progress - 0.25) / 0.5);
  const smoothK = clamp01((progress - 0.7) / 0.3);
  const crackO = 1 - smoothK;
  const glow = 0.6 + 0.4 * Math.sin(frame * 0.08);
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        <g transform={`translate(${cx},${cy})`}>
          <BoneShape x={0} y={0} w={560} h={110} />
          {/* retakan */}
          <g opacity={crackO}>
            <path d="M-20 -55 L10 0 L-20 55 M30 -55 L0 0 L30 55" fill="none" stroke="#0F172A" strokeWidth={6} />
          </g>
          {/* kalus hijau bercahaya */}
          <g opacity={callusK * (1 - smoothK * 0.7)}>
            <ellipse cx={0} cy={0} rx={110} ry={90} fill="#86EFAC" opacity={0.55 + 0.35 * glow} stroke="#16A34A" strokeWidth={4} />
            <text x={0} y={10} textAnchor="middle" fill="#14532D" fontSize={26} fontFamily={FONT} fontWeight={700}>KALUS</text>
          </g>
          {smoothK > 0.5 && (
            <text x={0} y={-110} textAnchor="middle" fill="#34D399" fontSize={30} fontFamily={FONT} fontWeight={700}>✓ TULANG KUAT LAGI</text>
          )}
        </g>
        {/* tahapan */}
        <g transform={`translate(${long ? 90 : 60},${long ? 150 : 1080})`}>
          <text x={0} y={0} fill="#C7D2FE" fontSize={26} fontFamily={FONT} fontWeight={700}>1 PATAH → 2 KALUS MENUTUP → 3 DIBENTUK ULANG</text>
        </g>
      </svg>
      <Cap text="✦ tubuhmu punya tukang bangunan dari dalam" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

// SEG 27: pekerja kantoran membungkuk (merah) → tegak (hijau) (ide Gemini).
export const PostureScene: React.FC<SceneProps> = ({ cfg, layout, progress }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const W = long ? 1700 : 1200, H = long ? 480 : 1300;
  const fixK = clamp01((progress - 0.4) / 0.5);
  const backColor = fixK > 0.5 ? "#34D399" : "#EF4444";
  const slouch = (1 - fixK) * 46;
  const wx = long ? W * 0.42 : W / 2, wy = long ? 180 : 500;
  return (
    <SceneBox layout={layout}>
      <svg width={W} height={H}>
        {/* meja + laptop */}
        <g transform={`translate(${long ? 120 : 60},${long ? 300 : 1050})`}>
          <rect width={long ? 420 : 500} height={26} rx={8} fill="#78350F" />
          <rect x={long ? 60 : 80} y={-110} width={170} height={110} rx={10} fill="#1E293B" stroke="#64748B" strokeWidth={4} />
          <rect x={long ? 74 : 94} y={-96} width={142} height={82} rx={6} fill="#38BDF8" opacity={0.7} />
        </g>
        {/* pekerja */}
        <g transform={`translate(${wx},${wy})`}>
          <circle cx={0} cy={-90} r={44} fill="#FCD9B8" stroke="#B45309" strokeWidth={3} />
          <path d={`M0 -46 Q${slouch} 20 ${slouch * 0.8} 120 L${slouch * 0.8} 190`} fill="none" stroke={backColor} strokeWidth={26} strokeLinecap="round" />
          <line x1={slouch * 0.8} y1={190} x2={slouch * 0.8 - 30} y2={250} stroke="#1E293B" strokeWidth={14} strokeLinecap="round" />
          <line x1={slouch * 0.8} y1={190} x2={slouch * 0.8 + 30} y2={250} stroke="#1E293B" strokeWidth={14} strokeLinecap="round" />
          <line x1={0} y1={-10} x2={-70} y2={60} stroke="#FCD9B8" strokeWidth={12} strokeLinecap="round" />
          <line x1={0} y1={-10} x2={70} y2={60} stroke="#FCD9B8" strokeWidth={12} strokeLinecap="round" />
        </g>
        {/* panel status */}
        <g transform={`translate(${long ? W - 520 : 60},${long ? 80 : 900})`}>
          <rect width={long ? 460 : W - 120} height={130} rx={16} fill="rgba(10,16,48,.85)" stroke={backColor} strokeWidth={3} />
          <text x={20} y={46} fill="#fff" fontSize={28} fontFamily={FONT} fontWeight={700}>{fixK > 0.5 ? "✓ DUDUK TEGAK" : "⚠ MEMBUNGKUK LAMA"}</text>
          <text x={20} y={90} fill={fixK > 0.5 ? "#86EFAC" : "#FCA5A5"} fontSize={22} fontFamily={FONT} fontWeight={700}>{fixK > 0.5 ? "otot seimbang, punggung lega" : "sebagian tegang, sebagian lemas"}</text>
        </g>
      </svg>
      <Cap text="✦ duduk tegak + regang berkala" long={long} top={long ? 400 : 1160} left={long ? 90 : 60} />
    </SceneBox>
  );
};

export const SceneVisual: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short"; progress: number; phase: number }> = ({ cfg, seg, layout, progress, phase }) => {
  switch (cfg.template) {
    case "femur": return <FemurScene cfg={cfg} layout={layout} progress={progress} />;
    case "steelbone": return <SteelBoneScene cfg={cfg} layout={layout} progress={progress} />;
    case "babybones": return <BabyBonesScene cfg={cfg} layout={layout} progress={progress} />;
    case "stapes": return <StapesScene cfg={cfg} layout={layout} progress={progress} />;
    case "handsfeet": return <HandsFeetScene cfg={cfg} layout={layout} progress={progress} />;
    case "masseter": return <MasseterScene cfg={cfg} layout={layout} progress={progress} />;
    case "gluteus": return <GluteusScene cfg={cfg} layout={layout} progress={progress} />;
    case "heartmuscle": return <HeartMuscleScene cfg={cfg} layout={layout} progress={progress} />;
    case "muscles600": return <Muscles600Scene cfg={cfg} layout={layout} progress={progress} />;
    case "pullonly": return <PullOnlyScene cfg={cfg} layout={layout} progress={progress} />;
    case "morningheight": return <MorningHeightScene cfg={cfg} layout={layout} progress={progress} />;
    case "renewal": return <RenewalScene cfg={cfg} layout={layout} progress={progress} />;
    case "calcium": return <CalciumScene cfg={cfg} layout={layout} progress={progress} />;
    case "vitamind": return <VitaminDScene cfg={cfg} layout={layout} progress={progress} />;
    case "weighttrain": return <WeightTrainScene cfg={cfg} layout={layout} progress={progress} />;
    case "knee": return <KneeScene cfg={cfg} layout={layout} progress={progress} />;
    case "patella": return <PatellaScene cfg={cfg} layout={layout} progress={progress} />;
    case "hyoid": return <HyoidScene cfg={cfg} layout={layout} progress={progress} />;
    case "enamel": return <EnamelScene cfg={cfg} layout={layout} progress={progress} />;
    case "eyemuscle": return <EyeMuscleScene cfg={cfg} layout={layout} progress={progress} />;
    case "diaphragm": return <DiaphragmScene cfg={cfg} layout={layout} progress={progress} />;
    case "cramp": return <CrampScene cfg={cfg} layout={layout} progress={progress} />;
    case "fibers": return <FibersScene cfg={cfg} layout={layout} progress={progress} />;
    case "sarcopenia": return <SarcopeniaScene cfg={cfg} layout={layout} progress={progress} />;
    case "cartilage": return <CartilageScene cfg={cfg} layout={layout} progress={progress} />;
    case "callus": return <CallusScene cfg={cfg} layout={layout} progress={progress} />;
    case "posture": return <PostureScene cfg={cfg} layout={layout} progress={progress} />;
    default: return <FemurScene cfg={cfg} layout={layout} progress={progress} />;
  }
};

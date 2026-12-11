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
// Tekno Masa Depan run3 — KOMBINASI kartun/animasi + footage Mixkit latar (standar user
// 2026-12-08 23:19 WIB + GAYA ZACK 2026-12-07 09:50 WIB + aturan edit 2026-12-07 22:46 WIB).
// Footage Mixkit hanya sebagai LAPISAN LATAR di segmen 16/17/22 (lihat Video.tsx).
// Setiap segmen = adegan animasi SVG
// yang menggambarkan narasinya: satu objek utama, slow zoom/pan,
// close-up + highlight pada objek yang dijelaskan, adegan progresif,
// >=3 lapis gerak. Angka hanya StatChip kecil terintegrasi. Semua
// elemen penting di 78% atas frame (zona subtitle bawah bebas).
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

// ---------- headline (small, neat, top-left) ----------
export const Headline: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short"; total: number }> = ({ cfg, seg, layout, total }) => {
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
      <div style={{ display: "inline-block", background: cfg.accent, color: "#0B1030", fontWeight: 800, fontSize: long ? 19 : 23, padding: "5px 13px", borderRadius: 999, letterSpacing: 2 }}>
        FAKTA {seg} / {total}
      </div>
      <div style={{ marginTop: 11, fontSize: long ? 30 : 37, fontWeight: 800, color: "#fff", lineHeight: 1.15, maxWidth: long ? 1180 : 1240, textShadow: "0 3px 14px rgba(0,0,0,.65)" }}>
        {cfg.headline}
      </div>
    </div>
  );
};

// ---------- integrated stat chip (numbers as small panel) ----------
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
  const main = big.kind === "count" ? `${num}${big.suffix}` : big.text;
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
        background: "rgba(8,14,40,.78)",
        border: `2px solid ${cfg.accent}88`,
        borderLeft: `7px solid ${cfg.accent}`,
        borderRadius: 16,
        padding: long ? "13px 22px 11px" : "16px 26px 13px",
        boxShadow: "0 10px 30px rgba(0,0,0,.45)",
        maxWidth: long ? 560 : 900,
      }}
    >
      <div style={{ fontSize: long ? 40 : 50, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.05, letterSpacing: 0.5 }}>
        {main}
      </div>
      <div style={{ marginTop: 5, fontSize: long ? 17 : 21, fontWeight: 700, color: cfg.accent, letterSpacing: 1.6 }}>
        {big.label}
      </div>
    </div>
  );
};

// ---------- shared bits ----------
const Particles: React.FC<{ seed: number; accent: string; n?: number }> = ({ seed, accent, n = 22 }) => {
  const frame = useCurrentFrame();
  const r = rng(seed);
  const dots = Array.from({ length: n }, () => ({ x: r() * 1200, y: r() * 700, rad: 2 + r() * 3.5, sp: 0.15 + r() * 0.5, ph: r() * TAU }));
  return (
    <g fill={accent}>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={(d.y + frame * d.sp + Math.sin(frame / 40 + d.ph) * 6 + 700) % 700} r={d.rad} opacity={0.14 + 0.12 * Math.sin(frame / 30 + d.ph)} />
      ))}
    </g>
  );
};

const Ring: React.FC<{ x: number; y: number; r: number; accent: string; delay?: number }> = ({ x, y, r, accent, delay = 0 }) => {
  const frame = useCurrentFrame();
  const t = ((frame + delay) % 75) / 75;
  return (
    <g fill="none" stroke={accent}>
      <circle cx={x} cy={y} r={r + t * 26} strokeWidth={3.5} opacity={(1 - t) * 0.85} />
      <circle cx={x} cy={y} r={r} strokeWidth={2.5} opacity={0.9} strokeDasharray="7 9" />
    </g>
  );
};

const Floor: React.FC<{ y?: number; accent: string }> = ({ y = 600, accent }) => (
  <g stroke={accent} opacity={0.5}>
    <line x1={60} y1={y} x2={1140} y2={y} strokeWidth={3} />
    {Array.from({ length: 13 }, (_, i) => (
      <line key={i} x1={110 + i * 82} y1={y} x2={86 + i * 82} y2={y + 34} strokeWidth={2} opacity={0.55} />
    ))}
  </g>
);

// slow zoom/pan wrapper (Gaya Zack): subtle scale + drift over the segment
const ZoomWrap: React.FC<{ progress: number; children: React.ReactNode }> = ({ progress, children }) => {
  const scale = 1 + progress * 0.07;
  const tx = -progress * 22;
  const ty = -progress * 10;
  return <g transform={`translate(${600 + tx} ${350 + ty}) scale(${scale}) translate(-600 -350)`}>{children}</g>;
};

// =====================================================================
// SCENES — one main object each, drawn in a 1200x700 box
// =====================================================================
type SP = { f: number; p: number; a: string };

// =====================================================================
// SCENES run3 — satu objek utama per adegan, digambar dalam kotak 1200x700
// (Gaya Zack: slow zoom/pan, close-up + highlight, adegan progresif,
// >=3 lapis gerak). Visual mengikuti ideasi Gemini 2026-12-10.
// =====================================================================
type SP = { f: number; p: number; a: string };

// 1 — ENIAC: komputer raksasa + timbangan 27 ton
const Eniac: React.FC<SP> = ({ f, p, a }) => {
  const hum = Math.sin(f / 6) * 2;
  const needle = -38 + Math.sin(f / 40) * 4;
  const lamps = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <g>
      <rect x={180} y={120} width={560} height={430} rx={14} fill="#0E1738" stroke={a} strokeWidth={5} />
      {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => (
        <g key={`${r}${c}`}>
          <rect x={210 + c * 180} y={150 + r * 100} width={150} height={76} rx={8} fill="#111C44" stroke="#334155" strokeWidth={2} />
          {lamps.map((i) => (<circle key={i} cx={226 + c * 180 + (i % 4) * 36} cy={168 + r * 100 + Math.floor(i / 4) * 30} r={6} fill={i % 3 === 0 ? a : "#FBBF24"} opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 7 + i + r + c))} />))}
          <path d={`M${222 + c * 180} ${206 + r * 100} h${86 + 30 * Math.sin(f / 9 + r)}`} stroke="#34D399" strokeWidth={3} fill="none" />
        </g>
      )))}
      <g transform={`translate(0 ${hum})`}>
        <rect x={810} y={300} width={260} height={26} rx={10} fill="#475569" />
        <rect x={930} y={326} width={20} height={90} fill="#475569" />
        <circle cx={940} cy={240} r={72} fill="#F8FAFC" stroke="#334155" strokeWidth={6} />
        <line x1={940} y1={240} x2={940 + 52 * Math.cos((needle * Math.PI) / 180)} y2={240 + 52 * Math.sin((needle * Math.PI) / 180)} stroke="#DC2626" strokeWidth={6} strokeLinecap="round" />
        <circle cx={940} cy={240} r={8} fill="#334155" />
        <text x={940} y={452} textAnchor="middle" fontSize={26} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">27 TON</text>
      </g>
      <g stroke={a} strokeWidth={4} opacity={0.7}>
        {[0, 1, 2].map((i) => (<path key={i} d={`M${240 + i * 180} 550 q20 -26 0 -52`} fill="none" opacity={0.4 + 0.3 * Math.sin(f / 10 + i)} />))}
      </g>
      <Ring x={460} y={335} r={240} accent={a} delay={10} />
    </g>
  );
};

// 2 — Hard disk IBM: dua kulkas raksasa + foto kecil 5 MB
const HardDisk: React.FC<SP> = ({ f, p, a }) => {
  const door = clamp01((p - 0.25) * 2.2) * 46;
  const spin = f * 3;
  return (
    <g>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${300 + i * 300} 0)`}>
          <rect x={-120} y={150} width={240} height={420} rx={18} fill="#E2E8F0" stroke="#94A3B8" strokeWidth={5} />
          <line x1={-120} y1={300} x2={120} y2={300} stroke="#94A3B8" strokeWidth={4} />
          <rect x={-96} y={170} width={34} height={110} rx={8} fill="#64748B" transform={`rotate(${i === 0 ? -door : 0} -79 225)`} />
          <rect x={62} y={170} width={34} height={110} rx={8} fill="#64748B" transform={`rotate(${i === 1 ? door : 0} 79 225)`} />
          <circle cx={0} cy={420} r={52} fill="#0E1738" stroke={a} strokeWidth={4} />
          <circle cx={0} cy={420} r={52} fill="none" stroke="#7DD3FC" strokeWidth={3} strokeDasharray="10 8" transform={`rotate(${spin} 0 420)`} />
          <circle cx={0} cy={420} r={10} fill={a} />
        </g>
      ))}
      <g transform={`translate(600 ${300 + Math.sin(f / 20) * 8})`}>
        <rect x={-58} y={-44} width={116} height={88} rx={10} fill="#FBBF24" stroke="#0B1030" strokeWidth={4} />
        <circle cx={-22} cy={-14} r={12} fill="#F59E0B" />
        <path d="M-44 14 L-8 -12 L22 10 L44 -8 L44 44 L-44 44 Z" fill="#34D399" />
        <text x={0} y={72} textAnchor="middle" fontSize={24} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">5 MB</text>
      </g>
      <Ring x={600} y={360} r={300} accent={a} delay={25} />
    </g>
  );
};

// 3 — Apollo vs HP: roket kecil vs ponsel santai
const Apollo: React.FC<SP> = ({ f, p, a }) => {
  const rock = 600 + Math.sin(f / 30) * 8;
  const trail = clamp01(p * 1.4);
  return (
    <g>
      <circle cx={600} cy={330} r={150} fill="#E2E8F0" opacity={0.9} />
      <circle cx={560} cy={290} r={26} fill="#94A3B8" opacity={0.7} /><circle cx={650} cy={380} r={18} fill="#94A3B8" opacity={0.7} /><circle cx={630} cy={260} r={12} fill="#94A3B8" opacity={0.7} />
      <g transform={`translate(${rock - 320} ${300 + Math.sin(f / 18) * 6})`}>
        <rect x={-70} y={-90} width={140} height={180} rx={16} fill="#475569" stroke={a} strokeWidth={4} />
        <rect x={-48} y={-66} width={96} height={60} rx={8} fill="#0EA5E9" />
        <rect x={-48} y={-66} width={96} height={60} rx={8} fill="none" stroke="#0B1030" strokeWidth={2} />
        {[0, 1, 2, 3, 4, 5].map((i) => (<circle key={i} cx={-36 + (i % 3) * 36} cy={22 + Math.floor(i / 3) * 30} r={9} fill={i % 2 ? "#FBBF24" : "#F472B6"} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 8 + i))} />))}
        <rect x={-30} y={110} width={60} height={14} rx={6} fill="#94A3B8" />
        <path d="M-14 124 L0 150 L14 124 Z" fill="#F97316" opacity={0.8 + 0.2 * Math.sin(f / 4)} />
      </g>
      <g transform={`translate(${rock + 260} ${330 + Math.sin(f / 22) * 5})`}>
        <rect x={-62} y={-120} width={124} height={240} rx={24} fill="#0F172A" stroke={a} strokeWidth={5} />
        <rect x={-46} y={-104} width={92} height={170} rx={12} fill="#0EA5E9" />
        <path d="M-30 -70 L-10 -30 L8 -58 L26 -20" stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={0} cy={96} r={12} fill="#334155" stroke="#64748B" strokeWidth={3} />
        <path d="M-24 40 q24 18 48 0" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
      <path d={`M${rock - 250} ${300 + Math.sin(f / 18) * 6} Q${rock} ${180 - trail * 60} ${rock + 198} ${330}`} fill="none" stroke="#FBBF24" strokeWidth={4} strokeDasharray="12 10" opacity={0.6 + 0.4 * trail} />
      <Ring x={rock + 260} y={330} r={150} accent={a} delay={40} />
    </g>
  );
};

// 4 — Ada Lovelace: wanita abad 19 + mesin analitis
const Ada: React.FC<SP> = ({ f, p, a }) => {
  const float = Math.sin(f / 24) * 8;
  const nums = ["0", "1", "1", "0", "1", "0"];
  return (
    <g>
      <g transform={`translate(330 ${360 + float})`}>
        <circle cx={0} cy={-110} r={46} fill="#FCD9B8" />
        <path d="M-46 -118 Q0 -168 46 -118 Q40 -140 0 -140 Q-40 -140 -46 -118Z" fill="#7C3AED" />
        <circle cx={-18} cy={-112} r={5} fill="#0B1030" /><circle cx={18} cy={-112} r={5} fill="#0B1030" />
        <path d="M-12 -92 Q0 -84 12 -92" stroke="#0B1030" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        <path d="M-90 150 L-56 -52 L56 -52 L90 150 Z" fill="#7C3AED" />
        <path d="M-56 -52 L-90 40" stroke="#FCD9B8" strokeWidth={16} strokeLinecap="round" />
        <path d="M56 -52 L92 30" stroke="#FCD9B8" strokeWidth={16} strokeLinecap="round" />
        <g transform="translate(108 6)">
          <path d="M-14 -34 L10 -40 L4 22 L-8 22 Z" fill="#F59E0B" />
          <path d="M10 -40 L34 -46" stroke="#F59E0B" strokeWidth={5} strokeLinecap="round" />
        </g>
      </g>
      <g transform={`translate(820 330)`}>
        <rect x={-190} y={-130} width={380} height={260} rx={16} fill="#78350F" stroke="#F59E0B" strokeWidth={5} />
        {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
          <circle key={`${r}${c}`} cx={-140 + c * 92} cy={-80 + r * 72} r={26} fill="#FBBF24" stroke="#92400E" strokeWidth={3} opacity={0.85} />
        )))}
        <rect x={-190} y={130} width={380} height={20} rx={8} fill="#92400E" />
      </g>
      {nums.map((n, i) => (
        <text key={i} x={560 + i * 46} y={168 + Math.sin(f / 12 + i * 1.4) * 12} fontSize={44} fontWeight={800} fill={a} fontFamily="Poppins, sans-serif" opacity={clamp01(p * 1.6 - i * 0.12)}>{n}</text>
      ))}
      <Ring x={820} y={330} r={210} accent={a} delay={15} />
    </g>
  );
};

// 5 — Bug: ngengat di relay komputer
const Bug: React.FC<SP> = ({ f, p, a }) => {
  const flutter = Math.sin(f / 4) * 10;
  const smoke = (f * 1.2) % 90;
  return (
    <g>
      <rect x={200} y={160} width={440} height={360} rx={16} fill="#0E1738" stroke={a} strokeWidth={5} />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x={240} y={200 + r * 110} width={360} height={70} rx={10} fill="#111C44" stroke="#334155" strokeWidth={2} />
          {[0, 1, 2, 3].map((i) => (<circle key={i} cx={270 + i * 84} cy={235 + r * 110} r={11} fill={i % 2 ? a : "#FBBF24"} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 6 + i + r * 3))} />))}
        </g>
      ))}
      <g transform={`translate(${470 + Math.sin(f / 9) * 6} ${330 + flutter})`}>
        <ellipse cx={-26} cy={-8} rx={30} ry={16} fill="#FDE68A" transform="rotate(-28 -26 -8)" />
        <ellipse cx={26} cy={-8} rx={30} ry={16} fill="#FDE68A" transform="rotate(28 26 -8)" />
        <ellipse cx={0} cy={6} rx={12} ry={26} fill="#92400E" />
        <circle cx={-6} cy={-16} r={4} fill="#0B1030" /><circle cx={6} cy={-16} r={4} fill="#0B1030" />
        <path d="M-8 -24 q-10 -12 -18 -10 M8 -24 q10 -12 18 -10" stroke="#92400E" strokeWidth={3} fill="none" />
      </g>
      <circle cx={760} cy={240 - smoke * 0.4} r={10 + smoke * 0.14} fill="#94A3B8" opacity={Math.max(0, 0.5 - smoke / 160)} />
      <g transform="translate(880 330)">
        <rect x={-110} y={-140} width={220} height={280} rx={10} fill="#F1F5F9" stroke="#94A3B8" strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => (<rect key={i} x={-82} y={-104 + i * 46} width={164 - (i % 2) * 40} height={14} rx={7} fill="#94A3B8" />))}
        <g transform={`translate(0 96) scale(${clamp01((p - 0.5) * 3)})`}>
          <ellipse cx={-18} cy={-4} rx={18} ry={10} fill="#FDE68A" transform="rotate(-24 -18 -4)" />
          <ellipse cx={18} cy={-4} rx={18} ry={10} fill="#FDE68A" transform="rotate(24 18 -4)" />
          <ellipse cx={0} cy={4} rx={8} ry={16} fill="#92400E" />
        </g>
      </g>
      <Ring x={470} y={330} r={150} accent={a} delay={30} />
    </g>
  );
};

// 6 — Mouse kayu Engelbart
const Mouse: React.FC<SP> = ({ f, p, a }) => {
  const carve = clamp01(p * 1.3);
  const px = 600 + Math.sin(f / 26) * 90;
  return (
    <g>
      <Floor accent={a} y={560} />
      <g transform={`translate(330 380)`}>
        <rect x={-130} y={-90} width={260} height={180} rx={12} fill="#B45309" stroke="#78350F" strokeWidth={5} />
        <path d="M-130 -90 L-60 -150 L200 -150 L130 -90 Z" fill="#D97706" opacity={0.85} />
        <circle cx={-60} cy={-30} r={16} fill="#FDE68A" opacity={0.9} />
        <path d="M-20 -60 L60 -20 L20 30 L-40 0 Z" fill="#FDE68A" opacity={0.7} />
        <g transform={`translate(${120 + Math.sin(f / 14) * 14} -60) rotate(${Math.sin(f / 14) * 8})`}>
          <rect x={-16} y={-44} width={32} height={88} rx={10} fill="#94A3B8" />
          <path d="M-16 44 L0 66 L16 44 Z" fill="#CBD5E1" />
        </g>
        {Array.from({ length: 6 }, (_, i) => {
          const r = rng(600 + i + Math.floor(f / 4));
          return <circle key={i} cx={-110 + r() * 220} cy={-80 + r() * 60} r={2.5 + r() * 2.5} fill="#FDE68A" opacity={0.9} />;
        })}
      </g>
      <g transform={`translate(${px} 420)`}>
        <rect x={-110} y={-70} width={220} height={130} rx={26} fill="#B45309" stroke="#78350F" strokeWidth={5} opacity={carve} />
        <path d={`M110 10 q${70 + 30 * Math.sin(f / 10)} 40 ${40 + 20 * Math.sin(f / 12)} 90`} stroke="#92400E" strokeWidth={7} fill="none" />
        <circle cx={0} cy={-84} r={10} fill="#DC2626" opacity={0.9} />
        <rect x={-84} y={-56} width={168} height={10} rx={5} fill="#78350F" opacity={0.7} />
        <circle cx={-50} cy={-10} r={14} fill="#FDE68A" opacity={0.85 + 0.15 * Math.sin(f / 5)} />
      </g>
      <g transform="translate(950 300)">
        <rect x={-80} y={-60} width={160} height={120} rx={14} fill="#0E1738" stroke={a} strokeWidth={4} />
        <path d="M-56 20 L-20 -28 L16 4 L56 -36" stroke="#34D399" strokeWidth={6} fill="none" strokeLinecap="round" />
        <circle cx={56} cy={-36} r={9} fill="#34D399" />
      </g>
      <Ring x={px} y={420} r={160} accent={a} delay={8} />
    </g>
  );
};

// 7 — Layar teks hijau/oranye
const Terminal: React.FC<SP> = ({ f, p, a }) => {
  const lines = [0, 1, 2, 3, 4, 5, 6];
  return (
    <g>
      <rect x={260} y={110} width={680} height={460} rx={22} fill="#050A1E" stroke={a} strokeWidth={5} />
      <rect x={260} y={110} width={680} height={46} rx={22} fill="#111C44" />
      <circle cx={296} cy={133} r={9} fill="#F87171" /><circle cx={326} cy={133} r={9} fill="#FBBF24" /><circle cx={356} cy={133} r={9} fill="#34D399" />
      {lines.map((i) => {
        const on = p > 0.06 + i * 0.11;
        const w = [420, 300, 520, 240, 460, 340, 180][i];
        return (
          <g key={i} opacity={on ? 1 : 0.12}>
            <text x={300} y={212 + i * 52} fontSize={30} fontWeight={700} fill={i % 2 ? "#FB923C" : "#4ADE80"} fontFamily="monospace">{"> "}</text>
            <rect x={340} y={188 + i * 52} width={w} height={22} rx={8} fill={i % 2 ? "#FB923C" : "#4ADE80"} opacity={0.85} />
          </g>
        );
      })}
      <rect x={300} y={212 + 6 * 52} width={26} height={34} fill="#4ADE80" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 5))} />
      <g transform="translate(1020 420)">
        <circle cx={0} cy={0} r={52} fill="#FCD9B8" />
        <circle cx={-18} cy={-6} r={6} fill="#0B1030" /><circle cx={18} cy={-6} r={6} fill="#0B1030" />
        <path d="M-16 14 Q0 26 16 14" stroke="#0B1030" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M-52 60 Q0 20 52 60 L52 110 L-52 110 Z" fill="#2563EB" />
      </g>
      <Ring x={600} y={340} r={260} accent={a} delay={45} />
    </g>
  );
};

// 8 — Floppy menyusut 8 inci -> 3,5 inci
const Floppy: React.FC<SP> = ({ f, p, a }) => {
  const shrink = clamp01((p - 0.15) * 1.5);
  const big = 1 - shrink * 0.62;
  const spin = f * 1.5;
  return (
    <g>
      <g transform={`translate(400 330) scale(${big}) rotate(${spin * 0.12})`}>
        <rect x={-190} y={-190} width={380} height={380} rx={18} fill="#1F2937" stroke="#64748B" strokeWidth={6} />
        <rect x={-70} y={-190} width={140} height={150} rx={10} fill="#E2E8F0" />
        <rect x={-40} y={-190} width={80} height={150} fill="#94A3B8" />
        <rect x={-120} y={40} width={240} height={110} rx={10} fill="#F8FAFC" />
        <rect x={-96} y={66} width={192} height={14} rx={7} fill="#94A3B8" />
        <rect x={-96} y={96} width={140} height={14} rx={7} fill="#94A3B8" />
        <text x={0} y={-220} textAnchor="middle" fontSize={30} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">8 INCI</text>
      </g>
      <path d="M600 330 L760 330" stroke={a} strokeWidth={6} strokeDasharray="14 12" strokeDashoffset={-f * 3} />
      <path d="M760 330 L740 312 M760 330 L740 348" stroke={a} strokeWidth={6} fill="none" strokeLinecap="round" />
      <g transform={`translate(940 330) scale(${0.45 + shrink * 0.55})`}>
        <rect x={-130} y={-130} width={260} height={260} rx={16} fill="#2563EB" stroke="#93C5FD" strokeWidth={5} />
        <rect x={-50} y={-130} width={100} height={104} rx={8} fill="#E2E8F0" />
        <rect x={-26} y={-130} width={52} height={104} fill="#94A3B8" />
        <rect x={-84} y={28} width={168} height={76} rx={8} fill="#F8FAFC" />
        <rect x={-64} y={50} width={128} height={12} rx={6} fill="#94A3B8" />
        <text x={0} y={-156} textAnchor="middle" fontSize={28} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">3,5 INCI</text>
      </g>
      <Ring x={400} y={330} r={220} accent={a} delay={20} />
    </g>
  );
};

// 9 — CD 700 MB vs floppy 1,44 MB
const CdVsFloppy: React.FC<SP> = ({ f, p, a }) => {
  const lift = 30 + Math.sin(f / 12) * 6;
  const wobble = Math.sin(f / 6) * 4;
  return (
    <g>
      <g transform={`translate(400 ${360 - lift})`}>
        <circle r={150} fill="#E2E8F0" stroke="#94A3B8" strokeWidth={6} />
        <circle r={118} fill="none" stroke="#7DD3FC" strokeWidth={3} opacity={0.8} />
        <circle r={86} fill="none" stroke="#F472B6" strokeWidth={3} opacity={0.8} />
        <circle r={52} fill="none" stroke="#34D399" strokeWidth={3} opacity={0.8} />
        <circle r={30} fill="#0E1738" stroke="#E2E8F0" strokeWidth={4} />
        <path d="M-150 -40 Q-110 -120 -40 -130" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
        <rect x={-46} y={150} width={92} height={20} rx={8} fill="#475569" />
        <rect x={-70} y={170} width={140} height={20} rx={8} fill="#475569" />
        <rect x={-96} y={190} width={192} height={20} rx={8} fill="#475569" />
      </g>
      <g transform={`translate(880 ${400 + wobble}) rotate(${wobble * 0.6})`}>
        <rect x={-80} y={-80} width={160} height={160} rx={12} fill="#1F2937" stroke="#64748B" strokeWidth={5} />
        <rect x={-30} y={-80} width={60} height={64} rx={6} fill="#E2E8F0" />
        <rect x={-56} y={24} width={112} height={42} rx={6} fill="#F8FAFC" />
        <text x={0} y={118} textAnchor="middle" fontSize={26} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">1,44 MB</text>
        <path d="M-52 -92 q-14 -18 -30 -8 M52 -92 q14 -18 30 -8" stroke="#FBBF24" strokeWidth={4} fill="none" strokeLinecap="round" />
        <circle cx={-52} cy={-104} r={5} fill="#FBBF24" /><circle cx={52} cy={-104} r={5} fill="#FBBF24" />
      </g>
      <g transform="translate(640 180)">
        <text x={0} y={0} textAnchor="middle" fontSize={44} fontWeight={800} fill={a} fontFamily="Poppins, sans-serif">1 CD = RATUSAN DISKET</text>
      </g>
      <Ring x={400} y={330} r={185} accent={a} delay={12} />
    </g>
  );
};

// 10 — Modem dial-up: gagang telepon monster berteriak
const DialUp: React.FC<SP> = ({ f, p, a }) => {
  const scream = 0.6 + 0.4 * Math.abs(Math.sin(f / 5));
  const waveR = ((f * 2.4) % 90) + 30;
  return (
    <g>
      <rect x={280} y={180} width={360} height={300} rx={22} fill="#0E1738" stroke={a} strokeWidth={5} />
      <rect x={320} y={220} width={280} height={150} rx={12} fill="#050A1E" />
      {[0, 1, 2].map((i) => (<rect key={i} x={344} y={244 + i * 40} width={200 - i * 40} height={18} rx={8} fill={i % 2 ? "#F472B6" : "#7DD3FC"} opacity={0.9} />))}
      {[0, 1].map((i) => (<circle key={i} cx={352 + i * 40} cy={400} r={13} fill={i ? "#34D399" : "#FBBF24"} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 6 + i * 2))} />))}
      <g transform={`translate(860 330) scale(${1 + 0.06 * Math.sin(f / 5)})`}>
        <path d="M-78 -92 Q0 -150 78 -92" fill="none" stroke="#F1F5F9" strokeWidth={30} strokeLinecap="round" />
        <circle cx={-82} cy={-86} r={34} fill="#F1F5F9" stroke="#94A3B8" strokeWidth={5} />
        <circle cx={82} cy={-86} r={34} fill="#F1F5F9" stroke="#94A3B8" strokeWidth={5} />
        <circle cx={-82} cy={-86} r={16} fill="#CBD5E1" /><circle cx={82} cy={-86} r={16} fill="#CBD5E1" />
        <circle cx={0} cy={-118} r={16} fill="#F472B6" opacity={scream} />
      </g>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={860} cy={330} r={waveR + i * 46} fill="none" stroke={a} strokeWidth={5} opacity={Math.max(0, 0.85 - ((waveR + i * 46 - 30) / 130))} />
      ))}
      <g transform="translate(600 580)">
        <text x={0} y={0} textAnchor="middle" fontSize={34} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">KRIIIK… NGIIING… KRESSSH!</text>
      </g>
      <Ring x={860} y={330} r={130} accent={a} delay={35} />
    </g>
  );
};

// 11 — Mesin pencari pra-Google: Lycos, AltaVista, Yahoo
const SearchOld: React.FC<SP> = ({ f, p, a }) => {
  const run = Math.sin(f / 8) * 14;
  return (
    <g>
      <g transform={`translate(${300 + run} 380)`}>
        <ellipse cx={0} cy={110} rx={70} ry={20} fill="#B45309" />
        <path d="M62 -20 q34 -26 20 -58" fill="none" stroke="#D97706" strokeWidth={12} strokeLinecap="round" />
        <rect x={-70} y={-40} width={140} height={110} rx={30} fill="#D97706" />
        <circle cx={-58} cy={-58} r={34} fill="#F59E0B" />
        <path d="M-84 -80 L-70 -116 L-48 -86 Z" fill="#F59E0B" />
        <path d="M-52 -84 L-38 -112 L-28 -84 Z" fill="#F59E0B" opacity={0.7} />
        <rect x={-92} y={-66} width={30} height={18} rx={8} fill="#F59E0B" />
        <circle cx={-70} cy={-62} r={5} fill="#0B1030" />
        <circle cx={-88} cy={-58} r={6} fill="#0B1030" />
        <rect x={-58} y={66} width={18} height={46} fill="#92400E" /><rect x={40} y={66} width={18} height={46} fill="#92400E" />
        <rect x={-40} y={-24} width={80} height={16} rx={8} fill="#FDE68A" />
      </g>
      <g transform={`translate(600 300)`}>
        <rect x={-130} y={-100} width={260} height={200} rx={16} fill="#0E1738" stroke={a} strokeWidth={5} />
        <circle cx={-60} cy={-40} r={16} fill={a} opacity={0.9} />
        <circle cx={60} cy={-40} r={16} fill="#FBBF24" opacity={0.9} />
        {[0, 1, 2].map((i) => (<rect key={i} x={-96} y={10 + i * 28} width={192 - i * 30} height={14} rx={7} fill="#E2E8F0" opacity={0.85} />))}
        <text x={0} y={-124} textAnchor="middle" fontSize={26} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">ALTAVISTA</text>
      </g>
      <g transform={`translate(950 380)`}>
        <rect x={-110} y={-140} width={220} height={280} rx={10} fill="#78350F" stroke="#F59E0B" strokeWidth={5} />
        {[0, 1, 2].map((i) => (<rect key={i} x={-88} y={-116 + i * 60} width={176} height={40} rx={8} fill="#FDE68A" opacity={0.9 - i * 0.2} />))}
        <path d="M-46 -140 L-34 -176 L34 -176 L46 -140 Z" fill="#2563EB" />
        <circle cx={0} cy={-186} r={30} fill="#FCD9B8" />
        <path d="M-30 -186 Q0 -216 30 -186" stroke="#92400E" strokeWidth={8} fill="none" />
        <text x={0} y={176} textAnchor="middle" fontSize={26} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">YAHOO</text>
      </g>
      <Ring x={600} y={300} r={170} accent={a} delay={18} />
    </g>
  );
};

// 12 — Mosaic 1993: gerbang mosaik terbuka
const Mosaic: React.FC<SP> = ({ f, p, a }) => {
  const open = clamp01((p - 0.1) * 1.6);
  const crowd = Math.sin(f / 10) * 10;
  const tiles = ["#F472B6", "#38BDF8", "#FBBF24", "#34D399", "#A78BFA", "#F97316"];
  return (
    <g>
      <rect x={330} y={90} width={540} height={480} rx={30} fill="#0E1738" stroke={a} strokeWidth={6} />
      {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5].map((c) => (
        <rect key={`${r}${c}`} x={360 + c * 80} y={120 + r * 62} width={66} height={48} rx={8} fill={tiles[(r + c) % 6]} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 14 + r + c))} />
      )))}
      <g transform={`translate(600 380)`}>
        <rect x={-150} y={-160} width={300} height={330} rx={20} fill="#050A1E" stroke="#F8FAFC" strokeWidth={4} />
        <g transform={`translate(${-150 * open} 0)`}>
          <rect x={-150} y={-160} width={150} height={330} fill="#1E293B" stroke={a} strokeWidth={3} />
          {[0, 1, 2].map((i) => (<rect key={i} x={-120} y={-110 + i * 100} width={90} height={60} rx={8} fill={tiles[i]} opacity={0.85} />))}
        </g>
        <g transform={`translate(${150 * open} 0)`}>
          <rect x={0} y={-160} width={150} height={330} fill="#1E293B" stroke={a} strokeWidth={3} />
          {[0, 1, 2].map((i) => (<rect key={i} x={30} y={-110 + i * 100} width={90} height={60} rx={8} fill={tiles[i + 3]} opacity={0.85} />))}
        </g>
        <g opacity={open}>
          <circle cx={-60} cy={60} r={80} fill="#FDE68A" opacity={0.35} />
          <circle cx={60} cy={-40} r={50} fill="#7DD3FC" opacity={0.4} />
          <path d="M-90 120 L-40 20 L10 80 L60 -20 L90 60" stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${220 + i * 380} ${600 + crowd * (i % 2 ? 1 : -1)})`}>
          <circle cx={0} cy={-30} r={22} fill="#FCD9B8" />
          <path d="M-30 34 L-20 -14 L20 -14 L30 34 Z" fill={tiles[i * 2]} />
        </g>
      ))}
      <Ring x={600} y={380} r={270} accent={a} delay={48} />
    </g>
  );
};

// 13 — Wi-Fi siput lambat + karakter tertidur
const Wifi: React.FC<SP> = ({ f, p, a }) => {
  const load = clamp01(p * 1.2);
  const zzz = Math.sin(f / 16) * 6;
  return (
    <g>
      <g transform="translate(600 240)">
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${-90 - i * 46} ${30 + i * 8} A${130 + i * 46} ${130 + i * 46} 0 0 1 ${90 + i * 46} ${30 + i * 8}`} fill="none" stroke={a} strokeWidth={10} strokeLinecap="round" opacity={load > i * 0.3 ? 0.95 : 0.2} />
        ))}
        <circle cx={0} cy={46} r={16} fill={a} />
      </g>
      <g transform={`translate(330 ${380 + Math.sin(f / 30) * 4})`}>
        <rect x={-150} y={-110} width={300} height={220} rx={16} fill="#0E1738" stroke={a} strokeWidth={5} />
        <rect x={-120} y={-80} width={240} height={110 * load} rx={10} fill="#7DD3FC" opacity={0.9} />
        <rect x={-120} y={60} width={240} height={18} rx={9} fill="#334155" />
        <rect x={-120} y={60} width={240 * load} height={18} rx={9} fill={a} />
        <text x={0} y={150} textAnchor="middle" fontSize={24} fontWeight={700} fill="#FFFFFF" fontFamily="Poppins, sans-serif">MEMUAT… {Math.round(load * 100)}%</text>
      </g>
      <g transform={`translate(900 ${400 + zzz})`}>
        <circle cx={0} cy={-70} r={44} fill="#FCD9B8" />
        <path d="M-44 -78 Q0 -118 44 -78" stroke="#64748B" strokeWidth={6} fill="none" />
        <path d="M-18 -72 Q0 -64 18 -72" stroke="#0B1030" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M-70 130 L-44 -34 L44 -34 L70 130 Z" fill="#2563EB" />
        <text x={70} y={-120} fontSize={36} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">Z z z</text>
      </g>
      <g transform="translate(760 180)">
        <ellipse cx={0} cy={40} rx={46} ry={30} fill="#A78BFA" />
        <circle cx={-34} cy={6} r={20} fill="#A78BFA" />
        <circle cx={26} cy={-8} r={10} fill="#F8FAFC" />
        <path d="M-46 40 q-16 18 6 22" stroke="#7C3AED" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      <Ring x={600} y={330} r={280} accent={a} delay={22} />
    </g>
  );
};

// 14 — Bluetooth: Raja Harald menyatukan gadget
const BluetoothKing: React.FC<SP> = ({ f, p, a }) => {
  const bob = Math.sin(f / 20) * 5;
  const link = clamp01((p - 0.2) * 1.8);
  return (
    <g>
      <g transform={`translate(600 ${330 + bob})`}>
        <path d="M-120 170 L-80 -40 L80 -40 L120 170 Z" fill="#1E3A8A" stroke="#FBBF24" strokeWidth={4} />
        <circle cx={0} cy={-96} r={52} fill="#FCD9B8" />
        <path d="M-52 -120 Q0 -176 52 -120 L40 -138 L20 -128 L0 -150 L-20 -128 L-40 -138 Z" fill="#FBBF24" stroke="#B45309" strokeWidth={3} />
        <circle cx={-20} cy={-100} r={5} fill="#0B1030" /><circle cx={20} cy={-100} r={5} fill="#0B1030" />
        <path d="M-16 -76 Q0 -66 16 -76" stroke="#0B1030" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M-52 -60 Q-30 -40 0 -44 Q30 -40 52 -60 L52 -30 Q0 -16 -52 -30 Z" fill="#FFFFFF" opacity={0.85} />
        <path d="M-80 -40 L-130 40" stroke="#FCD9B8" strokeWidth={18} strokeLinecap="round" />
        <path d="M80 -40 L130 40" stroke="#FCD9B8" strokeWidth={18} strokeLinecap="round" />
      </g>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${i ? 1020 : 180} 330)`}>
          <rect x={-70} y={-110} width={140} height={220} rx={22} fill="#0E1738" stroke={a} strokeWidth={4} />
          <rect x={-50} y={-88} width={100} height={140} rx={10} fill={i ? "#F472B6" : "#38BDF8"} opacity={0.85} />
          <circle cx={0} cy={76} r={12} fill="#334155" stroke="#64748B" strokeWidth={3} />
        </g>
      ))}
      <path d={`M${330} 330 L${600 - 110} 330`} stroke={a} strokeWidth={5} strokeDasharray="12 10" opacity={link} />
      <path d={`M${870} 330 L${870 + 0} 330`} stroke={a} strokeWidth={5} strokeDasharray="12 10" opacity={0} />
      <path d={`M${710} 330 L${870} 330`} stroke={a} strokeWidth={5} strokeDasharray="12 10" opacity={link} />
      <g transform="translate(600 120)">
        <path d="M-30 -40 L30 10 L-6 10 L26 50 L-30 0 L6 0 Z" fill="#3B82F6" stroke="#FFFFFF" strokeWidth={3} strokeLinejoin="round" transform={`scale(${1 + 0.08 * Math.sin(f / 8)})`} />
      </g>
      <Ring x={600} y={330} r={210} accent={a} delay={33} />
    </g>
  );
};

// 15 — USB: kabel kusut jadi satu colokan
const Usb: React.FC<SP> = ({ f, p, a }) => {
  const clean = clamp01((p - 0.25) * 1.6);
  const cables = ["#F472B6", "#38BDF8", "#FBBF24", "#34D399", "#A78BFA"];
  return (
    <g>
      {cables.map((c, i) => (
        <path key={i} d={`M${140 + i * 40} 150 C${300 + i * 60} ${300 + Math.sin(f / 12 + i) * 24 * (1 - clean)}, ${500 - i * 40} ${420 - Math.sin(f / 14 + i) * 20 * (1 - clean)}, ${760 + i * 20} ${330 + (i - 2) * 36}`} fill="none" stroke={c} strokeWidth={10 - clean * 6} opacity={1 - clean * 0.75} strokeLinecap="round" />
      ))}
      <g transform={`translate(${860 + clean * 60} 330) scale(${0.7 + clean * 0.5})`}>
        <rect x={-90} y={-46} width={130} height={92} rx={16} fill="#E2E8F0" stroke="#64748B" strokeWidth={5} />
        <rect x={40} y={-30} width={70} height={60} rx={8} fill="#3B82F6" />
        <rect x={58} y={-16} width={34} height={14} rx={4} fill="#0B1030" />
        <rect x={58} y={8} width={34} height={14} rx={4} fill="#0B1030" />
        <path d={`M-90 0 L${-150 - clean * 60} 0`} stroke="#E2E8F0" strokeWidth={16} strokeLinecap="round" opacity={clean} />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3 Z" transform={`translate(${-40 + i * 130} ${-90 + (i % 2) * 180})`} fill="#FDE68A" opacity={clean * (0.4 + 0.6 * Math.abs(Math.sin(f / 10 + i)))} />
        ))}
      </g>
      <Ring x={900} y={330} r={150} accent={a} delay={44} />
    </g>
  );
};

// 16 — Apple II & IBM PC bermahkota
const AppleIbm: React.FC<SP> = ({ f, p, a }) => {
  const cheer = Math.sin(f / 12) * 6;
  return (
    <g>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${380 + i * 440} ${360 + (i ? cheer : -cheer)})`}>
          <rect x={-150} y={-120} width={300} height={220} rx={18} fill={i ? "#1F2937" : "#F8FAFC"} stroke={a} strokeWidth={5} />
          <rect x={-120} y={-92} width={240} height={130} rx={10} fill={i ? "#0EA5E9" : "#34D399"} />
          <path d="M-100 -20 L-60 -60 L-20 -30 L20 -70 L60 -40 L100 -60" stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
          <rect x={-120} y={70} width={240} height={14} rx={7} fill="#94A3B8" />
          <rect x={-60} y={100} width={120} height={16} rx={8} fill="#475569" />
          <path d="M-60 -148 L-40 -176 L-20 -152 L0 -180 L20 -152 L40 -176 L60 -148 L40 -136 L-40 -136 Z" fill="#FBBF24" stroke="#B45309" strokeWidth={3} />
          <text x={0} y={-196} textAnchor="middle" fontSize={26} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">{i ? "IBM PC" : "APPLE II"}</text>
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${180 + i * 210} ${470 + Math.sin(f / 10 + i * 2) * 6})`}>
          <circle cx={0} cy={-26} r={20} fill="#FCD9B8" />
          <path d="M-26 30 L-18 -12 L18 -12 L26 30 Z" fill={["#2563EB", "#DC2626", "#059669", "#D97706", "#7C3AED"][i]} />
        </g>
      ))}
      <Ring x={600} y={360} r={300} accent={a} delay={6} />
    </g>
  );
};

// 17 — Fortran: kartu berlubang menyatu jadi perintah
const Fortran: React.FC<SP> = ({ f, p, a }) => {
  const cards = [0, 1, 2, 3, 4];
  return (
    <g>
      {cards.map((i) => {
        const on = clamp01(p * 1.4 - i * 0.14);
        return (
          <g key={i} transform={`translate(${220 + i * 110} ${300 + Math.sin(f / 16 + i) * 6}) rotate(${(i - 2) * 4})`} opacity={on}>
            <rect x={-52} y={-150} width={104} height={300} rx={8} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={3} />
            {[0, 1, 2, 3, 4, 5].map((r) => (<circle key={r} cx={-26 + (r % 2) * 52} cy={-120 + r * 26} r={9} fill={r % 2 ? "#0B1030" : "#CBD5E1"} />))}
            <rect x={-34} y={60} width={68} height={16} rx={6} fill={a} />
            <rect x={-34} y={88} width={44} height={16} rx={6} fill="#94A3B8" />
          </g>
        );
      })}
      <g transform={`translate(880 330)`}>
        <rect x={-120} y={-80} width={240} height={160} rx={16} fill="#0E1738" stroke={a} strokeWidth={5} />
        <text x={0} y={-12} textAnchor="middle" fontSize={44} fontWeight={800} fill="#4ADE80" fontFamily="monospace">FORTRAN</text>
        <rect x={-90} y={24} width={180 * clamp01(p * 1.5)} height={18} rx={9} fill="#4ADE80" />
        <text x={0} y={80} textAnchor="middle" fontSize={22} fontWeight={700} fill="#FFFFFF" fontFamily="Poppins, sans-serif">1950-AN</text>
      </g>
      <g transform="translate(220 560)">
        <path d="M0 -40 L14 -8 L48 -8 L22 12 L30 44 L0 24 L-30 44 L-22 12 L-48 -8 L-14 -8 Z" fill="#FBBF24" opacity={0.85 + 0.15 * Math.sin(f / 8)} />
      </g>
      <Ring x={880} y={330} r={160} accent={a} delay={28} />
    </g>
  );
};

// 18 — OS teks -> GUI warna-warni
const OsGui: React.FC<SP> = ({ f, p, a }) => {
  const drop = clamp01((p - 0.2) * 1.6);
  return (
    <g>
      <rect x={180} y={150} width={460} height={360} rx={16} fill="#050A1E" stroke="#34D399" strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => (<rect key={i} x={216} y={190 + i * 52} width={300 - i * 40} height={22} rx={8} fill="#4ADE80" opacity={0.85} />))}
      <text x={216} y={440} fontSize={30} fontWeight={700} fill="#4ADE80" fontFamily="monospace">C:\&gt; _</text>
      <rect x={330} y={420} width={24} height={34} fill="#4ADE80" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 5))} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${780 + i * 130} ${220 + drop * 200 + Math.sin(f / 14 + i) * 5}) rotate(${(i - 1) * 8})`} opacity={drop}>
          <rect x={-64} y={-70} width={128} height={140} rx={12} fill={["#2563EB", "#DC2626", "#059669"][i]} stroke="#FFFFFF" strokeWidth={3} />
          <rect x={-64} y={-70} width={128} height={30} rx={12} fill="#FFFFFF" opacity={0.85} />
          <circle cx={-44} cy={-55} r={6} fill="#DC2626" /><circle cx={-24} cy={-55} r={6} fill="#FBBF24" />
          <rect x={-40} y={-16} width={80} height={14} rx={7} fill="#FFFFFF" opacity={0.9} />
          <rect x={-40} y={12} width={56} height={14} rx={7} fill="#FFFFFF" opacity={0.7} />
        </g>
      ))}
      <Ring x={410} y={330} r={230} accent={a} delay={38} />
    </g>
  );
};

// 19 — Email lebih tua dari web: amplop bersayap
const Email: React.FC<SP> = ({ f, p, a }) => {
  const ex = 200 + p * 800;
  const ey = 330 + Math.sin(f / 12) * 30;
  return (
    <g>
      <g transform="translate(300 330)">
        <rect x={-110} y={-70} width={220} height={140} rx={12} fill="#F1F5F9" stroke="#94A3B8" strokeWidth={4} />
        <text x={0} y={10} textAnchor="middle" fontSize={40} fontWeight={800} fill="#334155" fontFamily="Poppins, sans-serif">1971</text>
        <text x={0} y={52} textAnchor="middle" fontSize={20} fontWeight={700} fill="#64748B" fontFamily="Poppins, sans-serif">EMAIL LAHIR</text>
      </g>
      <g transform="translate(950 330)">
        <rect x={-110} y={-70} width={220} height={140} rx={12} fill="#0E1738" stroke={a} strokeWidth={4} opacity={0.55} />
        <text x={0} y={10} textAnchor="middle" fontSize={40} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">1991</text>
        <text x={0} y={52} textAnchor="middle" fontSize={20} fontWeight={700} fill="#94A3B8" fontFamily="Poppins, sans-serif">WEB MENYUSUL</text>
      </g>
      <path d="M420 330 Q640 180 830 330" fill="none" stroke={a} strokeWidth={4} strokeDasharray="12 12" opacity={0.7} />
      <g transform={`translate(${ex} ${ey})`}>
        <ellipse cx={-58} cy={-18} rx={44} ry={18} fill="#7DD3FC" transform="rotate(-24 -58 -18)" opacity={0.9} />
        <ellipse cx={58} cy={-18} rx={44} ry={18} fill="#7DD3FC" transform="rotate(24 58 -18)" opacity={0.9} />
        <rect x={-70} y={-26} width={140} height={96} rx={10} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
        <path d="M-70 -26 L0 34 L70 -26" fill="none" stroke="#64748B" strokeWidth={4} />
        <circle cx={0} cy={-6} r={14} fill="#DC2626" />
        <text x={0} y={0} textAnchor="middle" fontSize={16} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">@</text>
      </g>
      {[0, 1, 2].map((i) => {
        const t = ((f / 50 + i / 3) % 1);
        return <circle key={i} cx={420 + t * 410} cy={330 - Math.sin(t * Math.PI) * 120} r={6} fill={a} opacity={1 - t * 0.5} />;
      })}
      <Ring x={640} y={330} r={240} accent={a} delay={16} />
    </g>
  );
};

// 20 — Kamera digital 4 kg + jam pasir 23 detik
const Camera: React.FC<SP> = ({ f, p, a }) => {
  const sand = clamp01(p * 1.2);
  const sweat = Math.sin(f / 10) * 3;
  return (
    <g>
      <g transform={`translate(420 ${360 + sweat})`}>
        <circle cx={0} cy={-150} r={46} fill="#FCD9B8" />
        <path d="M-40 -178 Q0 -196 40 -178" stroke="#475569" strokeWidth={8} fill="none" />
        <circle cx={-18} cy={-152} r={5} fill="#0B1030" /><circle cx={18} cy={-152} r={5} fill="#0B1030" />
        <path d="M-14 -132 Q0 -124 14 -132" stroke="#0B1030" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M-90 170 L-56 -60 L56 -60 L90 170 Z" fill="#DC2626" />
        <rect x={-150} y={-110} width={300} height={210} rx={18} fill="#1F2937" stroke="#94A3B8" strokeWidth={5} />
        <circle cx={-60} cy={-5} r={58} fill="#0E1738" stroke="#CBD5E1" strokeWidth={6} />
        <circle cx={-60} cy={-5} r={30} fill="#38BDF8" opacity={0.85} />
        <circle cx={-72} cy={-16} r={10} fill="#FFFFFF" opacity={0.8} />
        <rect x={60} y={-60} width={70} height={40} rx={8} fill="#FBBF24" />
        <circle cx={95} cy={-40} r={8} fill="#DC2626" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 6))} />
        <rect x={-150} y={100} width={300} height={24} rx={10} fill="#475569" />
      </g>
      <g transform="translate(900 330)">
        <path d="M-70 -120 L70 -120 L50 120 L-50 120 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth={4} />
        <path d="M-70 -120 L70 -120 L40 -20 L-40 -20 Z" fill="#F59E0B" opacity={0.9} />
        <path d="M-40 20 L40 20 L70 120 L-70 120 Z" fill="#0EA5E9" opacity={0.85} />
        <rect x={-70} y={-140} width={140} height={20} rx={10} fill="#92400E" />
        <rect x={-70} y={120} width={140} height={20} rx={10} fill="#92400E" />
        <path d={`M-40 ${-20 + sand * 110} L40 ${-20 + sand * 110}`} stroke="#F59E0B" strokeWidth={5} opacity={0.8} />
        <text x={0} y={176} textAnchor="middle" fontSize={30} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">23 DETIK</text>
      </g>
      <Ring x={420} y={360} r={230} accent={a} delay={52} />
    </g>
  );
};

// 21 — DynaTAC batu bata, baterai 30 menit
const Dynatac: React.FC<SP> = ({ f, p, a }) => {
  const batt = Math.max(0, 1 - p * 1.15);
  const smoke = clamp01((p - 0.75) * 4);
  return (
    <g>
      <g transform={`translate(420 ${360 + Math.sin(f / 24) * 4})`}>
        <circle cx={0} cy={-190} r={48} fill="#FCD9B8" />
        <path d="M-48 -198 Q0 -230 48 -198 L48 -176 L-48 -176 Z" fill="#1F2937" />
        <circle cx={-19} cy={-190} r={5} fill="#0B1030" /><circle cx={19} cy={-190} r={5} fill="#0B1030" />
        <path d="M-16 -168 Q0 -158 16 -168" stroke="#0B1030" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M-92 180 L-58 -80 L58 -80 L92 180 Z" fill="#1F2937" />
        <path d="M-58 -80 L-20 -130 L30 -130 L58 -80 Z" fill="#374151" />
      </g>
      <g transform="translate(820 330)">
        <rect x={-110} y={-190} width={220} height={380} rx={26} fill="#374151" stroke="#9CA3AF" strokeWidth={5} />
        <rect x={-80} y={-160} width={160} height={110} rx={10} fill="#0EA5E9" />
        <path d="M-60 -110 L-30 -70 L0 -100 L30 -60" stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (<circle key={i} cx={-52 + (i % 3) * 52} cy={-4 + Math.floor(i / 3) * 46} r={14} fill="#4B5563" stroke="#9CA3AF" strokeWidth={2} />))}
        <rect x={-80} y={130} width={160} height={40} rx={8} fill="#111827" />
        <rect x={-80} y={130} width={160 * batt} height={40} rx={8} fill={batt > 0.3 ? "#34D399" : "#DC2626"} />
        <rect x={60} y={-230} width={14} height={60} rx={7} fill="#9CA3AF" />
        <circle cx={67} cy={-240} r={8} fill="#DC2626" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 4))} />
        {smoke > 0 && <circle cx={67} cy={-270 - ((f * 0.8) % 40)} r={10 + smoke * 8} fill="#94A3B8" opacity={smoke * 0.6} />}
      </g>
      <Ring x={820} y={330} r={220} accent={a} delay={24} />
    </g>
  );
};

// 22 — SMS pertama 1992: Merry Christmas
const Sms: React.FC<SP> = ({ f, p, a }) => {
  const pop = clamp01((p - 0.15) * 2.4);
  const jingle = Math.sin(f / 8) * 4;
  return (
    <g>
      <g transform="translate(420 350)">
        <rect x={-130} y={-190} width={260} height={380} rx={30} fill="#1F2937" stroke={a} strokeWidth={5} />
        <rect x={-100} y={-160} width={200} height={200} rx={12} fill="#0EA5E9" />
        <text x={0} y={-116} textAnchor="middle" fontSize={30} fontWeight={800} fill="#FFFFFF" fontFamily="monospace">1992</text>
        <rect x={-60} y={80} width={120} height={16} rx={8} fill="#4B5563" />
        <rect x={-60} y={110} width={80} height={16} rx={8} fill="#4B5563" />
        <circle cx={0} cy={150} r={14} fill="#4B5563" />
        <rect x={100} y={-230} width={12} height={50} rx={6} fill="#9CA3AF" />
      </g>
      <g transform={`translate(880 ${300 + jingle}) scale(${0.6 + pop * 0.4})`} opacity={pop}>
        <rect x={-170} y={-90} width={340} height={130} rx={24} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
        <path d="M-170 40 L-170 10 L-120 40 L-60 40 L-60 90 L-20 40 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth={4} />
        <text x={0} y={-8} textAnchor="middle" fontSize={34} fontWeight={800} fill="#DC2626" fontFamily="Poppins, sans-serif">MERRY CHRISTMAS</text>
        <text x={0} y={34} textAnchor="middle" fontSize={22} fontWeight={700} fill="#64748B" fontFamily="Poppins, sans-serif">SMS PERTAMA DI DUNIA</text>
        <path d="M-40 -108 L-16 -128 L-8 -104 L16 -128 L10 -102 L34 -108 L24 -84 L-4 -78 L-30 -88 Z" fill="#DC2626" />
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${760 + i * 90} ${140 + Math.sin(f / 10 + i) * 8} l6 14 14 2 -10 10 3 14 -13 -7 -12 7 2 -14 -10 -10 14 -2 z`} fill="#FDE68A" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 9 + i * 2))} />
      ))}
      <Ring x={880} y={300} r={200} accent={a} delay={42} />
    </g>
  );
};

// 23 — Spacewar 1962: roket piksel di monitor bulat
const Spacewar: React.FC<SP> = ({ f, p, a }) => {
  const x1 = 600 + Math.sin(f / 28) * 220;
  const y1 = 330 + Math.cos(f / 34) * 90;
  const x2 = 600 - Math.sin(f / 28) * 220;
  const y2 = 330 - Math.cos(f / 34) * 90;
  return (
    <g>
      <rect x={240} y={110} width={720} height={480} rx={24} fill="#0E1738" stroke={a} strokeWidth={5} />
      <circle cx={600} cy={350} r={180} fill="#050A1E" stroke="#334155" strokeWidth={4} />
      <circle cx={600} cy={350} r={26} fill="#FBBF24" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const ang = (i * Math.PI) / 4;
        return <circle key={i} cx={600 + Math.cos(ang) * 150} cy={350 + Math.sin(ang) * 150} r={3.5} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.sin(f / 10 + i)} />;
      })}
      <g transform={`translate(${x1} ${y1}) rotate(${Math.sin(f / 28) * 40})`}>
        <path d="M0 -26 L16 18 L0 8 L-16 18 Z" fill="#38BDF8" />
        <path d="M0 18 L-6 34 L0 28 L6 34 Z" fill="#F97316" opacity={0.9} />
      </g>
      <g transform={`translate(${x2} ${y2}) rotate(${Math.sin(f / 28) * 40 + 180})`}>
        <path d="M0 -26 L16 18 L0 8 L-16 18 Z" fill="#F472B6" />
        <path d="M0 18 L-6 34 L0 28 L6 34 Z" fill="#F97316" opacity={0.9} />
      </g>
      <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke="#FDE68A" strokeWidth={2.5} strokeDasharray="8 10" opacity={0.55} />
      <Ring x={600} y={350} r={210} accent={a} delay={14} />
    </g>
  );
};

// 24 — Tetris 1984: balok jatuh Moskow
const Tetris: React.FC<SP> = ({ f, p, a }) => {
  const cols = ["#38BDF8", "#FBBF24", "#34D399", "#F472B6", "#A78BFA"];
  const grid = [
    [0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
    [0, 0, 0, 1, 1, 1, 1, 0, 0, 0],
    [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
    [0, 1, 1, 1, 0, 1, 1, 1, 1, 0],
  ];
  const fall = clamp01((p - 0.1) * 1.2) * 4;
  return (
    <g>
      <rect x={400} y={90} width={400} height={520} rx={16} fill="#0E1738" stroke={a} strokeWidth={5} />
      {grid.map((row, r) => row.map((v, c) => v ? (
        <rect key={`${r}${c}`} x={400 + c * 40} y={90 + r * 40 + Math.floor(fall) * 0} width={36} height={36} rx={6} fill={cols[(r + c) % 5]} stroke="#0B1030" strokeWidth={2} opacity={0.9} />
      ) : null))}
      <g transform={`translate(600 ${140 + fall * 40})`}>
        {[0, 1, 2, 3].map((i) => (<rect key={i} x={-80 + i * 40} y={0} width={36} height={36} rx={6} fill="#FBBF24" stroke="#0B1030" strokeWidth={2} />))}
      </g>
      <g transform="translate(950 330)">
        <circle cx={0} cy={-90} r={40} fill="#FCD9B8" />
        <path d="M-40 -96 Q0 -128 40 -96 L36 -84 Q0 -104 -36 -84 Z" fill="#92400E" />
        <path d="M-28 -78 L28 -78 L28 -70 L-28 -70 Z" fill="#92400E" />
        <path d="M-70 150 L-44 -56 L44 -56 L70 150 Z" fill="#DC2626" />
        <text x={0} y={190} textAnchor="middle" fontSize={24} fontWeight={800} fill="#FFFFFF" fontFamily="Poppins, sans-serif">ALEXEY • 1984</text>
      </g>
      <Ring x={600} y={350} r={240} accent={a} delay={36} />
    </g>
  );
};

// 25 — Zettabyte: Bumi diselimuti arus data
const Zetta: React.FC<SP> = ({ f, p, a }) => {
  const rot = f / 60;
  return (
    <g>
      <g transform={`translate(600 350) rotate(${rot * 57})`}>
        <circle r={170} fill="#0EA5E9" />
        <circle r={170} fill="none" stroke="#7DD3FC" strokeWidth={4} />
        <ellipse rx={70} ry={170} fill="none" stroke="#BAE6FD" strokeWidth={3} opacity={0.7} />
        <ellipse rx={170} ry={70} fill="none" stroke="#BAE6FD" strokeWidth={3} opacity={0.7} />
        <path d="M-170 -20 Q-80 -90 0 -40 Q80 -90 170 -20 Q100 40 0 20 Q-100 40 -170 -20Z" fill="#22C55E" opacity={0.9} />
        <path d="M-120 60 Q-40 30 20 70 Q90 90 130 50 Q60 110 -40 120 Q-110 110 -120 60Z" fill="#16A34A" opacity={0.9} />
        <circle cx={-90} cy={-80} r={14} fill="#FFFFFF" opacity={0.85} />
        <circle cx={90} cy={90} r={10} fill="#FFFFFF" opacity={0.85} />
      </g>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ang = (i * Math.PI) / 3 + f / 90;
        return (
          <g key={i}>
            <circle cx={600 + Math.cos(ang) * 230} cy={350 + Math.sin(ang) * 230} r={7} fill={a} />
            <circle cx={600 + Math.cos(ang + 0.4) * 200} cy={350 + Math.sin(ang + 0.4) * 200} r={4} fill="#FDE68A" />
          </g>
        );
      })}
      <Ring x={600} y={350} r={260} accent={a} delay={50} />
    </g>
  );
};

const SCENES: Record<string, React.FC<SP>> = {
  eniac: Eniac, harddisk: HardDisk, apollo: Apollo, ada: Ada, bug: Bug,
  mouse: Mouse, terminal: Terminal, floppy: Floppy, cd: CdVsFloppy,
  dialup: DialUp, searchold: SearchOld, mosaic: Mosaic, wifi: Wifi,
  bluetooth: BluetoothKing, usb: Usb, appleibm: AppleIbm, fortran: Fortran,
  osgui: OsGui, email: Email, camera: Camera, dynatac: Dynatac, sms: Sms,
  spacewar: Spacewar, tetris: Tetris, zetta: Zetta,
};

// ---------- maskot "Bolt" — robot kecil yang menemani narasi ----------
// Bergerak + bereaksi per segmen (mood) dan per fase kamera (lengan berubah).
export const Mascot: React.FC<{ mood: Mood; layout: "long" | "short"; phase: number }> = ({ mood, layout, phase }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const s = 1 + 0.05 * Math.sin(frame * 0.09);
  const bob = Math.sin(frame * 0.06) * 4;
  const size = long ? 168 : 230;
  const armR = phase === 1 ? -55 : phase === 2 ? -140 : -10;
  const armL = phase === 2 ? 140 : 10;
  const eye = (cx: number) => {
    if (mood === "tenang" || mood === "lega")
      return <path d={`M${cx - 11} 118 Q${cx} 106 ${cx + 11} 118`} stroke="#0B1030" strokeWidth={5} fill="none" strokeLinecap="round" />;
    if (mood === "takjub" || mood === "kagum" || mood === "semangat")
      return <circle cx={cx} cy={116} r={10} fill="#0B1030" />;
    return <circle cx={cx} cy={116} r={8} fill="#0B1030" />;
  };
  const mouth = () => {
    switch (mood) {
      case "takjub": return <ellipse cx={100} cy={148} rx={10} ry={13} fill="#0B1030" />;
      case "tertawa": case "semangat": return <ellipse cx={100} cy={146} rx={17} ry={14} fill="#0B1030" />;
      case "sedih": return <path d="M82 154 Q100 138 118 154" stroke="#0B1030" strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "khawatir": return <path d="M84 148 Q92 142 100 148 Q108 154 116 148" stroke="#0B1030" strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "tenang": case "lega": return <path d="M88 146 Q100 153 112 146" stroke="#0B1030" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
      default: return <path d="M84 144 Q100 160 116 144" stroke="#0B1030" strokeWidth={5} fill="none" strokeLinecap="round" />;
    }
  };
  const brow = () => {
    if (mood === "khawatir" || mood === "sedih")
      return (<g stroke="#0B1030" strokeWidth={4.5} strokeLinecap="round">
        <path d="M62 96 L84 102" /><path d="M138 96 L116 102" />
      </g>);
    if (mood === "bangga" || mood === "berani" || mood === "semangat")
      return (<g stroke="#0B1030" strokeWidth={4.5} strokeLinecap="round">
        <path d="M62 98 L84 94" /><path d="M116 94 L138 98" />
      </g>);
    return null;
  };
  return (
    <div style={{ position: "absolute", right: long ? 78 : 66, bottom: long ? 226 : 620, width: size, height: size, transform: `translateY(${bob}px)`, zIndex: 5 }}>
      <svg width={size} height={size} viewBox="0 0 200 200">
        <ellipse cx={100} cy={192} rx={34} ry={7} fill="#000" opacity={0.35} />
        <g stroke="#64748B" strokeWidth={6} strokeLinecap="round">
          <line x1={40} y1={140} x2={20} y2={140 + armL * 0.45} style={{ transform: `rotate(${armL}deg)`, transformOrigin: "40px 140px" }} />
          <line x1={160} y1={140} x2={180} y2={140 + armR * 0.45} style={{ transform: `rotate(${armR}deg)`, transformOrigin: "160px 140px" }} />
        </g>
        <g style={{ transform: `scale(${s})`, transformOrigin: "100px 120px" }}>
          <line x1={100} y1={52} x2={100} y2={26} stroke="#64748B" strokeWidth={6} strokeLinecap="round" />
          <circle cx={100} cy={20} r={10} fill="#FBBF24" opacity={0.6 + 0.4 * Math.sin(frame / 7)} />
          <rect x={52} y={52} width={96} height={108} rx={26} fill="#38BDF8" stroke="#0C4A6E" strokeWidth={4} />
          <rect x={64} y={64} width={72} height={66} rx={14} fill="#E0F2FE" />
          {eye(84)}{eye(116)}{brow()}{mouth()}
          <circle cx={100} cy={176} r={8} fill="#FBBF24" />
          {(mood === "kagum" || mood === "bangga" || mood === "semangat") && (
            <g fill="#FDE047">
              <path d="M156 60 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" />
              <path d="M44 66 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};

export const SceneVisual: React.FC<{
  cfg: SegCfg;
  seg: number;
  layout: "long" | "short";
  progress: number;
  phase: number;
}> = ({ cfg, seg, layout, progress }) => {
  const frame = useCurrentFrame();
  const Scene = SCENES[cfg.template] ?? Eniac;
  const long = layout === "long";
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: long ? 310 : 70,
          top: long ? 148 : 560,
          width: 1300,
          height: 758,
        }}
      >
        <svg viewBox="0 0 1200 700" width="100%" height="100%">
          <Particles seed={seg * 13 + 7} accent={cfg.accent} />
          <ZoomWrap progress={progress}>
            <Scene f={frame} p={progress} a={cfg.accent} />
          </ZoomWrap>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import { interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./fonts";
import type { SegCfg } from "./config";

// Kisah Sejarah Dunia run5 — KOMBINASI: kartun/animasi SVG ilustratif (visual
// utama) + footage bebas lisensi tercatat di segmen 1, 20, 21 (Wikimedia Commons).
// Every segment is an animated SVG scene drawn for its own narration:
// layered motion (>=3 moving layers), one main object per scene, slow
// zoom/pan + new shot every <=4s (Gaya Zack + aturan edit baru 2026-12-07 22:46).
// Mascot "Kak Sejarah" (sejarawan kecil) bergerak + bereaksi di tiap segmen.

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (p: number) => 1 - Math.pow(1 - clamp(p), 3);

export const CountUp: React.FC<{ value: number; progress: number; dur: number }> = ({ value, progress }) => {
  // Selesai hitung di 40% segmen (progress*2.5) supaya angka final tampil
  // persis di seluruh paruh kedua — sebelumnya progress*1.6 bikin angka
  // di tengah segmen masih 0,8% di bawah nilai akhir (mis. 116 -> 115).
  const shown = Math.round(value * ease(clamp(progress * 2.5)));
  return <>{shown.toLocaleString("id-ID")}</>;
};

export const StatChip: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short"; progress: number }> = ({ cfg, layout, progress }) => {
  if (!cfg.big) return null;
  const long = layout === "long";
  return (
    <div
      style={{
        position: "absolute",
        left: long ? 64 : 70,
        bottom: long ? 268 : 560,
        background: "rgba(4,12,24,.72)",
        border: `2px solid ${cfg.accent}88`,
        borderRadius: 18,
        padding: long ? "12px 24px 10px" : "16px 28px 14px",
        opacity: interpolate(progress, [0.04, 0.16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        transform: `translateY(${interpolate(progress, [0.04, 0.16], [16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
      }}
    >
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: long ? 46 : 56, color: cfg.accent, lineHeight: 1 }}>
        {cfg.big.kind === "count" ? (
          <>
            <CountUp value={cfg.big.value} progress={progress} dur={1} />
            {cfg.big.suffix}
          </>
        ) : (
          cfg.big.text
        )}
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: long ? 18 : 22, color: "#E8F2FF", letterSpacing: 1.2, marginTop: 6, maxWidth: long ? 560 : 700 }}>
        {cfg.big.label}
      </div>
    </div>
  );
};

export const Headline: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short" }> = ({ cfg, seg, layout }) => {
  const frame = useCurrentFrame();
  const long = layout === "long";
  const slide = interpolate(frame, [2, 16], [-26, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const op = interpolate(frame, [2, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: long ? 34 : 64, left: long ? 64 : 70, opacity: op, transform: `translateX(${slide}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 10, height: long ? 44 : 52, background: cfg.accent, borderRadius: 5 }} />
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: long ? 31 : 32, color: "#FFFFFF", letterSpacing: 1.4, textShadow: "0 3px 10px rgba(0,0,0,.65)", maxWidth: long ? undefined : 780 }}>
            {cfg.headline}
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: long ? 18 : 22, color: cfg.accent, letterSpacing: 3, marginTop: 4 }}>
            FAKTA {seg} / 27
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- maskot sejarawan "Kak Sejarah" ----------
// Karakter animasi pendamping yang BERGERAK + BEREAKSI (aturan edit baru
// 2026-12-07 22:46 WIB): pose berganti tiap shot (<=4 detik) — menunjuk,
// mengangguk, takjub/merenung; ekspresi mengikuti mood segmen.

export const Mascot: React.FC<{ cfg: SegCfg; layout: "long" | "short"; shot: number }> = ({ cfg, layout, shot }) => {
  const f = useCurrentFrame();
  const long = layout === "long";
  const bob = Math.sin(f / 18) * 3;
  const nod = shot === 1 ? Math.sin(f / 7) * 3 : 0;
  const amazed = cfg.mood === "amazed" || shot === 2;
  const serious = cfg.mood === "serious";
  return (
    <div
      style={{
        position: "absolute",
        right: long ? 56 : 64,
        bottom: long ? 246 : 640,
        width: long ? 168 : 200,
        opacity: 0.96,
        filter: "drop-shadow(0 6px 14px rgba(0,0,0,.55))",
      }}
    >
      <svg viewBox="0 0 170 215" width="100%">
        <g transform={`translate(0,${bob})`}>
          {/* badan: jubah sejarawan cokelat + dasi kupu-kupu */}
          <path d="M 52 118 L 118 118 L 132 190 L 38 190 Z" fill="#6B4423" />
          <path d="M 52 118 L 118 118 L 124 142 L 46 142 Z" fill="#7C5230" />
          <path d="M 74 118 L 85 132 L 96 118 L 85 112 Z" fill="#FFFFFF" />
          <path d="M 85 122 L 72 116 L 72 130 Z" fill="#DC2626" />
          <path d="M 85 122 L 98 116 L 98 130 Z" fill="#DC2626" />
          <circle cx="85" cy="123" r="4" fill="#991B1B" />
          {/* lengan — pose mengikuti shot */}
          {shot === 0 ? (
            <g stroke="#6B4423" strokeWidth="15" strokeLinecap="round">
              <line x1="122" y1="132" x2="158" y2="104" />
              <line x1="48" y1="132" x2="30" y2="162" />
            </g>
          ) : shot === 1 ? (
            <g stroke="#6B4423" strokeWidth="15" strokeLinecap="round">
              <line x1="122" y1="132" x2="138" y2="168" />
              <line x1="48" y1="132" x2="32" y2="168" />
            </g>
          ) : serious ? (
            <g stroke="#6B4423" strokeWidth="15" strokeLinecap="round">
              <line x1="122" y1="132" x2="112" y2="92" />
              <line x1="48" y1="132" x2="32" y2="168" />
            </g>
          ) : (
            <g stroke="#6B4423" strokeWidth="15" strokeLinecap="round">
              <line x1="122" y1="132" x2="150" y2="82" />
              <line x1="48" y1="132" x2="20" y2="82" />
            </g>
          )}
          {shot === 0 && <circle cx="160" cy="102" r="9" fill="#F2C89B" />}
          {shot === 2 && !serious && (
            <g fill="#F2C89B">
              <circle cx="152" cy="80" r="9" />
              <circle cx="18" cy="80" r="9" />
            </g>
          )}
          {shot === 2 && serious && <circle cx="112" cy="90" r="9" fill="#F2C89B" />}
          {/* kepala */}
          <g transform={`translate(0,${nod})`}>
            <circle cx="85" cy="68" r="40" fill="#F2C89B" />
            {/* topi sejarawan */}
            <ellipse cx="85" cy="34" rx="56" ry="11" fill="#5B3A1E" />
            <path d="M 55 34 Q 55 2 85 2 Q 115 2 115 34 Z" fill="#6B4423" />
            <rect x="55" y="26" width="60" height="7" fill="#3F2A15" />
            {/* kacamata */}
            <g stroke="#1F2937" strokeWidth="3" fill="rgba(255,255,255,.14)">
              <circle cx="70" cy="66" r="12" />
              <circle cx="100" cy="66" r="12" />
              <line x1="82" y1="66" x2="88" y2="66" />
            </g>
            {/* mata */}
            <circle cx="70" cy="66" r={amazed ? 4.5 : 3.4} fill="#1F2937" />
            <circle cx="100" cy="66" r={amazed ? 4.5 : 3.4} fill="#1F2937" />
            {/* alis */}
            {serious ? (
              <g stroke="#3F2A15" strokeWidth="3" strokeLinecap="round">
                <line x1="60" y1="48" x2="78" y2="52" />
                <line x1="110" y1="48" x2="92" y2="52" />
              </g>
            ) : (
              <g stroke="#3F2A15" strokeWidth="3" strokeLinecap="round">
                <path d="M 60 50 Q 70 44 80 50" fill="none" />
                <path d="M 90 50 Q 100 44 110 50" fill="none" />
              </g>
            )}
            {/* mulut */}
            {serious ? (
              <line x1="76" y1="90" x2="94" y2="90" stroke="#7C2D12" strokeWidth="3.4" strokeLinecap="round" />
            ) : amazed ? (
              <ellipse cx="85" cy="90" rx="7" ry="9" fill="#7C2D12" />
            ) : (
              <path d="M 72 86 Q 85 98 98 86" stroke="#7C2D12" strokeWidth="3.4" fill="none" strokeLinecap="round" />
            )}
          </g>
        </g>
        <text x="85" y="210" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="14" fill="#FDE68A" letterSpacing="1">
          KAK SEJARAH
        </text>
      </svg>
    </div>
  );
};

// ---------- tiny helpers ----------

const Cloud: React.FC<{ x: number; y: number; s?: number; o?: number; drift?: number }> = ({ x, y, s = 1, o = 0.9, drift = 0 }) => {
  const f = useCurrentFrame();
  const dx = Math.sin((f + drift) / 90) * 14;
  return (
    <g transform={`translate(${x + dx},${y}) scale(${s})`} opacity={o} fill="#FFFFFF">
      <ellipse cx="0" cy="0" rx="62" ry="24" />
      <ellipse cx="-38" cy="8" rx="42" ry="18" />
      <ellipse cx="40" cy="8" rx="46" ry="19" />
      <ellipse cx="4" cy="-16" rx="40" ry="20" />
    </g>
  );
};

const Sun: React.FC<{ x: number; y: number; r?: number; color?: string }> = ({ x, y, r = 46, color = "#FFD93B" }) => {
  const f = useCurrentFrame();
  const rot = (f / 240) * 360;
  return (
    <g>
      <g transform={`rotate(${rot},${x},${y})`} stroke={color} strokeWidth="6" strokeLinecap="round" opacity="0.75">
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * Math.PI) / 4;
          return <line key={i} x1={x + Math.cos(a) * (r + 12)} y1={y + Math.sin(a) * (r + 12)} x2={x + Math.cos(a) * (r + 30)} y2={y + Math.sin(a) * (r + 30)} />;
        })}
      </g>
      <circle cx={x} cy={y} r={r} fill={color} />
      <circle cx={x} cy={y} r={r * 0.72} fill="#FFE873" />
    </g>
  );
};

const Stars: React.FC<{ n?: number; seed?: number }> = ({ n = 40, seed = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g fill="#FFFFFF">
      {Array.from({ length: n }).map((_, i) => {
        const x = ((i * 173 + seed * 97) % 1560) + 20;
        const y = ((i * 211 + seed * 53) % 420) + 10;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / 16 + i * 1.3));
        return <circle key={i} cx={x} cy={y} r={1.6 + (i % 3) * 0.9} opacity={tw} />;
      })}
    </g>
  );
};

const FlowLine: React.FC<{ d: string; color: string; w?: number; speed?: number; dash?: string }> = ({ d, color, w = 7, speed = 2.2, dash = "26 20" }) => {
  const f = useCurrentFrame();
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} strokeDashoffset={-f * speed} opacity="0.9" />;
};

const Dove: React.FC<{ x: number; y: number; s?: number; drift?: number }> = ({ x, y, s = 1, drift = 0 }) => {
  const f = useCurrentFrame();
  const flap = Math.sin(f / 6 + drift) * 0.5;
  const dy = Math.sin((f + drift) / 40) * 8;
  return (
    <g transform={`translate(${x},${y + dy}) scale(${s})`} fill="#FFFFFF">
      <ellipse cx="0" cy="0" rx="26" ry="13" />
      <circle cx="22" cy="-8" r="9" />
      <path d="M 28 -10 L 40 -6 L 28 -2 Z" fill="#F59E0B" />
      <circle cx="24" cy="-10" r="1.8" fill="#1F2937" />
      <path d={`M -8 -6 Q -30 ${-26 - flap * 22} -44 ${-10 - flap * 14} Q -24 -2 -8 2 Z`} />
      <path d={`M -14 2 Q -34 6 -46 14 Q -22 12 -10 6 Z`} opacity="0.9" />
    </g>
  );
};

const Crowd: React.FC<{ y?: number; color?: string; n?: number; x0?: number; gap?: number }> = ({ y = 640, color = "#0F172A", n = 9, x0 = 180, gap = 140 }) => {
  const f = useCurrentFrame();
  return (
    <g fill={color}>
      {Array.from({ length: n }).map((_, i) => {
        const x = x0 + i * gap;
        const bob = Math.sin(f / 14 + i * 1.7) * 4;
        return (
          <g key={i} transform={`translate(${x},${y + bob})`}>
            <circle cx="0" cy="-38" r="16" />
            <path d="M -22 0 Q -24 -30 0 -30 Q 24 -30 22 0 Z" />
          </g>
        );
      })}
    </g>
  );
};

const FlagWave: React.FC<{ x: number; y: number; w?: number; h?: number; colors: string[]; poleH?: number }> = ({ x, y, w = 150, h = 90, colors, poleH = 300 }) => {
  const f = useCurrentFrame();
  const wave = Math.sin(f / 10) * 6;
  const stripeH = h / colors.length;
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y + poleH} stroke="#8A6A42" strokeWidth="7" strokeLinecap="round" />
      <circle cx={x} cy={y - 6} r="8" fill="#FFD93B" />
      {colors.map((c, i) => (
        <path
          key={i}
          d={`M ${x} ${y + i * stripeH} Q ${x + w / 2} ${y + i * stripeH - 8 + wave} ${x + w} ${y + i * stripeH + wave * 0.6} L ${x + w} ${y + (i + 1) * stripeH + wave * 0.6} Q ${x + w / 2} ${y + (i + 1) * stripeH - 8 + wave} ${x} ${y + (i + 1) * stripeH} Z`}
          fill={c}
        />
      ))}
    </g>
  );
};

// Label penegas kecil di dalam adegan (putih + outline gelap, selalu terbaca).
const Caption: React.FC<{ y?: number; children: React.ReactNode }> = ({ y = 120, children }) => (
  <text x="800" y={y} textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="26" fill="#FFFFFF" stroke="#0B1026" strokeWidth={5} paintOrder="stroke" opacity="0.95">
    {children}
  </text>
);

// Burung emu berlari (badan, leher panjang, kaki berlari) — dipakai segmen 1.
const EmuBird: React.FC<{ x: number; y: number; s?: number; run?: boolean }> = ({ x, y, s = 1, run = true }) => {
  const f = useCurrentFrame();
  const bob = run ? Math.abs(Math.sin(f / 6)) * -10 : Math.sin(f / 20) * 3;
  const legSwing = run ? Math.sin(f / 5) * 22 : 0;
  return (
    <g transform={`translate(${x},${y + bob}) scale(${s})`}>
      {/* kaki */}
      <line x1="-14" y1="46" x2={-14 + legSwing} y2="92" stroke="#8A5A33" strokeWidth="7" strokeLinecap="round" />
      <line x1="14" y1="46" x2={14 - legSwing} y2="92" stroke="#8A5A33" strokeWidth="7" strokeLinecap="round" />
      {/* badan */}
      <ellipse cx="0" cy="0" rx="52" ry="46" fill="#6B4A2F" />
      <ellipse cx="-8" cy="-6" rx="40" ry="34" fill="#7C5A3A" />
      {/* sayap kecil */}
      <ellipse cx="-6" cy="6" rx="30" ry="16" fill="#54381F" transform="rotate(-18 -6 6)" />
      {/* leher + kepala */}
      <path d="M 34 -30 Q 52 -78 44 -108" stroke="#6B4A2F" strokeWidth="16" fill="none" strokeLinecap="round" />
      <circle cx="46" cy="-116" r="17" fill="#6B4A2F" />
      <path d="M 60 -118 L 76 -112 L 60 -106 Z" fill="#F59E0B" />
      <circle cx="50" cy="-120" r="3" fill="#FFFFFF" />
      <circle cx="51" cy="-120" r="1.6" fill="#1F2937" />
      {/* ekor */}
      <path d="M -48 -8 Q -72 -22 -78 2 Q -64 12 -48 6 Z" fill="#54381F" />
    </g>
  );
};

// Tentara kecil berbaris — dipakai segmen 4, 14, 18.
const SoldierRow: React.FC<{ y?: number; color?: string; n?: number; x0?: number; gap?: number; march?: boolean }> = ({ y = 600, color = "#1E3A5F", n = 8, x0 = 200, gap = 130, march = true }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x = x0 + i * gap;
        const bob = march ? Math.abs(Math.sin(f / 8 + i * 1.2)) * -8 : Math.sin(f / 16 + i) * 3;
        return (
          <g key={i} transform={`translate(${x},${y + bob})`}>
            <circle cx="0" cy="-52" r="15" fill="#F2C89B" />
            <path d="M -13 -64 L 13 -64 L 13 -58 L -13 -58 Z" fill={color} />
            <path d="M -20 0 Q -22 -34 0 -34 Q 22 -34 20 0 Z" fill={color} />
            <line x1="16" y1="-24" x2="34" y2="-44" stroke="#3F2A15" strokeWidth="5" strokeLinecap="round" />
            <line x1="-8" y1="0" x2="-12" y2="26" stroke="#1F2937" strokeWidth="7" strokeLinecap="round" />
            <line x1="8" y1="0" x2="12" y2="26" stroke="#1F2937" strokeWidth="7" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

// Kapal perang sederhana — dipakai segmen 3, 20, 21, 23, 26.
const Warship: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#334155" }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 22) * 4;
  return (
    <g transform={`translate(${x},${y + bob}) scale(${s})`}>
      <path d="M -170 10 L 170 10 L 130 62 L -130 62 Z" fill={color} />
      <rect x="-80" y="-46" width="160" height="56" rx="8" fill="#475569" />
      <rect x="-30" y="-86" width="26" height="44" fill={color} />
      <rect x="20" y="-86" width="26" height="44" fill={color} />
      <line x1="-17" y1="-86" x2="-17" y2="-118" stroke="#1E293B" strokeWidth="6" />
      <line x1="33" y1="-86" x2="33" y2="-118" stroke="#1E293B" strokeWidth="6" />
      <circle cx="0" cy="-20" r="10" fill="#F59E0B" />
    </g>
  );
};

// Gelombang laut beranimasi — dipakai segmen 3, 20, 21, 23, 26.
const Sea: React.FC<{ y?: number; color?: string }> = ({ y = 520, color = "#2563EB" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <path d={`M 0 ${y} Q 200 ${y - 20 + Math.sin(f / 14) * 8} 400 ${y} T 800 ${y} T 1200 ${y} T 1600 ${y} L 1600 700 L 0 700 Z`} fill={color} />
      <path d={`M 0 ${y + 45} Q 200 ${y + 25 + Math.cos(f / 12) * 8} 400 ${y + 45} T 800 ${y + 45} T 1200 ${y + 45} T 1600 ${y + 45} L 1600 700 L 0 700 Z`} fill="#1D4ED8" opacity="0.85" />
    </g>
  );
};

// ---------- scenes (viewBox 0 0 1600 700) ----------
// Segmen 1/20/21 memakai footage (tanpa rect latar — footage jadi latar).

const Emu: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const run = ease(p);
  const x0 = 200 + run * 500;
  return (
    <g>
      {/* overlay gelap tipis agar motif terbaca di atas footage */}
      <rect x="0" y="0" width="1600" height="700" fill="#0B1026" opacity="0.18" />
      <Sun x={1350} y={110} r={40} />
      {/* kawanan emu berlari melintasi padang */}
      <EmuBird x={x0} y={430} s={1.15} />
      <EmuBird x={x0 - 260} y={480} s={0.9} />
      <EmuBird x={x0 - 520} y={440} s={0.75} />
      {/* garis gerak + debu */}
      <g stroke="#FDE68A" strokeWidth="5" strokeLinecap="round" opacity="0.8">
        <line x1={x0 - 120} y1={470} x2={x0 - 200} y2={470} />
        <line x1={x0 - 140} y1={500} x2={x0 - 240} y2={500} />
      </g>
      <g fill="#D9A066" opacity="0.7">
        {Array.from({ length: 5 }).map((_, i) => {
          const t = ((f / 46 + i * 0.2) % 1);
          return <circle key={i} cx={x0 - 180 - t * 160} cy={540 - t * 40} r={3 + t * 7} opacity={0.6 * (1 - t)} />;
        })}
      </g>
      {/* tentara + senapan mesin yang meleset */}
      <g transform={`translate(1250,${520 + Math.sin(f / 18) * 3})`}>
        <circle cx="0" cy="-40" r="15" fill="#F2C89B" />
        <path d="M -13 -52 L 13 -52 L 13 -46 L -13 -46 Z" fill="#365314" />
        <path d="M -20 0 Q -22 -32 0 -32 Q 22 -32 20 0 Z" fill="#365314" />
        <line x1="14" y1="-18" x2="52" y2="-34" stroke="#1F2937" strokeWidth="7" strokeLinecap="round" />
        <rect x="48" y="-40" width="34" height="12" rx="4" fill="#1F2937" />
        <g fill="#FDE047">
          {Array.from({ length: 3 }).map((_, i) => {
            const t = ((f / 12 + i * 0.33) % 1);
            return <circle key={i} cx={92 + t * 90} cy={-38 - t * 14} r={3.5} opacity={0.9 * (1 - t)} />;
          })}
        </g>
      </g>
      <Caption>EMU LEBIH CEPAT DARI PELURU</Caption>
    </g>
  );
};

const Bucket: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const swing = Math.sin(f / 24) * 4;
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#FDE68A" opacity="0.85" />
      <Sun x={220} y={110} r={44} />
      <Cloud x={1200} y={110} s={0.85} drift={21} />
      <Cloud x={420} y={90} s={0.6} drift={55} />
      {/* menara kota Italia */}
      <g fill="#B45309">
        <rect x="640" y="260" width="320" height="380" />
        <rect x="600" y="220" width="400" height="50" rx="8" />
        <rect x="690" y="180" width="70" height="60" />
        <rect x="840" y="180" width="70" height="60" />
      </g>
      <g fill="#7C2D12">
        <rect x="720" y="320" width="44" height="70" rx="20" />
        <rect x="840" y="320" width="44" height="70" rx="20" />
        <rect x="780" y="460" width="44" height="70" rx="20" />
      </g>
      {/* ember kayu di puncak menara — piala kemenangan */}
      <g transform={`translate(800,${150 + swing}) scale(1.45)`}>
        <path d="M -52 0 L 52 0 L 40 84 L -40 84 Z" fill="#8A5A33" />
        <path d="M -52 0 L 52 0 L 48 22 L -48 22 Z" fill="#A9713F" />
        <rect x="-54" y="26" width="108" height="10" fill="#5B3A1E" />
        <rect x="-50" y="58" width="100" height="10" fill="#5B3A1E" />
      </g>
      <FlagWave x={180} y={180} colors={["#16A34A", "#F8FAFC", "#DC2626"]} poleH={360} />
      <FlagWave x={1330} y={180} colors={["#DC2626", "#F8FAFC", "#16A34A"]} poleH={360} />
      <Crowd y={640} color="#7C2D12" n={7} x0={140} gap={150} />
      <Caption>SATU EMBER, 2.000 NYAWA</Caption>
    </g>
  );
};

const Zanzibar: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const flash = Math.abs(Math.sin(f / 7)) > 0.72;
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#0EA5E9" opacity="0.16" />
      <Sun x={1350} y={100} r={42} />
      <Cloud x={300} y={100} s={0.8} drift={15} />
      <Sea y={500} />
      {/* kapal perang Inggris menembak */}
      <Warship x={520} y={470} s={1.05} />
      <g fill="#FDE047" opacity={flash ? 1 : 0.25}>
        <circle cx="700" cy="420" r={flash ? 26 : 12} />
        <circle cx="700" cy="420" r={46} fill="none" stroke="#FDE047" strokeWidth="4" opacity={flash ? 0.8 : 0.2} />
      </g>
      {/* istana sultan di pantai — berasap */}
      <g transform="translate(1150,330)">
        <rect x="-110" y="40" width="220" height="150" fill="#FDE68A" />
        <path d="M -120 40 L 0 -40 L 120 40 Z" fill="#B45309" />
        <circle cx="0" cy="-58" r="14" fill="#FFD93B" />
        <rect x="-30" y="90" width="60" height="100" fill="#7C2D12" />
        <g fill="#94A3B8" opacity="0.75">
          {Array.from({ length: 4 }).map((_, i) => {
            const t = ((f / 60 + i * 0.25) % 1);
            return <circle key={i} cx={-60 + i * 40} cy={-60 - t * 130} r={10 + t * 16} opacity={0.7 * (1 - t)} />;
          })}
        </g>
      </g>
      {/* jam hitung mundur 38 menit */}
      <g transform="translate(800,250)">
        <circle cx="0" cy="0" r="86" fill="#0B1026" stroke="#38BDF8" strokeWidth="6" />
        <circle cx="0" cy="0" r="6" fill="#38BDF8" />
        <line x1="0" y1="0" x2="0" y2="-58" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" transform={`rotate(${((f / 2) % 360) * 0.2},0,0)`} />
        <line x1="0" y1="0" x2="44" y2="0" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
        <text x="0" y="120" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="24" fill="#FFFFFF" stroke="#0B1026" strokeWidth={5} paintOrder="stroke">
          38 MENIT
        </text>
      </g>
      <Caption>PERANG SELESAI SEBELUM MAKAN SIANG</Caption>
    </g>
  );
};

const Liechtenstein: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const march = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#BBF7D0" opacity="0.3" />
      <Sun x={220} y={110} r={44} />
      <Cloud x={1200} y={100} s={0.85} drift={31} />
      {/* pegunungan Alpen */}
      <polygon points="0,420 260,240 520,420" fill="#4E7A3A" />
      <polygon points="1080,420 1340,230 1600,420" fill="#4E7A3A" />
      <polygon points="220,268 260,240 300,268 280,280 240,280" fill="#FFFFFF" />
      <polygon points="1300,258 1340,230 1380,258 1360,270 1320,270" fill="#FFFFFF" />
      <rect x="0" y="420" width="1600" height="280" fill="#65A30D" opacity="0.55" />
      <FlowLine d="M 120 560 Q 500 500 800 560 T 1480 560" color="#FFFFFF" w={6} speed={1.6} />
      {/* barisan tentara berangkat 80 — pulang 81 (satu teman baru di ujung) */}
      <SoldierRow y={600} color="#1E3A5F" n={9} x0={180} gap={120} />
      <g transform={`translate(${1380 + Math.sin(f / 20) * 6},${600 + Math.abs(Math.sin(f / 8)) * -6})`}>
        <circle cx="0" cy="-52" r="15" fill="#F2C89B" />
        <path d="M -13 -64 L 13 -64 L 13 -58 L -13 -58 Z" fill="#DC2626" />
        <path d="M -20 0 Q -22 -34 0 -34 Q 22 -34 20 0 Z" fill="#DC2626" />
        <line x1="16" y1="-24" x2="34" y2="-44" stroke="#3F2A15" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* panah + hitungan 80 → 81 */}
      <g transform={`translate(800,${210 + Math.sin(f / 24) * 4})`}>
        <rect x="-150" y="-34" width="300" height="68" rx="16" fill="#0B1026" opacity="0.85" />
        <text x="0" y="12" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="34" fill="#34D399">
          80 → 81
        </text>
      </g>
      <Caption>PULANG PERANG MALAH BERTAMBAH</Caption>
    </g>
  );
};

const Pig: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const wiggle = Math.sin(f / 10) * 4;
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#BBF7D0" opacity="0.3" />
      <Sun x={1350} y={100} r={42} />
      <Cloud x={300} y={100} s={0.8} drift={17} />
      <polygon points="0,700 0,520 1600,520 1600,700" fill="#65A30D" opacity="0.6" />
      {/* ladang kentang */}
      {Array.from({ length: 10 }).map((_, i) => (
        <ellipse key={i} cx={140 + i * 150} cy={620 + (i % 2) * 24} rx="26" ry="12" fill="#92400E" opacity="0.8" />
      ))}
      {/* babi di tengah ladang */}
      <g transform={`translate(800,${480 + wiggle})`}>
        <ellipse cx="0" cy="0" rx="110" ry="72" fill="#F9A8D4" />
        <circle cx="96" cy="-18" r="44" fill="#F9A8D4" />
        <ellipse cx="128" cy="-14" rx="20" ry="15" fill="#F472B6" />
        <circle cx="122" cy="-18" r="3.4" fill="#7C2D12" />
        <circle cx="134" cy="-18" r="3.4" fill="#7C2D12" />
        <path d="M 62 -52 Q 72 -72 86 -56" stroke="#F472B6" strokeWidth="10" fill="none" strokeLinecap="round" />
        <path d="M 108 -58 Q 116 -76 128 -60" stroke="#F472B6" strokeWidth="10" fill="none" strokeLinecap="round" />
        <circle cx="98" cy="-34" r="5" fill="#1F2937" />
        <path d="M -100 10 Q -128 -6 -120 26 Q -104 30 -100 10 Z" fill="#F472B6" />
        <line x1="-60" y1="66" x2="-60" y2="96" stroke="#F472B6" strokeWidth="12" strokeLinecap="round" />
        <line x1="60" y1="66" x2="60" y2="96" stroke="#F472B6" strokeWidth="12" strokeLinecap="round" />
      </g>
      {/* dua kubu berhadapan */}
      <FlagWave x={200} y={200} colors={["#EF4444", "#F8FAFC", "#2563EB"]} poleH={300} />
      <FlagWave x={1300} y={200} colors={["#DC2626", "#F8FAFC", "#1D4ED8"]} poleH={300} />
      <SoldierRow y={600} color="#1E3A5F" n={3} x0={330} gap={110} march={false} />
      <SoldierRow y={600} color="#7C2D12" n={3} x0={1150} gap={110} march={false} />
      <Caption>BABI 10 DOLAR VS DUA NEGARA</Caption>
    </g>
  );
};

const Hans: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const swap = Math.sin(f / 40) > 0;
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#E0F2FE" opacity="0.5" />
      <Cloud x={300} y={100} s={0.9} drift={11} />
      <Cloud x={1250} y={130} s={0.7} drift={47} />
      {/* laut es + pulau kecil */}
      <path d="M 0 520 Q 400 490 800 520 T 1600 520 L 1600 700 L 0 700 Z" fill="#7DD3FC" />
      <path d="M 0 570 Q 400 545 800 570 T 1600 570 L 1600 700 L 0 700 Z" fill="#38BDF8" opacity="0.8" />
      <path d="M 560 520 L 700 380 L 900 380 L 1040 520 Z" fill="#F1F5F9" />
      <path d="M 700 380 L 800 300 L 900 380 Z" fill="#FFFFFF" />
      {/* bendera bergantian + botol */}
      <g opacity={swap ? 1 : 0.25}>
        <FlagWave x={700} y={240} w={110} h={66} colors={["#DC2626", "#F8FAFC"]} poleH={150} />
      </g>
      <g opacity={swap ? 0.25 : 1}>
        <FlagWave x={880} y={240} w={110} h={66} colors={["#DC2626", "#F8FAFC"]} poleH={150} />
      </g>
      <g transform={`translate(760,${470 + Math.sin(f / 18) * 3})`}>
        <rect x="-14" y="-46" width="28" height="60" rx="8" fill="#92400E" />
        <rect x="-10" y="-60" width="20" height="16" rx="4" fill="#78350F" />
        <rect x="-8" y="-30" width="16" height="22" fill="#FDE68A" />
      </g>
      <g transform={`translate(860,${470 + Math.cos(f / 18) * 3})`}>
        <rect x="-14" y="-46" width="28" height="60" rx="8" fill="#166534" />
        <rect x="-10" y="-60" width="20" height="16" rx="4" fill="#14532D" />
        <rect x="-8" y="-30" width="16" height="22" fill="#FDE68A" />
      </g>
      {/* burung laut terbang */}
      <Dove x={300} y={200} s={0.9} drift={7} />
      <Dove x={1300} y={170} s={0.8} drift={29} />
      <Caption>PERANG BOTOL PALING SOPAN</Caption>
    </g>
  );
};

const LosAngeles: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const flash = Math.abs(Math.sin(f / 6)) > 0.7;
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#1E1B4B" />
      <Stars n={40} seed={11} />
      {/* lampu sorot menyapu langit */}
      {[-1, 0, 1].map((k) => {
        const ang = Math.sin(f / 30 + k * 1.5) * 26;
        return (
          <g key={k} transform={`translate(${500 + k * 300},640) rotate(${ang})`}>
            <path d="M -30 0 L 30 0 L 150 -480 L -150 -480 Z" fill="#FEF9C3" opacity="0.28" />
            <rect x="-34" y="-14" width="68" height="26" rx="8" fill="#475569" />
            <circle cx="0" cy="0" r="16" fill="#FEF9C3" opacity={flash ? 1 : 0.6} />
          </g>
        );
      })}
      {/* meriam anti-pesawat menembak langit kosong */}
      {[420, 800, 1180].map((x, i) => (
        <g key={i} transform={`translate(${x},600) rotate(${-38 + Math.sin(f / 12 + i) * 6})`}>
          <rect x="-12" y="-120" width="24" height="130" rx="8" fill="#334155" />
          <circle cx="0" cy="0" r="20" fill="#475569" />
          <g fill="#FDE047" opacity={flash ? 1 : 0.15}>
            <circle cx="0" cy="-140" r="16" />
            <circle cx="0" cy="-140" r="30" fill="none" stroke="#FDE047" strokeWidth="3" />
          </g>
        </g>
      ))}
      {/* siluet kota */}
      <g fill="#0F172A">
        <rect x="80" y="520" width="90" height="120" />
        <rect x="200" y="480" width="70" height="160" />
        <rect x="1330" y="500" width="90" height="140" />
        <rect x="1450" y="470" width="70" height="170" />
      </g>
      <g fill="#FDE047" opacity="0.8">
        {Array.from({ length: 8 }).map((_, i) => (
          <circle key={i} cx={110 + (i * 173) % 1400} cy={520 + (i % 3) * 18} r="3" />
        ))}
      </g>
      <Caption>RIBUAN PELURU, MUSUH: NOL</Caption>
    </g>
  );
};

const Wojtek: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const lift = Math.sin(f / 16) * 8;
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#FEF3C7" opacity="0.35" />
      <Sun x={1350} y={100} r={42} />
      <Cloud x={300} y={100} s={0.85} drift={19} />
      {/* bukit + pohon pinus */}
      <polygon points="0,420 300,300 560,420" fill="#4E7A3A" />
      <polygon points="1040,420 1340,290 1600,420" fill="#4E7A3A" />
      <polygon points="0,700 0,560 1600,560 1600,700" fill="#65A30D" opacity="0.6" />
      {/* beruang Wojtek mengangkat peti amunisi */}
      <g transform={`translate(800,${470 + lift * 0.4})`}>
        <ellipse cx="0" cy="120" rx="90" ry="12" fill="#111827" opacity="0.25" />
        {/* kaki belakang */}
        <ellipse cx="-42" cy="86" rx="26" ry="34" fill="#6B4A2F" />
        <ellipse cx="42" cy="86" rx="26" ry="34" fill="#6B4A2F" />
        {/* badan */}
        <ellipse cx="0" cy="10" rx="86" ry="96" fill="#7C5A3A" />
        {/* lengan memegang peti */}
        <ellipse cx="-72" cy="-30" rx="22" ry="52" fill="#6B4A2F" transform="rotate(28 -72 -30)" />
        <ellipse cx="72" cy="-30" rx="22" ry="52" fill="#6B4A2F" transform="rotate(-28 72 -30)" />
        {/* kepala + moncong */}
        <circle cx="0" cy="-108" r="46" fill="#7C5A3A" />
        <circle cx="-30" cy="-148" r="16" fill="#6B4A2F" />
        <circle cx="30" cy="-148" r="16" fill="#6B4A2F" />
        <ellipse cx="0" cy="-92" rx="26" ry="18" fill="#D9A066" />
        <circle cx="0" cy="-100" r="9" fill="#1F2937" />
        <circle cx="-18" cy="-118" r="4" fill="#1F2937" />
        <circle cx="18" cy="-118" r="4" fill="#1F2937" />
        {/* topi tentara */}
        <path d="M -46 -132 Q 0 -168 46 -132 L 40 -118 L -40 -118 Z" fill="#365314" />
        {/* peti amunisi */}
        <g transform={`translate(0,${-40 + lift})`}>
          <rect x="-70" y="-26" width="140" height="52" rx="6" fill="#92400E" stroke="#78350F" strokeWidth="4" />
          <text x="0" y="8" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="22" fill="#FDE68A">
            AMUNISI
          </text>
        </g>
      </g>
      {/* tentara Polandia di samping */}
      <SoldierRow y={600} color="#365314" n={3} x0={220} gap={120} march={false} />
      <SoldierRow y={600} color="#365314" n={3} x0={1180} gap={120} march={false} />
      <Caption>BERUANG BERPANGKAT KOPRAL</Caption>
    </g>
  );
};

const GhostArmy: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const inflate = 0.85 + ease(p) * 0.15;
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#E2E8F0" opacity="0.5" />
      <Cloud x={300} y={110} s={0.9} drift={13} />
      <Cloud x={1250} y={90} s={0.7} drift={41} />
      <polygon points="0,700 0,540 1600,540 1600,700" fill="#94A3B8" opacity="0.5" />
      {/* tank balon karet ditiup */}
      <g transform={`translate(800,${440 + Math.sin(f / 20) * 4}) scale(${inflate})`}>
        <ellipse cx="0" cy="60" rx="220" ry="26" fill="#111827" opacity="0.2" />
        <rect x="-190" y="-40" width="380" height="80" rx="40" fill="#64748B" />
        <rect x="-120" y="-110" width="150" height="70" rx="20" fill="#475569" />
        <line x1="30" y1="-80" x2="180" y2="-95" stroke="#334155" strokeWidth="14" strokeLinecap="round" />
        <circle cx="-150" cy="50" r="22" fill="#334155" />
        <circle cx="-90" cy="50" r="22" fill="#334155" />
        <circle cx="-30" cy="50" r="22" fill="#334155" />
        <circle cx="30" cy="50" r="22" fill="#334155" />
        <circle cx="90" cy="50" r="22" fill="#334155" />
        <circle cx="150" cy="50" r="22" fill="#334155" />
        {/* selang pompa */}
        <path d="M -190 0 Q -280 40 -300 110" stroke="#1F2937" strokeWidth="6" fill="none" />
        <circle cx="-300" cy="118" r="14" fill="#DC2626" />
      </g>
      {/* pengeras suara raksasa */}
      <g transform={`translate(280,${420 + Math.sin(f / 14) * 4})`}>
        <rect x="-16" y="-90" width="32" height="180" fill="#475569" />
        <path d="M 10 -70 L 110 -110 L 110 -10 L 10 -40 Z" fill="#94A3B8" />
        <g stroke="#F59E0B" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.9">
          <path d={`M 130 -90 Q ${160 + Math.sin(f / 5) * 8} -60 130 -30`} />
          <path d={`M 150 -110 Q ${190 + Math.sin(f / 5) * 8} -60 150 -10`} />
        </g>
      </g>
      <g transform={`translate(1320,${420 + Math.cos(f / 14) * 4})`}>
        <rect x="-16" y="-90" width="32" height="180" fill="#475569" />
        <path d="M -10 -70 L -110 -110 L -110 -10 L -10 -40 Z" fill="#94A3B8" />
      </g>
      {/* garis suara mengalir */}
      <FlowLine d="M 420 380 Q 700 320 1180 380" color="#F59E0B" w={6} speed={3} />
      <Caption>TANK KARET, SUARA REKAMAN</Caption>
    </g>
  );
};

const Gunnerside: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const ski = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#E0F2FE" />
      <Cloud x={300} y={100} s={0.9} drift={23} />
      <Cloud x={1250} y={130} s={0.7} drift={51} />
      {/* pegunungan salju */}
      <polygon points="0,420 320,220 640,420" fill="#FFFFFF" />
      <polygon points="960,420 1300,200 1600,420" fill="#FFFFFF" />
      <polygon points="0,700 0,520 1600,520 1600,700" fill="#F1F5F9" />
      {/* pabrik air berat di lembah */}
      <g transform="translate(1150,430)">
        <rect x="-130" y="-40" width="260" height="140" fill="#475569" />
        <rect x="-90" y="-110" width="60" height="80" fill="#334155" />
        <rect x="30" y="-110" width="60" height="80" fill="#334155" />
        <g fill="#FDE047" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 8))}>
          {Array.from({ length: 6 }).map((_, i) => (
            <circle key={i} cx={-100 + (i % 3) * 90} cy={20 + Math.floor(i / 3) * 40} r={5} />
          ))}
        </g>
        {/* ledakan */}
        <g transform="translate(0,-120)">
          <circle cx="0" cy="0" r={26 + Math.sin(f / 6) * 8} fill="#F97316" />
          <circle cx="0" cy="0" r={46 + Math.sin(f / 6) * 10} fill="#FDE047" opacity="0.7" />
        </g>
      </g>
      {/* 9 komando ski meluncur */}
      {Array.from({ length: 3 }).map((_, i) => {
        const x = 220 + i * 180 + ski * 200;
        const y = 560 + (i % 2) * 30 + Math.abs(Math.sin(f / 7 + i)) * -6;
        return (
          <g key={i} transform={`translate(${x},${y})`}>
            <line x1="-40" y1="18" x2="50" y2="18" stroke="#7C2D12" strokeWidth="6" strokeLinecap="round" />
            <circle cx="0" cy="-34" r="13" fill="#F2C89B" />
            <path d="M -12 -44 L 12 -44 L 12 -38 L -12 -38 Z" fill="#F8FAFC" />
            <path d="M -18 0 Q -20 -26 0 -26 Q 20 -26 18 0 Z" fill="#F8FAFC" />
            <line x1="14" y1="-16" x2="34" y2="4" stroke="#3F2A15" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      })}
      {/* salju berjatuhan */}
      <g fill="#FFFFFF">
        {Array.from({ length: 14 }).map((_, i) => {
          const t = ((f / 70 + i * 0.07) % 1);
          return <circle key={i} cx={(i * 127) % 1600} cy={t * 520} r={3 + (i % 3)} opacity={0.9 * (1 - t * 0.5)} />;
        })}
      </g>
      <Caption>9 ORANG DENGAN SKI VS BOM ATOM</Caption>
    </g>
  );
};

const MadJack: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const charge = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#DCFCE7" opacity="0.4" />
      <Sun x={220} y={110} r={44} />
      <Cloud x={1250} y={100} s={0.8} drift={33} />
      <polygon points="0,700 0,540 1600,540 1600,700" fill="#65A30D" opacity="0.55" />
      {/* Mad Jack menyerbu: pedang terangkat, busur di punggung */}
      <g transform={`translate(${560 + charge * 320},${480 + Math.abs(Math.sin(f / 7)) * -8})`}>
        <ellipse cx="0" cy="110" rx="70" ry="10" fill="#111827" opacity="0.25" />
        <line x1="-30" y1="60" x2="-44" y2="104" stroke="#1F2937" strokeWidth="9" strokeLinecap="round" />
        <line x1="30" y1="60" x2="44" y2="104" stroke="#1F2937" strokeWidth="9" strokeLinecap="round" />
        <path d="M -26 0 Q -28 -46 0 -46 Q 28 -46 26 0 Z" fill="#365314" />
        <circle cx="0" cy="-66" r="20" fill="#F2C89B" />
        <path d="M -20 -80 L 20 -80 L 16 -70 L -16 -70 Z" fill="#365314" />
        {/* pedang terangkat */}
        <g transform={`rotate(${-32 + Math.sin(f / 6) * 8},34,-30)`}>
          <line x1="34" y1="-30" x2="34" y2="-150" stroke="#CBD5E1" strokeWidth="9" strokeLinecap="round" />
          <line x1="18" y1="-34" x2="50" y2="-34" stroke="#B45309" strokeWidth="8" strokeLinecap="round" />
        </g>
        {/* busur di punggung */}
        <path d="M -34 -40 Q -70 -10 -34 30" stroke="#7C2D12" strokeWidth="7" fill="none" />
        <line x1="-34" y1="-40" x2="-34" y2="30" stroke="#E2E8F0" strokeWidth="2" />
        {/* seruling di tangan kiri */}
        <line x1="-30" y1="-10" x2="-66" y2="6" stroke="#B45309" strokeWidth="6" strokeLinecap="round" />
      </g>
      {/* anak panah melayang */}
      <g stroke="#7C2D12" strokeWidth="5" strokeLinecap="round">
        {Array.from({ length: 3 }).map((_, i) => {
          const t = ((f / 30 + i * 0.33) % 1);
          const x = 900 + t * 420;
          return <line key={i} x1={x} y1={380 + i * 40 - t * 30} x2={x + 44} y2={380 + i * 40 - t * 30} opacity={0.9 * (1 - t * 0.5)} />;
        })}
      </g>
      {/* tentara musuh menyerah */}
      <g transform="translate(1420,560)">
        <circle cx="0" cy="-40" r="14" fill="#F2C89B" />
        <path d="M -18 0 Q -20 -30 0 -30 Q 20 -30 18 0 Z" fill="#475569" />
        <line x1="-14" y1="-22" x2="-34" y2="-58" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
        <line x1="14" y1="-22" x2="34" y2="-58" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
      </g>
      <Caption>PEDANG + BUSUR DI ERA SENAPAN</Caption>
    </g>
  );
};

const EnglishCivil: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const crack = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#EDE9FE" opacity="0.5" />
      <Sun x={1350} y={100} r={42} color="#F59E0B" />
      <Cloud x={300} y={100} s={0.85} drift={27} />
      {/* gedung parlemen */}
      <g fill="#7C3AED">
        <rect x="560" y="360" width="480" height="280" />
        <rect x="620" y="260" width="80" height="380" />
        <rect x="900" y="260" width="80" height="380" />
        <path d="M 620 260 L 660 200 L 700 260 Z" />
        <path d="M 900 260 L 940 200 L 980 260 Z" />
      </g>
      <g fill="#4C1D95">
        <rect x="700" y="420" width="46" height="80" rx="22" />
        <rect x="860" y="420" width="46" height="80" rx="22" />
        <rect x="780" y="420" width="46" height="80" rx="22" />
      </g>
      {/* mahkota retak jatuh */}
      <g transform={`translate(800,${180 + crack * 260}) rotate(${crack * 24})`}>
        <path d="M -90 0 L -70 -70 L -35 -20 L 0 -80 L 35 -20 L 70 -70 L 90 0 Z" fill="#FACC15" stroke="#B45309" strokeWidth="4" />
        <circle cx="-35" cy="-28" r="7" fill="#DC2626" />
        <circle cx="0" cy="-44" r="7" fill="#2563EB" />
        <circle cx="35" cy="-28" r="7" fill="#16A34A" />
        <path d="M 0 -80 L -20 10 M 0 -80 L 20 10" stroke="#7C2D12" strokeWidth="4" />
      </g>
      {/* dua kubu berhadapan */}
      <SoldierRow y={600} color="#7C3AED" n={4} x0={140} gap={120} march={false} />
      <SoldierRow y={600} color="#1E3A5F" n={4} x0={1150} gap={120} march={false} />
      <Caption>RAJA DIADILI RAKYATNYA SENDIRI</Caption>
    </g>
  );
};

const Agincourt: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#CBD5E1" opacity="0.5" />
      {/* hujan deras */}
      <g stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" opacity="0.8">
        {Array.from({ length: 16 }).map((_, i) => {
          const t = ((f / 22 + i * 0.06) % 1);
          const x = (i * 101) % 1600;
          return <line key={i} x1={x} y1={t * 520} x2={x - 14} y2={t * 520 + 34} />;
        })}
      </g>
      {/* lumpur */}
      <path d="M 0 520 Q 400 490 800 520 T 1600 520 L 1600 700 L 0 700 Z" fill="#92400E" />
      <path d="M 0 580 Q 400 555 800 580 T 1600 580 L 1600 700 L 0 700 Z" fill="#78350F" opacity="0.85" />
      {/* pemanah longbow Inggris */}
      {Array.from({ length: 4 }).map((_, i) => {
        const x = 240 + i * 130;
        const pull = Math.sin(f / 10 + i) * 6;
        return (
          <g key={i} transform={`translate(${x},${540 + Math.sin(f / 16 + i) * 3})`}>
            <circle cx="0" cy="-46" r="13" fill="#F2C89B" />
            <path d="M -12 -56 L 12 -56 L 12 -50 L -12 -50 Z" fill="#166534" />
            <path d="M -18 0 Q -20 -30 0 -30 Q 20 -30 18 0 Z" fill="#166534" />
            <path d={`M 0 -70 Q ${26 + pull} -30 0 10`} stroke="#7C2D12" strokeWidth="6" fill="none" />
            <line x1="0" y1="-70" x2="0" y2="10" stroke="#E2E8F0" strokeWidth="2" />
          </g>
        );
      })}
      {/* hujan anak panah */}
      <g stroke="#3F2A15" strokeWidth="4" strokeLinecap="round" opacity="0.9">
        {Array.from({ length: 7 }).map((_, i) => {
          const t = ((f / 26 + i * 0.14) % 1);
          const x = 700 + t * 700;
          return <line key={i} x1={x} y1={180 + t * 300} x2={x + 26} y2={180 + t * 300 + 10} />;
        })}
      </g>
      {/* ksatria Prancis tenggelam di lumpur */}
      {Array.from({ length: 3 }).map((_, i) => {
        const x = 1150 + i * 140;
        const sink = 10 + Math.sin(f / 18 + i) * 5;
        return (
          <g key={i} transform={`translate(${x},${560 + sink})`}>
            <ellipse cx="0" cy="30" rx="60" ry="16" fill="#78350F" />
            <circle cx="0" cy="-20" r="18" fill="#94A3B8" />
            <path d="M -22 -34 L 0 -66 L 22 -34 Z" fill="#CBD5E1" />
            <rect x="-26" y="-6" width="52" height="34" rx="8" fill="#94A3B8" />
          </g>
        );
      })}
      <Caption>LUMPUR MENGALAHKAN BAJU ZIRAH</Caption>
    </g>
  );
};

const Malta: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const siege = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#FEF3C7" opacity="0.4" />
      <Sun x={220} y={110} r={44} />
      <Cloud x={1250} y={100} s={0.8} drift={37} />
      <Sea y={560} />
      {/* benteng batu Malta */}
      <g fill="#D6A15C">
        <rect x="600" y="280" width="400" height="280" />
        <rect x="560" y="200" width="90" height="360" />
        <rect x="950" y="200" width="90" height="360" />
        <path d="M 560 200 L 605 150 L 650 200 Z" />
        <path d="M 950 200 L 995 150 L 1040 200 Z" />
      </g>
      <g fill="#8A5A33">
        <rect x="700" y="340" width="40" height="60" rx="18" />
        <rect x="860" y="340" width="40" height="60" rx="18" />
        <rect x="780" y="440" width="40" height="60" rx="18" />
      </g>
      {/* bendera kesatria */}
      <g transform="translate(800,150)">
        <line x1="0" y1="0" x2="0" y2="130" stroke="#8A6A42" strokeWidth="6" />
        <path d={`M 0 4 Q 50 ${-4 + Math.sin(f / 9) * 5} 100 4 L 100 44 Q 50 36 0 44 Z`} fill="#F8FAFC" />
        <path d="M 50 10 L 56 22 L 68 22 L 58 30 L 62 42 L 50 34 L 38 42 L 42 30 L 32 22 L 44 22 Z" fill="#DC2626" />
      </g>
      {/* armada Ottoman mendekat */}
      <Warship x={300 - siege * 60} y={600} s={0.8} color="#7C2D12" />
      <Warship x={1350 + siege * 60} y={620} s={0.7} color="#7C2D12" />
      {/* bola meriam */}
      <g fill="#1F2937">
        {Array.from({ length: 3 }).map((_, i) => {
          const t = ((f / 40 + i * 0.33) % 1);
          return <circle key={i} cx={380 + t * 420} cy={420 - Math.sin(t * Math.PI) * 140} r={9} opacity={0.9 * (1 - t)} />;
        })}
      </g>
      <Caption>700 VS 40.000 — BENTENG TAK JATUH</Caption>
    </g>
  );
};

const HundredYears: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const grow = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#FEF3C7" opacity="0.3" />
      <Sun x={1350} y={100} r={42} />
      <Cloud x={300} y={100} s={0.85} drift={19} />
      {/* garis waktu 1337 → 1453 */}
      <g>
        <rect x="180" y="380" width="1240" height="22" rx="11" fill="#78350F" />
        <rect x="180" y="380" width={1240 * grow} height="22" rx="11" fill="#F59E0B" />
        {[
          { x: 180, y: 300, label: "1337", sub: "PERANG DIMULAI" },
          { x: 560, y: 300, label: "1415", sub: "AGINCOURT" },
          { x: 940, y: 300, label: "1429", sub: "JOAN OF ARC" },
          { x: 1420, y: 300, label: "1453", sub: "PERANG BERAKHIR" },
        ].map((m, i) => (
          <g key={i} transform={`translate(${m.x},${m.y})`}>
            <circle cx="0" cy="90" r="16" fill="#F59E0B" stroke="#78350F" strokeWidth="4" />
            <text x="0" y="0" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="34" fill="#78350F">
              {m.label}
            </text>
            <text x="0" y="34" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="20" fill="#92400E">
              {m.sub}
            </text>
          </g>
        ))}
      </g>
      {/* dua mahkota di ujung garis waktu */}
      <g transform={`translate(240,${520 + Math.sin(f / 20) * 4})`}>
        <path d="M -60 0 L -45 -46 L -18 -12 L 0 -54 L 18 -12 L 45 -46 L 60 0 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="3" />
      </g>
      <g transform={`translate(1360,${520 + Math.cos(f / 20) * 4})`}>
        <path d="M -60 0 L -45 -46 L -18 -12 L 0 -54 L 18 -12 L 45 -46 L 60 0 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3" />
      </g>
      {/* pedang bersilangan di tengah */}
      <g transform={`translate(800,560) rotate(${Math.sin(f / 24) * 3})`}>
        <line x1="-70" y1="-50" x2="70" y2="50" stroke="#CBD5E1" strokeWidth="9" strokeLinecap="round" />
        <line x1="70" y1="-50" x2="-70" y2="50" stroke="#CBD5E1" strokeWidth="9" strokeLinecap="round" />
        <line x1="-70" y1="-50" x2="-88" y2="-62" stroke="#B45309" strokeWidth="9" strokeLinecap="round" />
        <line x1="70" y1="-50" x2="88" y2="-62" stroke="#B45309" strokeWidth="9" strokeLinecap="round" />
      </g>
      <Caption>116 TAHUN, 5 RAJA VS 5 RAJA</Caption>
    </g>
  );
};

const Alexander: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const expand = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#FEF9C3" opacity="0.4" />
      <Sun x={1350} y={100} r={42} />
      <Cloud x={300} y={100} s={0.8} drift={25} />
      {/* peta imperium membesar — daratan bergerigi ala peta kuno */}
      <g transform={`translate(800,360) scale(${0.7 + expand * 0.5})`}>
        <path d="M -300 -40 L -220 -115 L -120 -130 L -40 -95 L 60 -140 L 180 -105 L 260 -55 L 235 25 L 180 95 L 60 120 L -80 105 L -200 75 L -300 15 Z" fill="#EAB308" opacity="0.9" />
        <path d="M -210 -20 L -140 -70 L -40 -55 L 50 -85 L 150 -50 L 180 10 L 120 60 L 0 75 L -120 50 L -190 10 Z" fill="#F59E0B" />
        <ellipse cx="0" cy="0" rx="290" ry="130" fill="none" stroke="#92400E" strokeWidth="4" strokeDasharray="18 12" opacity="0.6" />
        {/* penanda Mesir & India */}
        <circle cx="-240" cy="-10" r="12" fill="#7C2D12" stroke="#FFF" strokeWidth="3" />
        <circle cx="210" cy="30" r="12" fill="#7C2D12" stroke="#FFF" strokeWidth="3" />
      </g>
      <text x="560" y="300" fontFamily={FONT} fontWeight={700} fontSize={26} fill="#7C2D12">MESIR</text>
      <text x="1040" y="440" fontFamily={FONT} fontWeight={700} fontSize={26} fill="#7C2D12">INDIA</text>
      {/* raja muda di garis depan — besar & jelas */}
      <g transform={`translate(800,${500 + Math.abs(Math.sin(f / 8)) * -6}) scale(2.1)`}>
        <circle cx="0" cy="-40" r="16" fill="#F2C89B" />
        <path d="M -18 -54 L 18 -54 L 16 -46 L -16 -46 Z" fill="#EAB308" />
        <path d="M -22 0 Q -24 -32 0 -32 Q 24 -32 22 0 Z" fill="#92400E" />
        <g transform={`rotate(${-24 + Math.sin(f / 6) * 6},30,-24)`}>
          <line x1="30" y1="-24" x2="30" y2="-120" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
          <line x1="16" y1="-28" x2="44" y2="-28" stroke="#B45309" strokeWidth="7" strokeLinecap="round" />
        </g>
      </g>
      {/* panah arah penaklukan */}
      <FlowLine d="M 300 300 Q 600 180 800 300 T 1300 340" color="#B45309" w={7} speed={2.6} />
      <Caption>DARI MESIR SAMPAI INDIA — UMUR 33</Caption>
    </g>
  );
};

const Hannibal: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const climb = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#DBEAFE" />
      <Cloud x={300} y={90} s={0.9} drift={15} />
      <Cloud x={1250} y={120} s={0.7} drift={43} />
      {/* Alpen bersalju */}
      <polygon points="0,460 300,220 600,460" fill="#FFFFFF" />
      <polygon points="500,460 850,180 1200,460" fill="#E2E8F0" />
      <polygon points="1000,460 1350,240 1600,460" fill="#FFFFFF" />
      <polygon points="0,700 0,560 1600,560 1600,700" fill="#F1F5F9" />
      {/* gajah perang melintasi salju */}
      <g transform={`translate(${420 + climb * 420},${480 + Math.abs(Math.sin(f / 9)) * -5})`}>
        <ellipse cx="0" cy="90" rx="110" ry="12" fill="#1E293B" opacity="0.2" />
        {/* badan + kaki */}
        <ellipse cx="0" cy="0" rx="120" ry="80" fill="#64748B" />
        <line x1="-70" y1="60" x2="-70" y2="100" stroke="#475569" strokeWidth="16" strokeLinecap="round" />
        <line x1="70" y1="60" x2="70" y2="100" stroke="#475569" strokeWidth="16" strokeLinecap="round" />
        {/* kepala + belalai */}
        <circle cx="118" cy="-30" r="52" fill="#64748B" />
        <path d={`M 150 -10 Q 178 ${20 + Math.sin(f / 8) * 10} 158 62`} stroke="#64748B" strokeWidth="24" fill="none" strokeLinecap="round" />
        {/* telinga */}
        <ellipse cx="96" cy="-44" rx="30" ry="38" fill="#475569" transform="rotate(-18 96 -44)" />
        {/* gading */}
        <path d="M 158 -6 Q 190 6 196 30" stroke="#F8FAFC" strokeWidth="9" fill="none" strokeLinecap="round" />
        {/* mata */}
        <circle cx="132" cy="-44" r="6" fill="#1F2937" />
        {/* menara perang di punggung */}
        <rect x="-60" y="-130" width="120" height="70" rx="10" fill="#7C2D12" />
        <line x1="-60" y1="-130" x2="-60" y2="-160" stroke="#7C2D12" strokeWidth="6" />
        <circle cx="-60" cy="-166" r="7" fill="#DC2626" />
      </g>
      {/* salju berjatuhan */}
      <g fill="#FFFFFF">
        {Array.from({ length: 12 }).map((_, i) => {
          const t = ((f / 60 + i * 0.08) % 1);
          return <circle key={i} cx={(i * 137) % 1600} cy={t * 500} r={3 + (i % 3)} opacity={0.9} />;
        })}
      </g>
      <Caption>37 GAJAH MELINTASI ALPEN</Caption>
    </g>
  );
};

const Spartacus: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const rise = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#FEE2E2" opacity="0.45" />
      <Sun x={220} y={110} r={44} color="#F97316" />
      <Cloud x={1250} y={100} s={0.8} drift={29} />
      {/* arena Roma */}
      <g fill="#B45309">
        <ellipse cx="800" cy="560" rx="640" ry="110" />
        <ellipse cx="800" cy="540" rx="520" ry="80" fill="#D6A15C" />
      </g>
      {/* gladiator mematahkan rantai */}
      <g transform={`translate(800,${480 + Math.abs(Math.sin(f / 9)) * -6}) scale(${0.9 + rise * 0.2})`}>
        <ellipse cx="0" cy="110" rx="80" ry="10" fill="#111827" opacity="0.25" />
        <line x1="-28" y1="60" x2="-36" y2="106" stroke="#7C2D12" strokeWidth="10" strokeLinecap="round" />
        <line x1="28" y1="60" x2="36" y2="106" stroke="#7C2D12" strokeWidth="10" strokeLinecap="round" />
        <path d="M -30 0 Q -32 -48 0 -48 Q 32 -48 30 0 Z" fill="#92400E" />
        <circle cx="0" cy="-68" r="20" fill="#F2C89B" />
        <path d="M -20 -82 L 20 -82 L 16 -72 L -16 -72 Z" fill="#64748B" />
        {/* rantai putus */}
        <g stroke="#475569" strokeWidth="7" fill="none" strokeLinecap="round">
          <path d={`M -70 -20 Q -90 -40 -70 -60`} strokeDasharray="10 6" />
          <path d={`M 70 -20 Q 90 -40 70 -60`} strokeDasharray="10 6" />
        </g>
        <circle cx="-70" cy="-60" r="8" fill="#475569" />
        <circle cx="70" cy="-60" r="8" fill="#475569" />
        {/* pedang terangkat */}
        <g transform={`rotate(${-28 + Math.sin(f / 6) * 8},36,-30)`}>
          <line x1="36" y1="-30" x2="36" y2="-130" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
          <line x1="22" y1="-34" x2="50" y2="-34" stroke="#B45309" strokeWidth="7" strokeLinecap="round" />
        </g>
      </g>
      {/* pasukan budak bangkit */}
      <Crowd y={640} color="#7C2D12" n={8} x0={140} gap={160} />
      <Caption>70 GLADIATOR JADI 120.000 PASUKAN</Caption>
    </g>
  );
};

const Opium: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const sail = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#CCFBF1" opacity="0.45" />
      <Sun x={220} y={110} r={44} />
      <Cloud x={1250} y={100} s={0.8} drift={21} />
      <Sea y={500} />
      {/* kapal uap Inggris */}
      <g transform={`translate(${480 + sail * 260},470)`}>
        <Warship x={0} y={0} s={0.95} color="#1F2937" />
        <g>
          <rect x="-40" y="-150" width="26" height="70" fill="#374151" />
          <g fill="#94A3B8" opacity="0.8">
            {Array.from({ length: 3 }).map((_, i) => {
              const t = ((f / 50 + i * 0.33) % 1);
              return <circle key={i} cx={-27 + (i % 2) * 14} cy={-160 - t * 90} r={8 + t * 14} opacity={0.7 * (1 - t)} />;
            })}
          </g>
        </g>
      </g>
      {/* jung Tiongkok */}
      <g transform={`translate(${1180 - sail * 120},${500 + Math.sin(f / 20) * 4})`}>
        <path d="M -130 10 L 130 10 L 100 60 L -100 60 Z" fill="#92400E" />
        <line x1="0" y1="0" x2="0" y2="-130" stroke="#78350F" strokeWidth="7" />
        <path d="M 0 -130 L 90 -70 L 0 -50 Z" fill="#DC2626" />
        <path d="M 0 -130 L -80 -70 L 0 -50 Z" fill="#F59E0B" />
      </g>
      {/* peti candu mengapung */}
      {Array.from({ length: 3 }).map((_, i) => (
        <g key={i} transform={`translate(${700 + i * 90},${560 + Math.sin(f / 14 + i * 2) * 5})`}>
          <rect x="-26" y="-16" width="52" height="32" rx="5" fill="#78350F" stroke="#451A03" strokeWidth="3" />
          <text x="0" y="6" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="13" fill="#FDE68A">
            CANDU
          </text>
        </g>
      ))}
      <Caption>400 JUTA JIWA KALAH TEKNOLOGI</Caption>
    </g>
  );
};

const Midway: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#0B1026" opacity="0.22" />
      <Sun x={1350} y={100} r={40} />
      {/* pesawat pembom menukik */}
      {Array.from({ length: 3 }).map((_, i) => {
        const t = ((f / 34 + i * 0.33) % 1);
        const x = 300 + t * 900;
        const y = 160 + t * 260;
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${20 + t * 30})`} opacity={0.95 - t * 0.3}>
            <ellipse cx="0" cy="0" rx="46" ry="12" fill="#1F2937" />
            <path d="M -6 -8 L -40 -34 L -28 -2 Z" fill="#374151" />
            <path d="M -6 8 L -40 34 L -28 2 Z" fill="#374151" />
            <circle cx="38" cy="0" r="7" fill="#F59E0B" />
          </g>
        );
      })}
      {/* kapal induk terbakar di laut */}
      <g transform={`translate(800,${520 + Math.sin(f / 22) * 3})`}>
        <path d="M -240 10 L 240 10 L 200 60 L -200 60 Z" fill="#334155" />
        <rect x="-60" y="-50" width="120" height="60" rx="8" fill="#475569" />
        <g>
          <circle cx="-40" cy="-80" r={22 + Math.sin(f / 6) * 6} fill="#F97316" />
          <circle cx="-40" cy="-80" r={40 + Math.sin(f / 6) * 8} fill="#FDE047" opacity="0.6" />
          <circle cx="60" cy="-70" r={16 + Math.cos(f / 7) * 5} fill="#EF4444" />
        </g>
        <g fill="#94A3B8" opacity="0.75">
          {Array.from({ length: 4 }).map((_, i) => {
            const t = ((f / 55 + i * 0.25) % 1);
            return <circle key={i} cx={-40 + i * 30} cy={-110 - t * 120} r={10 + t * 16} opacity={0.7 * (1 - t)} />;
          })}
        </g>
      </g>
      <Sea y={580} color="#1E40AF" />
      <Caption>4 KAPAL INDUK TENGGELAM SEHARI</Caption>
    </g>
  );
};

const DDay: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const land = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#0B1026" opacity="0.2" />
      <Sun x={1350} y={100} r={40} />
      <Cloud x={300} y={100} s={0.85} drift={19} />
      {/* armada kapal pendarat */}
      {Array.from({ length: 3 }).map((_, i) => {
        const x = 300 + i * 420 + land * 120;
        return (
          <g key={i} transform={`translate(${x},${500 + Math.sin(f / 20 + i) * 4})`}>
            <path d="M -110 0 L 110 0 L 80 44 L -80 44 Z" fill="#475569" />
            <rect x="-70" y="-40" width="140" height="40" rx="6" fill="#334155" />
            <SoldierRow y={10} color="#1E3A5F" n={3} x0={-70} gap={70} march={false} />
          </g>
        );
      })}
      <Sea y={540} color="#64748B" />
      {/* pantai Normandia + tentara mendarat */}
      <path d="M 0 640 Q 800 600 1600 640 L 1600 700 L 0 700 Z" fill="#D6A15C" />
      <SoldierRow y={660} color="#365314" n={7} x0={200} gap={180} />
      {/* pesawat di langit */}
      <g fill="#1F2937" opacity="0.85">
        {Array.from({ length: 4 }).map((_, i) => {
          const x = ((f * 2 + i * 400) % 1800) - 100;
          return (
            <g key={i} transform={`translate(${x},${170 + (i % 2) * 40})`}>
              <ellipse cx="0" cy="0" rx="34" ry="9" />
              <path d="M -4 -6 L -30 -24 L -22 -2 Z" />
            </g>
          );
        })}
      </g>
      <Caption>156.000 TENTARA DALAM SATU PAGI</Caption>
    </g>
  );
};

const Korea: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.abs(Math.sin(f / 20));
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#DCFCE7" opacity="0.35" />
      <Sun x={220} y={110} r={44} />
      <Cloud x={1250} y={100} s={0.8} drift={31} />
      <polygon points="0,700 0,520 1600,520 1600,700" fill="#65A30D" opacity="0.5" />
      {/* garis DMZ — zona demiliterisasi 4 km */}
      <g>
        <rect x="770" y="180" width="60" height="380" fill="#F59E0B" opacity={0.35 + pulse * 0.4} />
        <line x1="800" y1="180" x2="800" y2="560" stroke="#DC2626" strokeWidth="6" strokeDasharray="20 12" />
        {[240, 320, 400, 480].map((y) => (
          <g key={y}>
            <line x1="780" y1={y} x2="820" y2={y} stroke="#DC2626" strokeWidth="4" />
            <circle cx="800" cy={y} r="8" fill="#DC2626" />
          </g>
        ))}
      </g>
      {/* dua Korea berhadapan */}
      <g transform="translate(480,420)">
        <FlagWave x={-60} y={0} w={130} h={80} colors={["#F8FAFC", "#2563EB", "#DC2626"]} poleH={220} />
        <text x="0" y="-30" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="24" fill="#FFFFFF" stroke="#0B1026" strokeWidth={5} paintOrder="stroke">
          SELATAN
        </text>
      </g>
      <g transform="translate(1120,420)">
        <FlagWave x={-60} y={0} w={130} h={80} colors={["#DC2626", "#2563EB"]} poleH={220} />
        <text x="0" y="-30" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="24" fill="#FFFFFF" stroke="#0B1026" strokeWidth={5} paintOrder="stroke">
          UTARA
        </text>
      </g>
      <SoldierRow y={640} color="#1E3A5F" n={3} x0={300} gap={120} march={false} />
      <SoldierRow y={640} color="#7C2D12" n={3} x0={1130} gap={120} march={false} />
      <Caption>GENCATAN SENJATA, BUKAN DAMAI</Caption>
    </g>
  );
};

const Cuba: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const count = 13 - Math.floor(ease(p) * 12);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#1E1B4B" opacity="0.9" />
      <Stars n={30} seed={21} />
      {/* pulau Kuba + rudal */}
      <path d="M 500 560 Q 800 500 1100 560 L 1100 700 L 500 700 Z" fill="#16A34A" />
      {[-1, 0, 1].map((k) => (
        <g key={k} transform={`translate(${800 + k * 130},${470 + Math.sin(f / 16 + k) * 4})`}>
          <rect x="-14" y="-120" width="28" height="130" rx="14" fill="#E2E8F0" />
          <path d="M -14 -120 Q 0 -160 14 -120 Z" fill="#DC2626" />
          <circle cx="0" cy="-80" r="8" fill="#DC2626" />
          <g fill="#F97316" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 5 + k))}>
            <path d="M -10 10 L 0 44 L 10 10 Z" />
          </g>
        </g>
      ))}
      {/* kapal blokade Amerika */}
      <Warship x={380} y={600} s={0.75} color="#1E3A5F" />
      <Warship x={1240} y={620} s={0.7} color="#1E3A5F" />
      <Sea y={580} color="#1E40AF" />
      {/* hitung mundur 13 hari */}
      <g transform="translate(800,240)">
        <circle cx="0" cy="0" r="80" fill="#0B1026" stroke="#EF4444" strokeWidth="6" />
        <text x="0" y="14" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="52" fill="#EF4444">
          {count}
        </text>
        <text x="0" y="118" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="22" fill="#FFFFFF" stroke="#0B1026" strokeWidth={5} paintOrder="stroke">
          HARI MENUJU KIAMAT
        </text>
      </g>
      <Caption>145 KM DARI FLORIDA</Caption>
    </g>
  );
};

const Arkhipov: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const depth = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#082F49" />
      {/* gelembung naik */}
      <g fill="#BAE6FD" opacity="0.7">
        {Array.from({ length: 10 }).map((_, i) => {
          const t = ((f / 60 + i * 0.1) % 1);
          return <circle key={i} cx={200 + (i * 137) % 1200} cy={560 - t * 380} r={3 + t * 7} opacity={0.8 * (1 - t)} />;
        })}
      </g>
      {/* kapal selam B-59 */}
      <g transform={`translate(800,${360 + depth * 40 + Math.sin(f / 24) * 4})`}>
        <ellipse cx="0" cy="0" rx="300" ry="62" fill="#475569" />
        <rect x="-40" y="-104" width="80" height="52" rx="10" fill="#334155" />
        <path d="M 300 -6 Q 350 0 300 14 Q 320 0 300 -6 Z" fill="#334155" />
        <circle cx="180" cy="-14" r="9" fill="#FDE047" />
        <circle cx="120" cy="-14" r="9" fill="#FDE047" />
        <circle cx="60" cy="-14" r="9" fill="#FDE047" />
        {/* torpedo — TIDAK diluncurkan */}
        <g transform="translate(330,20)">
          <rect x="0" y="-10" width="90" height="20" rx="10" fill="#DC2626" opacity={0.55 + 0.45 * Math.abs(Math.sin(f / 12))} />
          <path d="M 90 -10 L 112 0 L 90 10 Z" fill="#991B1B" />
        </g>
      </g>
      {/* tiga perwira — satu menolak */}
      <g transform="translate(800,600)">
        {[-1, 0, 1].map((k) => (
          <g key={k} transform={`translate(${k * 130},0)`}>
            <circle cx="0" cy="-36" r="15" fill="#F2C89B" />
            <path d="M -12 -48 L 12 -48 L 12 -42 L -12 -42 Z" fill="#1E3A5F" />
            <path d="M -20 0 Q -22 -30 0 -30 Q 22 -30 20 0 Z" fill="#1E3A5F" />
            {k === 0 ? (
              <g stroke="#DC2626" strokeWidth="6" strokeLinecap="round">
                <line x1="-12" y1="-24" x2="12" y2="-4" />
                <line x1="12" y1="-24" x2="-12" y2="-4" />
              </g>
            ) : (
              <circle cx="0" cy="-14" r="6" fill="#22C55E" />
            )}
          </g>
        ))}
        <text x="0" y="46" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="22" fill="#FFFFFF" stroke="#0B1026" strokeWidth={5} paintOrder="stroke">
          2 SETUJU — 1 MENOLAK
        </text>
      </g>
      <Caption>SATU SUARA MENYELAMATKAN DUNIA</Caption>
    </g>
  );
};

const Petrov: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const blip = Math.abs(Math.sin(f / 9)) > 0.6;
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#052E16" />
      {/* ruang kontrol */}
      <g fill="#14532D">
        <rect x="80" y="440" width="1440" height="220" rx="16" />
        <rect x="120" y="400" width="1360" height="60" rx="10" fill="#166534" />
      </g>
      {/* layar radar besar */}
      <g transform="translate(800,300)">
        <circle cx="0" cy="0" r="150" fill="#022C22" stroke="#22C55E" strokeWidth="5" />
        <circle cx="0" cy="0" r="100" fill="none" stroke="#22C55E" strokeWidth="2" opacity="0.6" />
        <circle cx="0" cy="0" r="50" fill="none" stroke="#22C55E" strokeWidth="2" opacity="0.6" />
        <line x1="-150" y1="0" x2="150" y2="0" stroke="#22C55E" strokeWidth="2" opacity="0.5" />
        <line x1="0" y1="-150" x2="0" y2="150" stroke="#22C55E" strokeWidth="2" opacity="0.5" />
        <g transform={`rotate(${(f * 2.4) % 360},0,0)`}>
          <line x1="0" y1="0" x2="0" y2="-148" stroke="#4ADE80" strokeWidth="4" />
        </g>
        {/* 5 titik rudal palsu berkedip */}
        {Array.from({ length: 5 }).map((_, i) => {
          const ang = (i / 5) * Math.PI * 2 + 0.5;
          return <circle key={i} cx={Math.cos(ang) * 95} cy={Math.sin(ang) * 95} r={blip ? 11 : 6} fill="#EF4444" opacity={blip ? 1 : 0.5} />;
        })}
      </g>
      {/* tombol merah — TIDAK ditekan */}
      <g transform={`translate(1350,${520 + Math.sin(f / 18) * 3})`}>
        <rect x="-70" y="-40" width="140" height="80" rx="12" fill="#1F2937" />
        <circle cx="0" cy="0" r="26" fill="#DC2626" />
        <circle cx="0" cy="0" r="14" fill="#EF4444" />
        <text x="0" y="66" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="18" fill="#FFFFFF" stroke="#0B1026" strokeWidth={4} paintOrder="stroke">
          JANGAN DITEKAN
        </text>
      </g>
      {/* Petrov menatap layar */}
      <g transform={`translate(280,${520 + Math.sin(f / 20) * 3})`}>
        <circle cx="0" cy="-40" r="16" fill="#F2C89B" />
        <path d="M -20 0 Q -22 -32 0 -32 Q 22 -32 20 0 Z" fill="#14532D" />
        <circle cx="-6" cy="-42" r="2.6" fill="#1F2937" />
        <circle cx="8" cy="-42" r="2.6" fill="#1F2937" />
      </g>
      <Caption>5 RUDAL — TERNYATA PANTULAN MATAHARI</Caption>
    </g>
  );
};

const Falkland: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const sail = ease(p);
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#BAE6FD" opacity="0.35" />
      <Sun x={220} y={110} r={44} />
      <Cloud x={1200} y={100} s={0.85} drift={23} />
      <Sea y={520} />
      {/* armada berlayar 13.000 km */}
      <Warship x={400 + sail * 500} y={520} s={1.0} color="#1E3A5F" />
      <Warship x={900 + sail * 300} y={560} s={0.8} color="#334155" />
      {/* garis rute di peta laut */}
      <FlowLine d="M 180 220 Q 500 160 800 220 T 1420 220" color="#DC2626" w={6} speed={2.4} dash="30 18" />
      {/* kepulauan Falkland */}
      <g transform="translate(1350,300)">
        <ellipse cx="0" cy="0" rx="110" ry="46" fill="#16A34A" />
        <ellipse cx="-90" cy="20" rx="60" ry="30" fill="#15803D" />
        <ellipse cx="90" cy="24" rx="50" ry="26" fill="#15803D" />
        <FlagWave x={-10} y={-110} w={90} h={54} colors={["#DC2626", "#F8FAFC", "#2563EB"]} poleH={120} />
      </g>
      {/* burung laut */}
      <Dove x={300} y={180} s={0.9} drift={11} />
      <Dove x={700} y={150} s={0.7} drift={33} />
      <Caption>13.000 KM UNTUK 1.800 PENDUDUK</Caption>
    </g>
  );
};

const Gurkha: React.FC<{ p: number; a: string }> = ({ p }) => {
  const f = useCurrentFrame();
  const salute = Math.sin(f / 14) * 4;
  return (
    <g>
      <rect x="0" y="0" width="1600" height="700" fill="#DBEAFE" />
      <Sun x={1350} y={100} r={42} />
      <Cloud x={300} y={100} s={0.85} drift={17} />
      {/* Himalaya */}
      <polygon points="0,460 320,200 640,460" fill="#FFFFFF" />
      <polygon points="520,460 880,160 1240,460" fill="#E2E8F0" />
      <polygon points="1040,460 1380,220 1600,460" fill="#FFFFFF" />
      <polygon points="0,700 0,560 1600,560 1600,700" fill="#65A30D" opacity="0.5" />
      {/* prajurit Gurkha + kukri */}
      <g transform={`translate(800,${520 + Math.abs(Math.sin(f / 8)) * -6})`}>
        <ellipse cx="0" cy="110" rx="76" ry="10" fill="#111827" opacity="0.25" />
        <line x1="-28" y1="0" x2="-36" y2="104" stroke="#1F2937" strokeWidth="9" strokeLinecap="round" />
        <line x1="28" y1="0" x2="36" y2="104" stroke="#1F2937" strokeWidth="9" strokeLinecap="round" />
        <path d="M -26 0 Q -28 -46 0 -46 Q 28 -46 26 0 Z" fill="#166534" />
        <circle cx="0" cy="-66" r="20" fill="#8D5A2B" />
        {/* topi khas Gurkha */}
        <path d="M -22 -78 L 22 -78 L 18 -66 L -18 -66 Z" fill="#166534" />
        <path d="M -22 -78 Q 0 -96 22 -78" stroke="#166534" strokeWidth="8" fill="none" />
        {/* kukri terangkat */}
        <g transform={`translate(40,-20) rotate(${-30 + salute})`}>
          <path d="M 0 0 Q 34 -14 52 -52 Q 60 -70 44 -74 Q 22 -60 -6 -30 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="3" />
          <rect x="-12" y="-4" width="18" height="12" rx="4" fill="#78350F" />
        </g>
        {/* medali */}
        <circle cx="0" cy="-6" r="9" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
      </g>
      {/* barisan Gurkha */}
      <SoldierRow y={640} color="#166534" n={4} x0={160} gap={120} march={false} />
      <SoldierRow y={640} color="#166534" n={4} x0={1150} gap={120} march={false} />
      <Caption>ELITE NEPAL, BERTUGAS SEJAK 1815</Caption>
    </g>
  );
};

// ---------- switch ----------

export const SceneVisual: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short"; progress: number; shot: number }> = ({ cfg, layout, progress, shot }) => {
  const frame = useCurrentFrame();
  const prog = clamp(progress);
  const t = cfg.template;
  let scene: React.ReactNode = null;
  switch (t) {
    case "emu": scene = <Emu p={prog} a={cfg.accent} />; break;
    case "bucket": scene = <Bucket p={prog} a={cfg.accent} />; break;
    case "zanzibar": scene = <Zanzibar p={prog} a={cfg.accent} />; break;
    case "liechtenstein": scene = <Liechtenstein p={prog} a={cfg.accent} />; break;
    case "pig": scene = <Pig p={prog} a={cfg.accent} />; break;
    case "hans": scene = <Hans p={prog} a={cfg.accent} />; break;
    case "losangeles": scene = <LosAngeles p={prog} a={cfg.accent} />; break;
    case "wojtek": scene = <Wojtek p={prog} a={cfg.accent} />; break;
    case "ghostarmy": scene = <GhostArmy p={prog} a={cfg.accent} />; break;
    case "gunnerside": scene = <Gunnerside p={prog} a={cfg.accent} />; break;
    case "madjack": scene = <MadJack p={prog} a={cfg.accent} />; break;
    case "englishcivil": scene = <EnglishCivil p={prog} a={cfg.accent} />; break;
    case "agincourt": scene = <Agincourt p={prog} a={cfg.accent} />; break;
    case "malta": scene = <Malta p={prog} a={cfg.accent} />; break;
    case "hundredyears": scene = <HundredYears p={prog} a={cfg.accent} />; break;
    case "alexander": scene = <Alexander p={prog} a={cfg.accent} />; break;
    case "hannibal": scene = <Hannibal p={prog} a={cfg.accent} />; break;
    case "spartacus": scene = <Spartacus p={prog} a={cfg.accent} />; break;
    case "opium": scene = <Opium p={prog} a={cfg.accent} />; break;
    case "midway": scene = <Midway p={prog} a={cfg.accent} />; break;
    case "dday": scene = <DDay p={prog} a={cfg.accent} />; break;
    case "korea": scene = <Korea p={prog} a={cfg.accent} />; break;
    case "cuba": scene = <Cuba p={prog} a={cfg.accent} />; break;
    case "arkhipov": scene = <Arkhipov p={prog} a={cfg.accent} />; break;
    case "petrov": scene = <Petrov p={prog} a={cfg.accent} />; break;
    case "falkland": scene = <Falkland p={prog} a={cfg.accent} />; break;
    case "gurkha": scene = <Gurkha p={prog} a={cfg.accent} />; break;
    default: scene = <Emu p={prog} a={cfg.accent} />;
  }
  const long = layout === "long";
  const [fx, fy] = cfg.focus;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: long ? 96 : 210,
        height: long ? 700 : 1420,
      }}
    >
      {cfg.footage ? (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <OffthreadVideo src={staticFile(cfg.footage)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ) : null}
      <svg viewBox="0 0 1600 700" width="100%" height="100%" preserveAspectRatio={long ? "xMidYMid meet" : "xMidYMid slice"} style={{ position: "absolute", inset: 0 }}>
        {scene}
        {shot === 2 && (
          <g>
            <circle cx={fx} cy={fy} r="150" fill="none" stroke={cfg.accent} strokeWidth="5" strokeDasharray="20 14" opacity="0.75" transform={`rotate(${frame * 0.75},${fx},${fy})`} />
            <circle cx={fx} cy={fy} r="118" fill="none" stroke={cfg.accent} strokeWidth="3" opacity="0.4" />
          </g>
        )}
      </svg>
    </div>
  );
};

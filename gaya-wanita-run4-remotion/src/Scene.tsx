import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT } from "./fonts";
import type { SegCfg, Pose } from "./config";

// 100% motion grafis ILUSTRATIF — Gaya Wanita run4. Every segment is an animated
// illustrative scene (design space 1000x620) matching its narration: one main
// object per scene, slow zoom, close-up highlight, progressive build-up.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (p: number, a: number, b: number) => interpolate(p, [a, b], [0, 1], clamp);
const rnd = (i: number, s: number) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const fmtID = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const Headline: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [4, 18], [0, 1], clamp);
  const y = interpolate(frame, [4, 18], [-14, 0], clamp);
  return (
    <div style={{ position: "absolute", top: layout === "long" ? 40 : 96, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: layout === "long" ? 33 : 42, letterSpacing: 2.5, color: "#FFF7ED", textShadow: "0 3px 14px rgba(0,0,0,.65)", textAlign: "center", padding: "0 70px" }}>
        {cfg.headline}
      </div>
      <div style={{ marginTop: 12, width: 120, height: 5, borderRadius: 3, background: cfg.accent }} />
    </div>
  );
};

export const StatChip: React.FC<{ cfg: SegCfg; layout: "long" | "short" }> = ({ cfg, layout }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [10, 26], [0, 1], clamp);
  const big = cfg.big;
  const progress = 0; // count-up handled below via frame-based hook in ChipInner
  void progress;
  return (
    <div style={{ position: "absolute", left: layout === "long" ? 56 : 58, ...(layout === "long" ? { top: 694 } : { top: 1660 }), opacity: o }}>
      <div style={{ background: "rgba(20,6,24,.72)", border: `2px solid ${cfg.accent}`, borderRadius: 18, padding: layout === "long" ? "14px 26px" : "18px 30px", backdropFilter: "blur(2px)" }}>
        <ChipValue big={big} accent={cfg.accent} layout={layout} />
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: layout === "long" ? 19 : 24, letterSpacing: 1.6, color: "#FDE68A", marginTop: 4 }}>
          {big.label}
        </div>
      </div>
    </div>
  );
};

const ChipValue: React.FC<{ big: SegCfg["big"]; accent: string; layout: "long" | "short" }> = ({ big, accent, layout }) => {
  const frame = useCurrentFrame();
  const fs = layout === "long" ? 54 : 66;
  if (big.kind === "count") {
    const v = interpolate(frame, [12, 70], [0, big.value], clamp);
    return (
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: fs, color: accent, lineHeight: 1 }}>
        {fmtID(v)}{big.suffix}
      </div>
    );
  }
  const s = interpolate(frame, [12, 30], [0.85, 1], clamp);
  return (
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: fs, color: accent, lineHeight: 1, transform: `scale(${s})`, transformOrigin: "left center" }}>
      {big.text}
    </div>
  );
};

// ---------- scene building blocks ----------
const SkinBand: React.FC<{ y: number; h?: number; tone?: string }> = ({ y, h = 90, tone = "#FDBA74" }) => (
  <g>
    <rect x={90} y={y} width={820} height={h} rx={26} fill={tone} opacity={0.9} />
    <rect x={90} y={y} width={820} height={h} rx={26} fill="none" stroke="#FFF7ED" strokeOpacity={0.35} strokeWidth={3} />
  </g>
);


// ---------- karakter animasi pendamping "Mira" ----------
// ATURAN EDIT BARU user 2026-12-07 22:46 WIB: karakter animasi yang BERGERAK +
// BEREAKSI menemani narasi (bukan stiker diam). Mira digambar SVG dan dianimasikan
// per frame (berjalan, angkat beban, meregang, menunjuk, mengangguk, satu kaki,
// bersorak). Pojok kanan bawah ruang desain, kecil, tidak menutupi objek utama
// dan tidak masuk zona subtitle.
const Mira: React.FC<{ pose: Pose; frame: number; accent: string }> = ({ pose, frame, accent }) => {
  const bob = Math.sin(frame / 9) * 3;
  const nod = pose === "nod" || pose === "point" ? Math.sin(frame / 11) * 7 : 0;
  const swing = Math.sin(frame / 7) * 13;
  const armSwing = Math.sin(frame / 7) * 11;
  const liftY = pose === "lift" ? -12 + Math.sin(frame / 10) * 9 : 0;
  const cheerY = pose === "cheer" ? Math.abs(Math.sin(frame / 8)) * -9 : 0;
  const wob = pose === "balance" ? Math.sin(frame / 12) * 5 : 0;
  const lean = pose === "stretch" ? 7 : 0;
  // kaki: [x1,y1,x2,y2] kiri & kanan
  let legL: [number, number] = [-11, 168];
  let legR: [number, number] = [11, 168];
  if (pose === "walk") { legL = [-11 + swing * 0.5, 168]; legR = [11 - swing * 0.5, 168]; }
  if (pose === "balance") { legR = [26, 132]; }
  // tangan: [x,y] kiri & kanan
  let handL: [number, number] = [-24, 84];
  let handR: [number, number] = [24, 84];
  if (pose === "walk") { handL = [-26, 78 + armSwing * 0.5]; handR = [26, 78 - armSwing * 0.5]; }
  if (pose === "lift") { handL = [-30, -4 + liftY]; handR = [30, -4 + liftY]; }
  if (pose === "stretch") { handL = [-36, -18]; handR = [30, 68]; }
  if (pose === "point") { handR = [-82, 28]; handL = [-22, 82]; }
  if (pose === "cheer") { handL = [-36, -20 + cheerY]; handR = [36, -20 + cheerY]; }
  if (pose === "balance") { handL = [-54, 44]; handR = [54, 44]; }
  return (
    <g transform={"translate(862 " + (392 + bob + cheerY) + ") rotate(" + (lean + wob) + " 0 90)"}>
      <line x1={-8} y1={92} x2={legL[0]} y2={legL[1]} stroke="#FDBA74" strokeWidth={11} strokeLinecap="round" />
      <line x1={8} y1={92} x2={legR[0]} y2={legR[1]} stroke="#FDBA74" strokeWidth={11} strokeLinecap="round" />
      <circle cx={legL[0]} cy={legL[1]} r={7} fill="#FFF7ED" />
      <circle cx={legR[0]} cy={legL[1] === 132 ? 168 : legR[1]} r={7} fill="#FFF7ED" />
      <path d="M -20 40 L 20 40 L 27 96 L -27 96 Z" fill={accent} stroke="#FFF7ED" strokeWidth={3} />
      <line x1={-20} y1={66} x2={20} y2={66} stroke="#FFF7ED" strokeWidth={3} opacity={0.6} />
      <line x1={-14} y1={44} x2={handL[0]} y2={handL[1]} stroke="#FDBA74" strokeWidth={10} strokeLinecap="round" />
      <line x1={14} y1={44} x2={handR[0]} y2={handR[1]} stroke="#FDBA74" strokeWidth={10} strokeLinecap="round" />
      <circle cx={handL[0]} cy={handL[1]} r={6} fill="#FDBA74" />
      <circle cx={handR[0]} cy={handR[1]} r={6} fill="#FDBA74" />
      {pose === "lift" && (
        <g transform={"translate(0 " + (-14 + liftY) + ")"}>
          <rect x={-46} y={-5} width={92} height={9} rx={4} fill="#FFF7ED" />
          <circle cx={-48} cy={0} r={10} fill={accent} stroke="#FFF7ED" strokeWidth={3} />
          <circle cx={48} cy={0} r={10} fill={accent} stroke="#FFF7ED" strokeWidth={3} />
        </g>
      )}
      <g transform={"rotate(" + nod + " 0 8)"}>
        <circle cx={0} cy={8} r={22} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={2} />
        <path d="M -22 6 Q -22 -22 0 -22 Q 22 -22 22 6 L 14 -2 Q 0 -15 -14 -2 Z" fill="#78350F" />
        <circle cx={0} cy={-24} r={9} fill="#78350F" />
        <circle cx={-8} cy={7} r={2.6} fill="#1C0A00" />
        <circle cx={8} cy={7} r={2.6} fill="#1C0A00" />
        <path d="M -7 15 Q 0 21 7 15" fill="none" stroke="#7C2D12" strokeWidth={2.5} strokeLinecap="round" />
      </g>
    </g>
  );
};

const Particles: React.FC<{ n: number; color: string; frame: number; area?: number }> = ({ n, color, frame, area = 620 }) => (
  <g fill={color}>
    {Array.from({ length: n }).map((_, i) => {
      const x = 60 + rnd(i, 1) * 880;
      const sp = 0.25 + rnd(i, 2) * 0.7;
      const y = ((rnd(i, 3) * area + frame * sp) % area) + 10;
      const r = 2.5 + rnd(i, 4) * 4.5;
      return <circle key={i} cx={x + Math.sin(frame / 28 + i) * 9} cy={y} r={r} opacity={0.16 + rnd(i, 5) * 0.3} />;
    })}
  </g>
);

// ---------- templates ----------
const T: Record<string, React.FC<{ cfg: SegCfg; p: number; frame: number }>> = {
  layers: ({ p, cfg }) => (
    <g>
      {[0, 1, 2].map((i) => {
        const tones = ["#FDBA74", "#F472B6", "#C4B5FD"];
        const yy = 150 + i * 120;
        const slide = ease(p, i * 0.14, i * 0.14 + 0.4);
        return (
          <g key={i} transform={`translate(${(1 - slide) * (i % 2 ? 260 : -260)} 0)`} opacity={slide}>
            <rect x={180} y={yy} width={640} height={i === 0 ? 74 : 96} rx={22} fill={tones[i]} opacity={0.92} />
            {Array.from({ length: 7 }).map((_, j) => (
              <circle key={j} cx={250 + j * 88} cy={yy + (i === 0 ? 37 : 48)} r={i === 0 ? 13 : 19} fill="#FFF7ED" opacity={0.35} />
            ))}
          </g>
        );
      })}
      <path d="M880 470 L880 250" stroke={cfg.accent} strokeWidth={7} strokeLinecap="round" strokeDasharray="4 16" opacity={0.9} />
      <path d="M862 268 L880 240 L898 268" fill="none" stroke={cfg.accent} strokeWidth={7} strokeLinecap="round" />
      <text x={500} y={105} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#FFF7ED">OTOT BEKERJA 24 JAM</text>
    </g>
  ),
  cycle: ({ p, cfg, frame }) => {
    const day = Math.floor(ease(p, 0.05, 0.95) * 28);
    return (
      <g>
        <g transform={`rotate(${frame * 0.35} 500 320)`}>
          {[0, 90, 180, 270].map((a) => (
            <path key={a} d="M500 130 A190 190 0 0 1 690 320" fill="none" stroke={cfg.accent} strokeWidth={17} strokeLinecap="round" transform={`rotate(${a} 500 320)`} opacity={0.9} />
          ))}
          {[0, 90, 180, 270].map((a) => (
            <path key={a} d="M672 292 L700 326 L656 330" fill="none" stroke="#FFF7ED" strokeWidth={9} strokeLinecap="round" transform={`rotate(${a} 500 320)`} />
          ))}
        </g>
        <circle cx={500} cy={320} r={118} fill="rgba(20,6,24,.8)" stroke={cfg.accent} strokeWidth={4} />
        <text x={500} y={318} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={74} fill={cfg.accent}>{day}</text>
        <text x={500} y={368} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">HARI</text>
        <circle cx={500} cy={130} r={17} fill="#FDBA74" />
        <circle cx={690} cy={320} r={17} fill="#F472B6" />
        <circle cx={500} cy={510} r={17} fill="#C4B5FD" />
        <circle cx={310} cy={320} r={17} fill="#6EE7B7" />
      </g>
    );
  },
  shed: ({ p, cfg, frame }) => (
    <g>
      {Array.from({ length: 46 }).map((_, i) => {
        const x = 110 + rnd(i, 7) * 780;
        const sp = 60 + rnd(i, 8) * 150;
        const y = 60 + ((rnd(i, 9) * 500 + frame * sp * 0.016 + p * 130) % 470);
        return <circle key={i} cx={x + Math.sin(frame / 22 + i * 1.7) * 13} cy={y} r={4 + rnd(i, 10) * 6} fill={cfg.accent} opacity={0.35 + rnd(i, 11) * 0.5} />;
      })}
      <path d={`M120 560 Q500 ${560 - ease(p, 0.2, 1) * 55} 880 560 L880 590 L120 590 Z`} fill={cfg.accent} opacity={0.3} />
      <SkinBand y={70} h={44} />
      <text x={500} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#FFF7ED">SEL MATI LEPAS SETIAP MENIT</text>
    </g>
  ),
  graph: ({ p, cfg }) => {
    const draw = ease(p, 0.08, 0.8);
    return (
      <g>
        <path d="M170 90 L170 510 L880 510" stroke="#FFF7ED" strokeWidth={4} fill="none" opacity={0.6} />
        <path d="M170 150 C360 165 520 250 690 380 C760 435 820 470 870 485" fill="none" stroke={cfg.accent} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        {[0, 1, 2, 3, 4].map((i) => {
          const pts: [number, number][] = [[170, 150], [345, 172], [520, 252], [690, 380], [870, 485]];
          const o = ease(p, 0.1 + i * 0.16, 0.26 + i * 0.16);
          return <circle key={i} cx={pts[i][0]} cy={pts[i][1]} r={13} fill="#FFF7ED" opacity={o} stroke={cfg.accent} strokeWidth={5} />;
        })}
        <text x={170} y={548} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={25} fill="#FFF7ED">USIA 25</text>
        <text x={870} y={548} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={25} fill="#FFF7ED">USIA 45+</text>
        <text x={235} y={120} fontFamily={FONT} fontWeight={700} fontSize={27} fill={cfg.accent}>KOLAGEN</text>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${300 + i * 190} ${205 + i * 55} l16 -22 l16 22 l16 -22 l16 22`} fill="none" stroke="#FDE68A" strokeWidth={6} strokeLinecap="round" opacity={1 - p * 0.55} transform={`translate(0 ${p * i * 9})`} />
        ))}
      </g>
    );
  },
  sun: ({ p, cfg, frame }) => (
    <g>
      <g transform={`rotate(${frame * 0.25} 760 170)`}>
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1={760} y1={52} x2={760} y2={16} stroke="#FCD34D" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 30} 760 170)`} />
        ))}
      </g>
      <circle cx={760} cy={170} r={82} fill="#FCD34D" />
      <circle cx={760} cy={170} r={82} fill="none" stroke="#FFF7ED" strokeWidth={4} opacity={0.5} />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={700 - i * 60} y1={270} x2={560 - i * 70} y2={430} stroke="#FCD34D" strokeWidth={7} strokeLinecap="round" opacity={0.35 + 0.4 * Math.abs(Math.sin(frame / 16 + i))} />
      ))}
      <SkinBand y={440} h={96} />
      <path d={`M250 470 l26 26 l-20 22 M470 458 l24 30 l-18 20 M690 466 l26 26 l-22 24`} stroke="#7C2D12" strokeWidth={6} fill="none" strokeLinecap="round" opacity={ease(p, 0.35, 0.9)} />
      <text x={300} y={180} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={cfg.accent}>MOOD</text>
      <text x={300} y={228} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={25} fill="#FFF7ED">gerak melepaskan zat penenang</text>
    </g>
  ),
  bars: ({ p, cfg }) => (
    <g>
      {[{ l: "SPF 30", v: 97, y: 205 }, { l: "SPF 50", v: 98, y: 360 }].map((r, i) => {
        const w = ease(p, 0.1 + i * 0.2, 0.6 + i * 0.2) * (r.v / 100) * 560;
        const num = Math.round(ease(p, 0.1 + i * 0.2, 0.6 + i * 0.2) * r.v);
        return (
          <g key={r.l}>
            <text x={150} y={r.y - 22} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#FFF7ED">{r.l}</text>
            <rect x={150} y={r.y} width={560} height={64} rx={16} fill="#FFF7ED" opacity={0.14} />
            <rect x={150} y={r.y} width={w} height={64} rx={16} fill={cfg.accent} />
            <text x={740} y={r.y + 45} fontFamily={FONT} fontWeight={800} fontSize={44} fill={cfg.accent}>{num}%</text>
          </g>
        );
      })}
      <text x={430} y={530} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#FDE68A">beda cuma 1% — takaran jauh lebih penting</text>
    </g>
  ),
  measure: ({ p, cfg, frame }) => (
    <g>
      <rect x={430} y={90} width={150} height={430} rx={70} fill="#FDBA74" />
      <line x1={430} y1={233} x2={580} y2={233} stroke="#7C2D12" strokeWidth={5} opacity={0.55} />
      <line x1={430} y1={376} x2={580} y2={376} stroke="#7C2D12" strokeWidth={5} opacity={0.55} />
      {[0, 1].map((i) => {
        const on = ease(p, 0.15 + i * 0.3, 0.45 + i * 0.3);
        return <ellipse key={i} cx={505} cy={162 + i * 143} rx={52 * on + 1} ry={30 * on + 1} fill="#FFF7ED" opacity={0.95} />;
      })}
      <rect x={648} y={110} width={16} height={390} fill="#FFF7ED" opacity={0.5} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1={648} y1={110 + i * 65} x2={i % 2 ? 682 : 700} y2={110 + i * 65} stroke="#FFF7ED" strokeWidth={4} opacity={0.6} />
      ))}
      <text x={300} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill={cfg.accent} transform={`rotate(-90 300 300)`}>DUA RUAS JARI</text>
      <circle cx={505} cy={90} r={10 + 4 * Math.sin(frame / 9)} fill={cfg.accent} />
    </g>
  ),
  steam: ({ p, cfg, frame }) => (
    <g>
      <path d="M150 70 h210 v44 h-210 Z" fill="#E7E5E4" />
      {Array.from({ length: 7 }).map((_, i) => (
        <circle key={i} cx={180 + i * 32} cy={150 + ((frame * 3.4 + i * 57) % 260)} r={8} fill="#BAE6FD" opacity={0.85} />
      ))}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${480 + i * 90} 420 c -34 -60 34 -90 0 -150 c -30 -54 26 -84 4 -140`} fill="none" stroke="#FFF7ED" strokeWidth={9} strokeLinecap="round" opacity={0.28 + 0.2 * Math.sin(frame / 18 + i * 2)} strokeDasharray="10 14" strokeDashoffset={-frame * 1.4} />
      ))}
      {Array.from({ length: 6 }).map((_, i) => {
        const t = (p + rnd(i, 12) * 0.4) % 1;
        return <circle key={i} cx={430 + t * 430} cy={470 - t * 130 + Math.sin(frame / 20 + i) * 8} r={13 - t * 5} fill="#FCD34D" opacity={0.9 * (1 - t)} />;
      })}
      <SkinBand y={500} h={64} tone="#FDA4AF" />
      <text x={720} y={120} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill={cfg.accent}>minyak alami ikut larut & pergi</text>
    </g>
  ),
  wall: ({ p, cfg }) => {
    const bricks = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        bricks.push(<rect key={`${r}-${c}`} x={170 + c * 136 + (r % 2 ? 68 : 0) - (r % 2 ? 68 : 0)} y={130 + r * 76} width={128} height={66} rx={10} fill={r % 2 ? "#FDA4AF" : "#FDBA74"} opacity={0.95} stroke="#7C2D12" strokeWidth={3} />);
      }
    }
    return (
      <g>
        {bricks}
        {[0, 1, 2].map((i) => (
          <path key={i} d={"M" + (380 + i * 120) + " 566 l0 -44 M" + (368 + i * 120) + " 536 l12 -14 l12 14"} stroke={cfg.accent} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(p, 0.3 + i * 0.15, 0.7 + i * 0.15)} />
        ))}
        <text x={500} y={580} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill={cfg.accent}>tiap beban = sinyal tulang menguat</text>
      </g>
    );
  },
  spot: ({ p, cfg, frame }) => {
    const press = ease(p, 0.15, 0.55);
    return (
      <g>
        <SkinBand y={250} h={210} />
        <path d={`M420 250 q80 ${-58 - press * 18} 160 0 l0 30 q-80 22 -160 0 Z`} fill="#FDE68A" />
        {Array.from({ length: 8 }).map((_, i) => (
          <circle key={i} cx={452 + rnd(i, 21) * 96} cy={268 + press * (60 + rnd(i, 22) * 90)} r={7} fill="#DC2626" opacity={0.9} />
        ))}
        <rect x={452} y={60 + press * 105} width={96} height={130} rx={40} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={4} />
        <path d={`M500 ${205 + press * 105} l0 44 M478 232 l22 26 l22 -26`} stroke={cfg.accent} strokeWidth={8} fill="none" strokeLinecap="round" opacity={press} />
        <g opacity={ease(p, 0.55, 0.8)}>
          <circle cx={760} cy={180} r={52} fill="none" stroke="#EF4444" strokeWidth={10} />
          <line x1={724} y1={144} x2={796} y2={216} stroke="#EF4444" strokeWidth={10} strokeLinecap="round" />
          <line x1={796} y1={144} x2={724} y2={216} stroke="#EF4444" strokeWidth={10} strokeLinecap="round" />
        </g>
        <circle cx={500} cy={360} r={90 + 26 * press} fill="#EF4444" opacity={0.16 + 0.1 * Math.sin(frame / 8)} />
      </g>
    );
  },
  wave: ({ cfg, frame }) => {
    const ph = frame / 9;
    const pts: string[] = [];
    for (let x = 0; x <= 800; x += 20) pts.push(`${120 + x},${300 + Math.sin(x / 68 + ph) * 66}`);
    return (
      <g>
        <path d={`M${pts.join(" L")}`} fill="none" stroke={cfg.accent} strokeWidth={10} strokeLinecap="round" />
        <path d={`M${pts.map((s) => { const [x, y] = s.split(",").map(Number); return `${x},${y + 66}`; }).join(" L")}`} fill="none" stroke="#FFF7ED" strokeWidth={5} opacity={0.35} strokeLinecap="round" />
        <circle cx={120 + ((frame * 3.2) % 800)} cy={300 + Math.sin(((frame * 3.2) % 800) / 68 + ph) * 66 - 34} r={21} fill="#FCD34D" stroke="#FFF7ED" strokeWidth={4} />
        <text x={500} y={140} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={29} fill="#FFF7ED">suasana hati naik • rasa sakit berkurang</text>
        <circle cx={250} cy={480} r={26} fill="#FDE68A" opacity={0.9} />
        <circle cx={500} cy={492} r={19} fill="#FDE68A" opacity={0.7} />
        <circle cx={730} cy={478} r={30} fill="#FDE68A" opacity={0.85} />
      </g>
    );
  },
  lips: ({ p, cfg, frame }) => (
    <g>
      <path d="M240 320 q130 -130 260 -34 q130 -96 260 34 q-130 118 -260 60 q-130 58 -260 -60 Z" fill="#F472B6" stroke="#FFF7ED" strokeWidth={4} />
      <path d="M240 320 q260 66 520 0" fill="none" stroke="#9D174D" strokeWidth={7} strokeLinecap="round" />
      <path d={`M330 268 l14 26 M470 240 l12 26 M640 262 l14 26`} stroke="#450A0A" strokeWidth={6} strokeLinecap="round" opacity={ease(p, 0.3, 0.8)} />
      {Array.from({ length: 5 }).map((_, i) => {
        const t = ((frame * 0.012 + i * 0.21) % 1);
        return <circle key={i} cx={340 + i * 85} cy={230 - t * 130} r={11 - t * 6} fill="#BAE6FD" opacity={0.85 * (1 - t)} />;
      })}
      <text x={500} y={520} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill={cfg.accent}>kelembapan menguap, tak bisa diganti dari dalam</text>
    </g>
  ),
  moon: ({ p, cfg, frame }) => (
    <g>
      <path d="M640 84 a120 120 0 1 0 88 208 a96 96 0 1 1 -88 -208 Z" fill="#FDE68A" />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={90 + rnd(i, 31) * 500} cy={70 + rnd(i, 32) * 300} r={3.4} fill="#FFF7ED" opacity={0.35 + 0.55 * Math.abs(Math.sin(frame / 14 + i * 1.9))} />
      ))}
      <SkinBand y={452} h={84} />
      {Array.from({ length: 7 }).map((_, i) => {
        const t = (p + i * 0.13) % 1;
        return <path key={i} d={`M${210 + i * 100} ${440 - t * 60} l6 14 l14 6 l-14 6 l-6 14 l-6 -14 l-14 -6 l14 -6 Z`} fill={cfg.accent} opacity={0.95 * (1 - t * 0.6)} />;
      })}
      {["Z", "Z", "Z"].map((z, i) => (
        <text key={i} x={700 + i * 52} y={300 - ((frame * 0.7 + i * 44) % 130)} fontFamily={FONT} fontWeight={800} fontSize={34 + i * 10} fill="#C4B5FD" opacity={0.9 - i * 0.2}>{z}</text>
      ))}
      <text x={300} y={180} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} fill="#FFF7ED">aliran darah ke kulit naik</text>
    </g>
  ),
  tired: ({ p, cfg, frame }) => {
    const droop = ease(p, 0.1, 0.7);
    return (
      <g>
        <path d={`M240 300 q260 ${-120 + droop * 105} 520 0`} fill="none" stroke="#FFF7ED" strokeWidth={13} strokeLinecap="round" />
        <circle cx={500} cy={330} r={44} fill={cfg.accent} opacity={0.95 - droop * 0.5} />
        <ellipse cx={500} cy={428} rx={130} ry={26} fill="#7C3AED" opacity={0.25 + droop * 0.4} />
        <rect x={770} y={180} width={130} height={64} rx={12} fill="none" stroke="#FFF7ED" strokeWidth={6} />
        <rect x={902} y={198} width={14} height={28} rx={5} fill="#FFF7ED" />
        <rect x={778} y={188} width={Math.max(4, 114 * (1 - droop))} height={48} rx={8} fill="#EF4444" opacity={0.9} />
        <text x={835} y={290} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill="#FFF7ED">energi kulit</text>
        <text x={330} y={180} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill={cfg.accent}>mata bengkak • kulit kusam • garis halus</text>
        <circle cx={500} cy={330} r={44} fill="none" stroke="#FFF7ED" strokeWidth={3} opacity={0.4 + 0.2 * Math.sin(frame / 10)} />
      </g>
    );
  },
  ruler: ({ p, cfg }) => {
    const grow = ease(p, 0.08, 0.85);
    return (
      <g>
        <rect x={238} y={90} width={54} height={440} rx={10} fill="#E7E5E4" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <g key={i}>
            <line x1={238} y1={120 + i * 50} x2={i % 2 ? 264 : 278} y2={120 + i * 50} stroke="#44403C" strokeWidth={4} />
          </g>
        ))}
        <path d={`M560 540 C ${520 + grow * 30} ${480 - grow * 120} ${600 - grow * 40} ${360 - grow * 190} 585 ${150 + (1 - grow) * 330}`} fill="none" stroke={cfg.accent} strokeWidth={13} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - grow} />
        <circle cx={560} cy={548} r={30} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={4} />
        <line x1={292} y1={150 + (1 - grow) * 330} x2={540} y2={150 + (1 - grow) * 330} stroke="#FDE68A" strokeWidth={4} strokeDasharray="8 8" />
        <text x={760} y={200} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={cfg.accent}>1,25 CM</text>
        <text x={760} y={246} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={25} fill="#FFF7ED">per bulan, tak bisa dipercepat sampo</text>
      </g>
    );
  },
  follicle: ({ p, cfg }) => {
    const lit = Math.floor(ease(p, 0.05, 0.9) * 60);
    return (
      <g>
        <circle cx={500} cy={310} r={215} fill="rgba(253,186,116,.16)" stroke="#FDBA74" strokeWidth={5} />
        {Array.from({ length: 60 }).map((_, i) => {
          const gx = (i % 10) - 4.5, gy = Math.floor(i / 10) - 2.5;
          const cx = 500 + gx * 38, cy = 310 + gy * 56;
          const on = i < lit;
          return <circle key={i} cx={cx} cy={cy} r={on ? 10 : 6} fill={on ? cfg.accent : "#FFF7ED"} opacity={on ? 0.95 : 0.3} />;
        })}
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${380 + i * 60} 108 q14 -52 44 -66`} fill="none" stroke={cfg.accent} strokeWidth={8} strokeLinecap="round" />
        ))}
        <text x={500} y={580} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">ditentukan sejak lahir — tidak bisa ditambah</text>
      </g>
    );
  },
  fall: ({ p, cfg, frame }) => (
    <g>
      {Array.from({ length: 9 }).map((_, i) => {
        const x = 170 + i * 82;
        const fallY = ((frame * (1.1 + rnd(i, 41) * 0.9) + i * 130) % 470);
        return (
          <path key={i} d={`M${x} ${60 + fallY} q${16 + rnd(i, 42) * 22} 60 ${6 - rnd(i, 43) * 12} 128`} fill="none" stroke={cfg.accent} strokeWidth={6} strokeLinecap="round" opacity={0.95 - fallY / 640} transform={`rotate(${Math.sin(frame / 20 + i) * 7} ${x} ${120 + fallY})`} />
        );
      })}
      <line x1={110} y1={560} x2={890} y2={560} stroke="#FFF7ED" strokeWidth={4} opacity={0.5} />
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M${150 + i * 62} 560 q16 -18 30 -6`} fill="none" stroke={cfg.accent} strokeWidth={5} opacity={0.25 + ease(p, 0.2, 1) * 0.6} />
      ))}
      <text x={500} y={105} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#FFF7ED">tumbuh → istirahat → rontok → diganti baru</text>
    </g>
  ),
  dots3: ({ p, cfg }) => {
    const clusters = [
      { label: "PIRANG", n: 15, color: "#FCD34D", x: 215 },
      { label: "COKELAT", n: 11, color: "#D97706", x: 500 },
      { label: "MERAH", n: 9, color: "#EF4444", x: 770 },
    ];
    return (
      <g>
        {clusters.map((c, ci) => (
          <g key={c.label}>
            {Array.from({ length: 30 }).map((_, i) => {
              const gx = (i % 6) - 2.5, gy = Math.floor(i / 6) - 2;
              const on = i < Math.floor(ease(p, ci * 0.18, 0.5 + ci * 0.18) * 30 * (c.n / 15)) + (c.n === 15 ? 0 : 0);
              const filled = (i / 30) < (c.n / 15) * ease(p, ci * 0.18, 0.55 + ci * 0.18);
              void on;
              return <circle key={i} cx={c.x + gx * 34} cy={290 + gy * 44} r={11} fill={filled ? c.color : "#FFF7ED"} opacity={filled ? 0.95 : 0.22} />;
            })}
            <text x={c.x} y={545} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={c.color}>{c.label}</text>
            <text x={c.x} y={140} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38} fill="#FFF7ED">{ci === 0 ? "150RB" : ci === 1 ? "110RB" : "90RB"}</text>
          </g>
        ))}
      </g>
    );
  },
  stretch: ({ p, cfg }) => {
    const st = ease(p, 0.1, 0.85);
    return (
      <g>
        <circle cx={170} cy={300} r={26} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={4} />
        <path d={`M196 300 C 400 ${268 + st * 26} ${560 + st * 150} ${330 - st * 18} ${790 + st * 60} 296`} fill="none" stroke={cfg.accent} strokeWidth={12} strokeLinecap="round" />
        <circle cx={806 + st * 60} cy={296} r={20} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={4} />
        <rect x={220} y={440} width={560} height={40} rx={14} fill="#FFF7ED" opacity={0.15} />
        <rect x={220} y={440} width={560 * st} height={40} rx={14} fill={cfg.accent} />
        <text x={500} y={530} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={cfg.accent}>{Math.round(st * 30)}% meregang</text>
        <path d={`M${560 + st * 120} 268 l14 22 l-12 20 M${610 + st * 120} 300 l16 18 l-14 22`} stroke="#EF4444" strokeWidth={6} fill="none" strokeLinecap="round" opacity={ease(p, 0.6, 0.95)} />
      </g>
    );
  },
  brow: ({ p, cfg, frame }) => (
    <g>
      <path d="M200 240 q300 -120 600 0 q-300 -52 -600 0 Z" fill="#78350F" />
      <path d="M200 240 q300 -120 600 0" fill="none" stroke="#451A03" strokeWidth={7} />
      {Array.from({ length: 8 }).map((_, i) => {
        const t = ((frame * 0.014 + i * 0.13) % 1);
        const x0 = 240 + i * 74;
        const divert = t > 0.55;
        return <circle key={i} cx={divert ? x0 + (t - 0.55) * 190 : x0} cy={70 + t * 165} r={8} fill="#BAE6FD" opacity={0.9 * (1 - t * 0.4)} />;
      })}
      <path d="M330 430 q170 -95 340 0 q-170 60 -340 0 Z" fill="#FFF7ED" />
      <circle cx={500} cy={408} r={34} fill="#78350F" />
      <circle cx={500} cy={408} r={15} fill="#1C0A00" />
      <text x={500} y={565} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill={cfg.accent}>keringat & hujan dialirkan menjauhi mata</text>
    </g>
  ),
  nail: ({ p, cfg }) => {
    const grow = ease(p, 0.08, 0.85);
    return (
      <g>
        <rect x={150} y={215} width={330} height={180} rx={86} fill="#FDBA74" />
        <path d={`M470 232 h${60 + grow * 250} a40 40 0 0 1 40 40 v66 a40 40 0 0 1 -40 40 h-60 Z`} fill="#FDE8EF" stroke="#F9A8D4" strokeWidth={5} />
        <path d="M470 232 h44 v146 h-44 Z" fill="#FBCFE8" opacity={0.8} />
        <rect x={470} y={440} width={330} height={14} rx={7} fill="#FFF7ED" opacity={0.4} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <line x1={486 + i * 82} y1={440} x2={486 + i * 82} y2={428} stroke="#FFF7ED" strokeWidth={4} />
            <text x={486 + i * 82} y={492} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={23} fill="#FFF7ED">{i}</text>
          </g>
        ))}
        <text x={810} y={492} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={23} fill="#FFF7ED">mm</text>
        <text x={500} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill={cfg.accent}>satu kuku utuh diganti dalam ±6 bulan</text>
      </g>
    );
  },
  keratin: ({ p, cfg, frame }) => (
    <g>
      <circle cx={265} cy={300} r={128} fill="rgba(255,247,237,.07)" stroke={cfg.accent} strokeWidth={4} />
      <path d="M215 400 q60 -90 22 -160 q-26 -52 28 -96" fill="none" stroke={cfg.accent} strokeWidth={12} strokeLinecap="round" />
      <path d="M300 400 q52 -80 20 -146" fill="none" stroke={cfg.accent} strokeWidth={9} strokeLinecap="round" opacity={0.65} />
      <circle cx={735} cy={300} r={128} fill="rgba(255,247,237,.07)" stroke={cfg.accent} strokeWidth={4} />
      <path d="M672 380 v-130 a63 63 0 0 1 126 0 v130 q-63 30 -126 0 Z" fill="#FDE8EF" stroke="#F9A8D4" strokeWidth={5} />
      <text x={500} y={322} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={66} fill="#FDE68A">=</text>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${452 + i * 34} ${428 + (i % 2) * 22} l15 -24 l30 0 l15 24 l-15 24 l-30 0 Z`} fill="none" stroke={cfg.accent} strokeWidth={4} opacity={0.5 + 0.4 * Math.abs(Math.sin(frame / 16 + i))} />
      ))}
      <text x={500} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill={cfg.accent}>KERATIN</text>
      <text x={265} y={478} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={25} fill="#FFF7ED">RAMBUT — lentur</text>
      <text x={735} y={478} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={25} fill="#FFF7ED">KUKU — keras</text>
    </g>
  ),
  texture: ({ p, cfg }) => {
    const press = ease(p, 0.15, 0.85);
    return (
      <g>
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={280 + i * 150} cy={430 - press * 52} rx={66} ry={56} fill="#FDBA74" opacity={0.85} />
        ))}
        <path d={`M110 330 q90 ${-34 - press * 26} 180 0 q90 ${34 + press * 30} 180 0 q90 ${-34 - press * 26} 180 0 q90 ${34 + press * 30} 180 0 q45 ${-8 - press * 10} 60 0 l0 44 q-390 40 -780 0 Z`} fill="#FDA4AF" />
        <path d="M110 330 q90 -34 180 0 q90 34 180 0 q90 -34 180 0 q90 34 180 0 q45 -8 60 0" fill="none" stroke="#FFF7ED" strokeWidth={4} opacity={0.6} />
        <text x={500} y={170} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#FFF7ED">jaringan ikat wanita memang berbeda</text>
        <text x={500} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill={cfg.accent}>normal • bukan penyakit • bukan kegagalan</text>
      </g>
    );
  },
  lines: ({ p, cfg, frame }) => {
    const fade = ease(p, 0.55, 1);
    return (
      <g>
        <rect x={130} y={235} width={740} height={150} rx={70} fill="#FDA4AF" />
        <rect x={130} y={235} width={740} height={150} rx={70} fill="none" stroke="#FFF7ED" strokeWidth={4} opacity={0.5} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${230 + i * 150} 258 q22 52 0 104 M${268 + i * 150} 258 q22 52 0 104`} fill="none" stroke="#FFF1F2" strokeWidth={6} strokeLinecap="round" opacity={(1 - fade * 0.55) * ease(p, 0.12 + i * 0.1, 0.4 + i * 0.1)} />
        ))}
        <path d={`M130 310 h-44 M870 310 h44`} stroke={cfg.accent} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
        <path d={`M86 310 l26 -16 M86 310 l26 16 M914 310 l-26 -16 M914 310 l-26 16`} stroke={cfg.accent} strokeWidth={8} strokeLinecap="round" fill="none" />
        <text x={500} y={490} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill={cfg.accent}>meregang cepat → garis muncul → memudar perlahan</text>
        <circle cx={500} cy={140} r={9 + 3 * Math.sin(frame / 9)} fill={cfg.accent} />
      </g>
    );
  },
  plate: ({ p, cfg, frame }) => (
    <g>
      <circle cx={300} cy={320} r={168} fill="#FFF7ED" opacity={0.92} />
      <circle cx={300} cy={320} r={128} fill="none" stroke="#D6D3D1" strokeWidth={5} />
      {Array.from({ length: 9 }).map((_, i) => (
        <ellipse key={i} cx={232 + rnd(i, 51) * 140} cy={250 + rnd(i, 52) * 140} rx={17} ry={10} fill="#22C55E" transform={`rotate(${rnd(i, 53) * 160} ${232 + rnd(i, 51) * 140} ${250 + rnd(i, 52) * 140})`} />
      ))}
      {Array.from({ length: 5 }).map((_, i) => (
        <circle key={i} cx={245 + rnd(i, 54) * 115} cy={260 + rnd(i, 55) * 115} r={11} fill="#F97316" />
      ))}
      <path d="M470 320 C 580 240 640 380 740 320" fill="none" stroke={cfg.accent} strokeWidth={5} strokeDasharray="3 13" strokeLinecap="round" />
      {Array.from({ length: 4 }).map((_, i) => {
        const t = ((frame * 0.008 + i * 0.25) % 1);
        const x = 470 + t * 270;
        const y = 320 + Math.sin(t * Math.PI * 1.4) * 58 * (t < 0.5 ? -1 : 0.6);
        return <circle key={i} cx={x} cy={y} r={10} fill="#EF4444" opacity={0.9} />;
      })}
      <circle cx={790} cy={320} r={40} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={4} />
      <path d="M790 282 q-6 -44 16 -62 M772 284 q-16 -38 -4 -60" fill="none" stroke={cfg.accent} strokeWidth={8} strokeLinecap="round" />
      <text x={300} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} fill="#FFF7ED">zat besi → oksigen → kulit</text>
      <text x={700} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill={cfg.accent}>akar rambut</text>
    </g>
  ),

  muscle: ({ p, cfg }) => {
    const bars = [ { l: "USIA 30", v: 100 }, { l: "USIA 40", v: 94 }, { l: "USIA 50", v: 88 }, { l: "USIA 60", v: 80 } ];
    return (
      <g>
        {bars.map((b, i) => {
          const h = ease(p, 0.08 + i * 0.16, 0.5 + i * 0.16) * (b.v / 100) * 300;
          return (
            <g key={b.l}>
              <rect x={140 + i * 190} y={470 - h} width={120} height={h} rx={14} fill={i === 3 ? "#EF4444" : cfg.accent} opacity={0.92} />
              <text x={200 + i * 190} y={440 - h} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#FFF7ED">{b.v}%</text>
              <text x={200 + i * 190} y={510} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill="#FFF7ED">{b.l}</text>
            </g>
          );
        })}
        <path d="M150 130 q60 -36 120 0 q60 36 120 0" fill="none" stroke="#FDE68A" strokeWidth={6} strokeLinecap="round" opacity={ease(p, 0.5, 0.9)} />
        <text x={500} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">tanpa latihan, kekuatan menyusut tiap dekade</text>
      </g>
    );
  },
  bone: ({ p, cfg, frame }) => {
    const lit = Math.floor(ease(p, 0.05, 0.9) * 24);
    return (
      <g>
        <circle cx={330} cy={300} r={46} fill="#FFF7ED" />
        <circle cx={670} cy={300} r={46} fill="#FFF7ED" />
        <rect x={330} y={262} width={340} height={76} fill="#FFF7ED" />
        <circle cx={330} cy={300} r={46} fill="none" stroke={cfg.accent} strokeWidth={5} />
        <circle cx={670} cy={300} r={46} fill="none" stroke={cfg.accent} strokeWidth={5} />
        {Array.from({ length: 24 }).map((_, i) => {
          const gx = (i % 8) - 3.5, gy = Math.floor(i / 8) - 1;
          const on = i < lit;
          return <circle key={i} cx={500 + gx * 34} cy={300 + gy * 26} r={on ? 8 : 5} fill={on ? cfg.accent : "#FCA5A5"} opacity={on ? 0.95 : 0.45} />;
        })}
        <text x={500} y={470} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">titik padat berkurang — tulang jadi berpori</text>
        <circle cx={500} cy={130} r={8 + 3 * Math.sin(frame / 9)} fill={cfg.accent} />
      </g>
    );
  },
  walk: ({ p, cfg, frame }) => (
    <g>
      <path d="M120 480 Q 300 430 500 470 T 880 450" fill="none" stroke="#FFF7ED" strokeWidth={5} strokeDasharray="2 18" strokeLinecap="round" opacity={0.6} />
      {Array.from({ length: 8 }).map((_, i) => {
        const t = ease(p, i * 0.1, 0.3 + i * 0.1);
        const x = 160 + i * 92;
        const y = 470 - Math.sin(i * 0.9) * 14;
        return <ellipse key={i} cx={x} cy={y} rx={12} ry={7} fill={cfg.accent} opacity={t} transform={"rotate(" + (i % 2 ? -18 : 18) + " " + x + " " + y + ")"} />;
      })}
      <g transform={"translate(" + (170 + p * 620) + " " + (440 - Math.abs(Math.sin(frame / 8)) * 12) + ")"}>
        <circle cx={0} cy={-58} r={20} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={2} />
        <circle cx={0} cy={-76} r={8} fill="#78350F" />
        <circle cx={-7} cy={-60} r={2.4} fill="#1C0A00" />
        <circle cx={7} cy={-60} r={2.4} fill="#1C0A00" />
        <path d="M -6 -50 Q 0 -45 6 -50" fill="none" stroke="#7C2D12" strokeWidth={2.4} strokeLinecap="round" />
        <path d="M -16 -38 L 16 -38 L 22 8 L -22 8 Z" fill={cfg.accent} />
        <line x1={-8} y1={8} x2={-16 + Math.sin(frame / 7) * 12} y2={52} stroke="#FDBA74" strokeWidth={9} strokeLinecap="round" />
        <line x1={8} y1={8} x2={16 - Math.sin(frame / 7) * 12} y2={52} stroke="#FDBA74" strokeWidth={9} strokeLinecap="round" />
      </g>
      <g transform={"translate(775 190) scale(" + (0.32 * (1 + 0.08 * Math.abs(Math.sin(frame / 6)))) + ")"}>
        <path d="M0 52 C -95 -28 -150 -95 -78 -140 C -28 -168 0 -128 0 -108 C 0 -128 28 -168 78 -140 C 150 -95 95 -28 0 52 Z" fill="#EF4444" stroke="#FFF7ED" strokeWidth={10} />
      </g>
      <text x={500} y={110} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">setiap langkah melatih jantungmu</text>
    </g>
  ),
  clock: ({ p, cfg }) => {
    const mins = Math.round(ease(p, 0.05, 0.9) * 150);
    return (
      <g>
        <circle cx={500} cy={300} r={180} fill="none" stroke="#FFF7ED" strokeWidth={22} opacity={0.18} />
        <circle cx={500} cy={300} r={180} fill="none" stroke={cfg.accent} strokeWidth={22} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(p, 0.05, 0.9)} transform="rotate(-90 500 300)" />
        <text x={500} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={92} fill={cfg.accent}>{mins}</text>
        <text x={500} y={356} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#FFF7ED">MENIT / MINGGU</text>
        <text x={500} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FDE68A">= cuma 22 menit sehari</text>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle key={i} cx={170 + i * 113} cy={120} r={10} fill={i < Math.floor(ease(p, 0.1, 0.9) * 7) ? cfg.accent : "#FFF7ED"} opacity={i < Math.floor(ease(p, 0.1, 0.9) * 7) ? 1 : 0.3} />
        ))}
      </g>
    );
  },
  flame: ({ p, cfg }) => (
    <g>
      {[{ l: "1 KG OTOT", v: 12.5, y: 200 }, { l: "1 KG LEMAK", v: 4.5, y: 370 }].map((r, i) => {
        const w = ease(p, 0.1 + i * 0.2, 0.6 + i * 0.2) * (r.v / 15) * 560;
        const num = Math.round(ease(p, 0.1 + i * 0.2, 0.6 + i * 0.2) * r.v);
        return (
          <g key={r.l}>
            <text x={150} y={r.y - 20} fontFamily={FONT} fontWeight={800} fontSize={32} fill="#FFF7ED">{r.l}</text>
            <rect x={150} y={r.y} width={560} height={60} rx={16} fill="#FFF7ED" opacity={0.14} />
            <rect x={150} y={r.y} width={w} height={60} rx={16} fill={i === 0 ? cfg.accent : "#A8A29E"} />
            <text x={740} y={r.y + 43} fontFamily={FONT} fontWeight={800} fontSize={42} fill={i === 0 ? cfg.accent : "#FFF7ED"}>{num} kal</text>
          </g>
        );
      })}
      <text x={500} y={530} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#FDE68A">per hari saat istirahat — tanpa bergerak</text>
    </g>
  ),
  dumbbell: ({ p, cfg, frame }) => {
    const lift = Math.sin(frame / 14) * 26;
    return (
      <g>
        <g transform={"translate(500 " + (300 + lift) + ")"}>
          <rect x={-190} y={-12} width={380} height={24} rx={12} fill="#FFF7ED" />
          <rect x={-250} y={-58} width={60} height={116} rx={18} fill={cfg.accent} stroke="#FFF7ED" strokeWidth={4} />
          <rect x={190} y={-58} width={60} height={116} rx={18} fill={cfg.accent} stroke="#FFF7ED" strokeWidth={4} />
          <rect x={-190} y={-40} width={34} height={80} rx={12} fill="#FDE68A" />
          <rect x={156} y={-40} width={34} height={80} rx={12} fill="#FDE68A" />
        </g>
        <path d="M250 470 h500" stroke="#FFF7ED" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={"M" + (300 + i * 100) + " 470 q14 -26 28 0"} fill="none" stroke={cfg.accent} strokeWidth={6} strokeLinecap="round" opacity={ease(p, 0.2 + i * 0.1, 0.5 + i * 0.1)} />
        ))}
        <text x={500} y={130} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#FFF7ED">tarikan otot = sinyal tulang untuk menguat</text>
      </g>
    );
  },
  heart: ({ p, cfg, frame }) => {
    const beat = 1 + 0.12 * Math.max(0, Math.sin(frame / 5));
    const ph = frame / 7;
    const pts: string[] = [];
    for (let x = 0; x <= 700; x += 20) {
      const spike = Math.abs(((x + ph * 40) % 350) - 175) < 14 ? -46 : 0;
      pts.push((150 + x) + "," + (480 + Math.sin(x / 90 + ph) * 8 + spike));
    }
    return (
      <g>
        <g transform={"translate(500 278) scale(" + (0.85 * beat) + ")"}>
          <path d="M0 52 C -95 -28 -150 -95 -78 -140 C -28 -168 0 -128 0 -108 C 0 -128 28 -168 78 -140 C 150 -95 95 -28 0 52 Z" fill="#EF4444" stroke="#FFF7ED" strokeWidth={4} />
        </g>
        <path d={"M" + pts.join(" L")} fill="none" stroke={cfg.accent} strokeWidth={8} strokeLinecap="round" />
        <text x={500} y={112} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#FFF7ED">pompa kecil yang tak pernah libur</text>
      </g>
    );
  },
  steps: ({ p, cfg }) => {
    const n = Math.round(ease(p, 0.05, 0.95) * 10000);
    return (
      <g>
        <path d="M130 470 Q 300 380 500 440 T 870 380" fill="none" stroke="#FFF7ED" strokeWidth={5} strokeDasharray="2 18" strokeLinecap="round" opacity={0.55} />
        {Array.from({ length: 10 }).map((_, i) => {
          const t = ease(p, i * 0.08, 0.25 + i * 0.08);
          const x = 160 + i * 76;
          const y = 452 - Math.sin(i * 0.8) * 26;
          return <ellipse key={i} cx={x} cy={y} rx={13} ry={8} fill={cfg.accent} opacity={t} transform={"rotate(" + (i % 2 ? -20 : 20) + " " + x + " " + y + ")"} />;
        })}
        <text x={500} y={240} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={96} fill={cfg.accent}>{fmtID(n)}</text>
        <text x={500} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#FFF7ED">LANGKAH SEHARI</text>
        <text x={500} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FDE68A">≈ 8 km — bisa dicicil seharian</text>
      </g>
    );
  },
  balance: ({ p, cfg, frame }) => {
    const wob = Math.sin(frame / 10) * 4;
    return (
      <g>
        <line x1={130} y1={500} x2={870} y2={500} stroke="#FFF7ED" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
        <g transform={"rotate(" + wob + " 500 500)"}>
          <circle cx={500} cy={210} r={34} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={3} />
          <circle cx={500} cy={182} r={13} fill="#78350F" />
          <path d="M 478 250 L 522 250 L 530 360 L 470 360 Z" fill={cfg.accent} />
          <line x1={500} y1={360} x2={500} y2={496} stroke="#FDBA74" strokeWidth={13} strokeLinecap="round" />
          <line x1={500} y1={380} x2={560} y2={440} stroke="#FDBA74" strokeWidth={13} strokeLinecap="round" />
          <line x1={482} y1={280} x2={420} y2={300} stroke="#FDBA74" strokeWidth={11} strokeLinecap="round" />
          <line x1={518} y1={280} x2={580} y2={300} stroke="#FDBA74" strokeWidth={11} strokeLinecap="round" />
        </g>
        <circle cx={500} cy={500} r={14} fill={cfg.accent} />
        <text x={500} y={120} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#FFF7ED">satu kaki, lengan terbuka — latihan keseimbangan</text>
      </g>
    );
  },
  timer: ({ p, cfg }) => {
    const left = Math.max(0, 10 - Math.floor(ease(p, 0.05, 0.95) * 10));
    const ang = ease(p, 0.05, 0.95) * 360;
    return (
      <g>
        <circle cx={500} cy={300} r={170} fill="rgba(20,6,24,.8)" stroke={cfg.accent} strokeWidth={6} />
        <circle cx={500} cy={300} r={170} fill="none" stroke="#FFF7ED" strokeWidth={4} opacity={0.3} strokeDasharray="4 12" />
        <line x1={500} y1={300} x2={500} y2={160} stroke={cfg.accent} strokeWidth={10} strokeLinecap="round" transform={"rotate(" + ang + " 500 300)"} />
        <circle cx={500} cy={300} r={16} fill={cfg.accent} />
        <circle cx={500} cy={300} r={54} fill="#1D0B22" />
        <text x={500} y={310} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={64} fill="#FFF7ED">{left}</text>
        <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FDE68A">detik tersisa — mata tertutup, satu kaki</text>
      </g>
    );
  },
  net: ({ p, cfg, frame }) => {
    const sag = 30 + ease(p, 0.1, 0.8) * 26;
    return (
      <g>
        <path d={"M150 220 Q 500 " + (220 + sag * 2.4) + " 850 220"} fill="none" stroke={cfg.accent} strokeWidth={10} strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={i} x1={220 + i * 93} y1={232 + Math.sin(i * 1.2) * 8} x2={220 + i * 93} y2={232 + sag + Math.sin(i * 1.2) * 8} stroke="#FFF7ED" strokeWidth={4} opacity={0.5} />
        ))}
        <circle cx={400} cy={300 + sag * 0.7} r={34} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={3} />
        <circle cx={560} cy={308 + sag * 0.7} r={26} fill="#FDA4AF" stroke="#FFF7ED" strokeWidth={3} />
        <circle cx={490} cy={330 + sag * 0.7} r={22} fill="#C4B5FD" stroke="#FFF7ED" strokeWidth={3} />
        <text x={500} y={520} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">otot menahan organ dari bawah</text>
        <circle cx={500} cy={120} r={8 + 3 * Math.sin(frame / 9)} fill={cfg.accent} />
      </g>
    );
  },
  stairs: ({ p, cfg }) => (
    <g>
      {[0, 1, 2, 3, 4].map((i) => {
        const on = ease(p, i * 0.14, 0.3 + i * 0.14);
        return <rect key={i} x={150 + i * 110} y={460 - i * 72} width={110} height={72} fill={cfg.accent} opacity={0.35 + 0.6 * on} stroke="#FFF7ED" strokeWidth={3} />;
      })}
      <circle cx={205 + ease(p, 0.05, 0.95) * 440} cy={428 - ease(p, 0.05, 0.95) * 288} r={22} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={3} />
      <rect x={700} y={180} width={150} height={280} rx={14} fill="none" stroke="#FFF7ED" strokeWidth={5} opacity={0.6} />
      <text x={775} y={330} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#FFF7ED">LIFT</text>
      <text x={775} y={372} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill={cfg.accent}>30 DETIK</text>
      <text x={560} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FDE68A">2 menit — tapi melatih jantung & paha</text>
    </g>
  ),
  grip: ({ p, cfg, frame }) => {
    const sq = 1 - 0.18 * Math.abs(Math.sin(frame / 12));
    return (
      <g>
        <g transform={"translate(500 300) scale(" + sq + " 1)"}>
          <circle cx={0} cy={0} r={110} fill={cfg.accent} stroke="#FFF7ED" strokeWidth={5} />
          <circle cx={-40} cy={-40} r={26} fill="#FFF7ED" opacity={0.35} />
        </g>
        <path d="M450 220 q-18 80 0 160 M500 210 q-14 90 0 180 M550 220 q18 80 0 160" fill="none" stroke="#FFF7ED" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
        <path d="M330 130 q170 -70 340 0" fill="none" stroke="#FFF7ED" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
        <path d="M360 130 q140 -50 280 0" fill="none" stroke={cfg.accent} strokeWidth={8} strokeLinecap="round" opacity={0.9} />
        <text x={560} y={520} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">remas bola karet, bawa belanjaan</text>
      </g>
    );
  },
  brain: ({ p, cfg, frame }) => (
    <g>
      <circle cx={500} cy={290} r={150} fill="rgba(255,247,237,.07)" stroke={cfg.accent} strokeWidth={5} />
      <path d="M400 340 q-50 -90 10 -130 q-6 -60 60 -64 q22 -52 92 -30 q48 -34 96 8 q52 6 48 62 q44 26 22 78 q6 58 -56 74 q-30 44 -96 30 q-60 34 -116 -4 q-46 -6 -60 -24 Z" fill="none" stroke={cfg.accent} strokeWidth={8} strokeLinecap="round" />
      {Array.from({ length: 6 }).map((_, i) => {
        const t = ((frame * 0.008 + i * 0.17) % 1);
        return <path key={i} d={"M" + (400 + i * 42) + " " + (210 - t * 90) + " l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5 Z"} fill="#FDE68A" opacity={0.95 * (1 - t)} />;
      })}
      <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">arsip kenangan yang dirawat jalan kaki</text>
    </g>
  ),
  chair: ({ p, cfg, frame }) => {
    const ring = Math.abs(Math.sin(frame / 16));
    return (
      <g>
        <rect x={300} y={330} width={240} height={26} rx={12} fill={cfg.accent} />
        <rect x={300} y={356} width={26} height={140} fill={cfg.accent} />
        <rect x={514} y={356} width={26} height={140} fill={cfg.accent} />
        <rect x={300} y={180} width={26} height={150} fill={cfg.accent} />
        <circle cx={420} cy={150} r={34} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={3} />
        <path d="M 392 190 L 448 190 L 456 330 L 384 330 Z" fill="#FDBA74" />
        <line x1={448} y1={230} x2={500} y2={290} stroke="#FDBA74" strokeWidth={12} strokeLinecap="round" />
        <g transform={"rotate(" + (ring * 14 - 7) + " 720 170)"}>
          <path d="M680 130 a40 40 0 0 1 80 0 l0 20 l-80 0 Z" fill="#FCD34D" stroke="#FFF7ED" strokeWidth={3} />
          <circle cx={720} cy={170} r={10} fill="#FCD34D" />
        </g>
        <text x={520} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">bangun tiap 30 menit, regang 30 detik</text>
      </g>
    );
  },
  choice: ({ p, cfg }) => {
    const a = ease(p, 0.1, 0.6);
    return (
      <g>
        <path d="M500 500 L300 220" stroke={cfg.accent} strokeWidth={10} strokeLinecap="round" strokeDasharray="2 14" opacity={0.9} />
        <path d="M500 500 L700 220" stroke="#A8A29E" strokeWidth={10} strokeLinecap="round" strokeDasharray="2 14" opacity={0.7} />
        <rect x={190} y={110} width={220} height={120} rx={18} fill={cfg.accent} opacity={0.3 + 0.7 * a} stroke="#FFF7ED" strokeWidth={4} />
        <text x={300} y={160} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#FFF7ED">MULAI</text>
        <text x={300} y={200} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#FFF7ED">10 menit hari ini</text>
        <rect x={590} y={110} width={220} height={120} rx={18} fill="none" stroke="#A8A29E" strokeWidth={4} />
        <text x={700} y={160} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#A8A29E">NANTI</text>
        <text x={700} y={200} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#A8A29E">besok, katanya</text>
        <circle cx={500} cy={500} r={20} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={3} />
      </g>
    );
  },
  glow: ({ p, cfg, frame }) => (
    <g>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={500} cy={290} r={110 + i * 46 + Math.sin(frame / 12 + i) * 8} fill="none" stroke={cfg.accent} strokeWidth={4} opacity={0.5 - i * 0.14} />
      ))}
      <circle cx={500} cy={290} r={104} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={4} />
      <circle cx={462} cy={272} r={10} fill="#1C0A00" />
      <circle cx={538} cy={272} r={10} fill="#1C0A00" />
      <path d="M 462 320 Q 500 348 538 320" fill="none" stroke="#7C2D12" strokeWidth={7} strokeLinecap="round" />
      <circle cx={440} cy={312} r={16} fill="#FDA4AF" opacity={0.7} />
      <circle cx={560} cy={312} r={16} fill="#FDA4AF" opacity={0.7} />
      {Array.from({ length: 5 }).map((_, i) => {
        const t = ((frame * 0.01 + i * 0.2) % 1);
        return <path key={i} d={"M" + (360 + i * 70) + " " + (150 - t * 60) + " l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5 Z"} fill="#FDE68A" opacity={0.9 * (1 - t)} />;
      })}
      <text x={500} y={520} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">darah membawa oksigen & nutrisi ke sel kulit</text>
    </g>
  ),
  phone: ({ p, cfg }) => {
    const tilt = ease(p, 0.1, 0.7) * 18;
    return (
      <g>
        <g transform={"rotate(" + tilt + " 500 300)"}>
          <circle cx={500} cy={220} r={72} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={4} />
          <path d="M 428 220 Q 428 138 500 138 Q 572 138 572 220 L 548 200 Q 500 168 452 200 Z" fill="#78350F" />
          <rect x={430} y={300} width={140} height={200} rx={20} fill="#1C1917" stroke="#FFF7ED" strokeWidth={4} />
          <rect x={446} y={318} width={108} height={150} rx={10} fill={cfg.accent} opacity={0.85} />
        </g>
        <path d="M660 300 L660 460 M660 460 L630 428 M660 460 L690 428" stroke="#EF4444" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={ease(p, 0.4, 0.9)} />
        <text x={760} y={330} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#EF4444">+5 KG</text>
        <text x={500} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">menunduk = leher menahan bola bowling</text>
      </g>
    );
  },
  duo: ({ p, cfg, frame }) => (
    <g>
      <path d="M150 480 Q 500 430 850 480" fill="none" stroke="#FFF7ED" strokeWidth={5} strokeDasharray="2 18" strokeLinecap="round" opacity={0.55} />
      {[0, 1].map((k) => {
        const bx = 380 + k * 180 + Math.sin(frame / 9 + k * 2) * 6;
        const bob = Math.abs(Math.sin(frame / 8 + k)) * 8;
        return (
          <g key={k} transform={"translate(" + bx + " " + (440 - bob) + ")"}>
            <circle cx={0} cy={-58} r={20} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={2} />
            <circle cx={0} cy={-76} r={8} fill={k ? "#78350F" : "#F472B6"} />
            <circle cx={-7} cy={-60} r={2.4} fill="#1C0A00" />
            <circle cx={7} cy={-60} r={2.4} fill="#1C0A00" />
            <path d="M -6 -50 Q 0 -45 6 -50" fill="none" stroke="#7C2D12" strokeWidth={2.4} strokeLinecap="round" />
            <path d="M -16 -38 L 16 -38 L 22 8 L -22 8 Z" fill={k ? cfg.accent : "#F472B6"} />
            <line x1={-8} y1={8} x2={-16 + Math.sin(frame / 7 + k) * 12} y2={52} stroke="#FDBA74" strokeWidth={9} strokeLinecap="round" />
            <line x1={8} y1={8} x2={16 - Math.sin(frame / 7 + k) * 12} y2={52} stroke="#FDBA74" strokeWidth={9} strokeLinecap="round" />
          </g>
        );
      })}
      <g transform="translate(500 118) scale(0.3)">
        <path d="M0 52 C -95 -28 -150 -95 -78 -140 C -28 -168 0 -128 0 -108 C 0 -128 28 -168 78 -140 C 150 -95 95 -28 0 52 Z" fill="#EF4444" stroke="#FFF7ED" strokeWidth={10} />
      </g>
      <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">ada yang menunggu = lebih jarang bolos</text>
    </g>
  ),
  core: ({ p, cfg, frame }) => {
    const w = ease(p, 0.1, 0.8);
    return (
      <g>
        <line x1={200} y1={420} x2={800} y2={420} stroke="#FFF7ED" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
        <g transform={"translate(0 " + (Math.sin(frame / 12) * 4) + ")"}>
          <line x1={300} y1={360} x2={700} y2={360} stroke="#FDBA74" strokeWidth={26} strokeLinecap="round" />
          <circle cx={300} cy={330} r={26} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={3} />
          <line x1={700} y1={360} x2={700} y2={420} stroke="#FDBA74" strokeWidth={14} strokeLinecap="round" />
          <line x1={330} y1={372} x2={330} y2={420} stroke="#FDBA74" strokeWidth={14} strokeLinecap="round" />
          <line x1={360} y1={372} x2={360} y2={420} stroke="#FDBA74" strokeWidth={14} strokeLinecap="round" />
        </g>
        <rect x={300} y={470} width={400} height={26} rx={13} fill="#FFF7ED" opacity={0.15} />
        <rect x={300} y={470} width={400 * w} height={26} rx={13} fill={cfg.accent} />
        <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">plank & bridge — korset alami tulang belakang</text>
      </g>
    );
  },
  drop: ({ p, cfg, frame }) => (
    <g>
      <rect x={420} y={180} width={160} height={300} rx={40} fill="#BAE6FD" opacity={0.9} stroke="#FFF7ED" strokeWidth={4} />
      <rect x={460} y={130} width={80} height={56} rx={12} fill={cfg.accent} />
      <rect x={436} y={340 - ease(p, 0.1, 0.8) * 140} width={128} height={140} fill="#0EA5E9" opacity={0.75} />
      {Array.from({ length: 5 }).map((_, i) => {
        const t = ((frame * 0.012 + i * 0.2) % 1);
        return <path key={i} d={"M" + (660 + i * 34) + " " + (200 + t * 260) + " q14 20 0 32 q-14 -12 0 -32"} fill="#38BDF8" opacity={0.9 * (1 - t)} />;
      })}
      <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">minum sebelum haus — segelas dulu</text>
    </g>
  ),
  pressure: ({ p, cfg }) => {
    const drop = ease(p, 0.1, 0.85) * 8;
    const ang = -120 + (1 - drop / 8) * 60 + 60;
    return (
      <g>
        <path d="M220 420 A 280 280 0 0 1 780 420" fill="none" stroke="#FFF7ED" strokeWidth={26} opacity={0.2} strokeLinecap="round" />
        <path d="M220 420 A 280 280 0 0 1 780 420" fill="none" stroke={cfg.accent} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(p, 0.1, 0.85) * 0.72} />
        <line x1={500} y1={420} x2={500 + 200 * Math.cos(((ang - 90) * Math.PI) / 180)} y2={420 + 200 * Math.sin(((ang - 90) * Math.PI) / 180)} stroke="#FFF7ED" strokeWidth={10} strokeLinecap="round" />
        <circle cx={500} cy={420} r={26} fill={cfg.accent} stroke="#FFF7ED" strokeWidth={4} />
        <text x={500} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={72} fill={cfg.accent}>-{Math.round(drop)}</text>
        <text x={500} y={472} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#FFF7ED">POIN TEKANAN DARAH</text>
        <text x={560} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FDE68A">sebanding sebagian obat — tanpa resep</text>
      </g>
    );
  },

  sugar: ({ p, cfg }) => {
    const draw = ease(p, 0.08, 0.8);
    return (
      <g>
        <path d="M170 90 L170 510 L880 510" stroke="#FFF7ED" strokeWidth={4} fill="none" opacity={0.6} />
        <path d="M170 180 C360 200 520 300 690 400 C760 440 820 460 870 470" fill="none" stroke={cfg.accent} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        {[[170, 180], [345, 208], [520, 300], [690, 400], [870, 470]].map((pt, i) => {
          const o = ease(p, 0.1 + i * 0.16, 0.26 + i * 0.16);
          return <circle key={i} cx={pt[0]} cy={pt[1]} r={13} fill="#FFF7ED" opacity={o} stroke={cfg.accent} strokeWidth={5} />;
        })}
        <text x={235} y={120} fontFamily={FONT} fontWeight={700} fontSize={27} fill={cfg.accent}>GULA DARAH</text>
        <text x={500} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FDE68A">otot memakai gula — insulin lebih peka</text>
      </g>
    );
  },
  habit: ({ p, cfg }) => (
    <g>
      <text x={150} y={180} fontFamily={FONT} fontWeight={800} fontSize={32} fill="#FFF7ED">10 MNT / HARI</text>
      <rect x={150} y={200} width={560} height={60} rx={16} fill="#FFF7ED" opacity={0.14} />
      <rect x={150} y={200} width={560 * ease(p, 0.1, 0.6)} height={60} rx={16} fill={cfg.accent} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <text key={i} x={190 + i * 74} y={242} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#1D0B22" opacity={ease(p, 0.15 + i * 0.07, 0.35 + i * 0.07)}>✓</text>
      ))}
      <text x={740} y={243} fontFamily={FONT} fontWeight={800} fontSize={40} fill={cfg.accent}>7 HARI</text>
      <text x={150} y={350} fontFamily={FONT} fontWeight={800} fontSize={32} fill="#FFF7ED">2 JAM / SEKALI</text>
      <rect x={150} y={370} width={560} height={60} rx={16} fill="#FFF7ED" opacity={0.14} />
      <rect x={150} y={370} width={560 * ease(p, 0.3, 0.7) * 0.18} height={60} rx={16} fill="#A8A29E" />
      <text x={700} y={413} fontFamily={FONT} fontWeight={800} fontSize={36} fill="#FFF7ED">1 HARI</text>
      <text x={500} y={530} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#FDE68A">sedikit tiap hari &gt; banyak sekali-sekali</text>
    </g>
  ),

  iron: ({ p, cfg, frame }) => {
    const wW = ease(p, 0.1, 0.6) * 520;
    const wM = ease(p, 0.25, 0.7) * 232;
    return (
      <g>
        <text x={150} y={180} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#FFF7ED">WANITA — 18 MG / HARI</text>
        <rect x={150} y={200} width={560} height={60} rx={16} fill="#FFF7ED" opacity={0.14} />
        <rect x={150} y={200} width={wW} height={60} rx={16} fill={cfg.accent} />
        <text x={150} y={350} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#FFF7ED">PRIA — 8 MG / HARI</text>
        <rect x={150} y={370} width={560} height={60} rx={16} fill="#FFF7ED" opacity={0.14} />
        <rect x={150} y={370} width={wM} height={60} rx={16} fill="#A8A29E" />
        <path d={"M760 " + (210 + Math.sin(frame / 10) * 8) + " q26 34 0 52 q-26 -18 0 -52"} fill="#EF4444" />
        <path d={"M820 " + (240 + Math.sin(frame / 12 + 2) * 8) + " q20 26 0 40 q-20 -14 0 -40"} fill="#EF4444" opacity={0.7} />
        <text x={500} y={470} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill={cfg.accent}>dua kali lipat — karena haid tiap bulan</text>
      </g>
    );
  },
  anemia: ({ p, cfg, frame }) => (
    <g>
      <path d="M120 320 Q 500 240 880 320" fill="none" stroke="#FFF7ED" strokeWidth={5} strokeDasharray="2 16" strokeLinecap="round" opacity={0.55} />
      {Array.from({ length: 7 }).map((_, i) => {
        const t = ((frame * 0.006 + i * 0.14) % 1);
        const x = 150 + t * 700;
        const y = 320 - Math.sin(t * Math.PI) * 55;
        return <circle key={i} cx={x} cy={y} r={20 - t * 6} fill="#EF4444" stroke="#FFF7ED" strokeWidth={3} opacity={0.95} />;
      })}
      <circle cx={500} cy={130} r={58} fill="none" stroke={cfg.accent} strokeWidth={5} strokeDasharray="6 10" opacity={0.8} />
      <text x={500} y={148} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={cfg.accent}>O2</text>
      <text x={500} y={440} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">oksigen tak sampai — badan lemas</text>
      <text x={500} y={478} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill={cfg.accent}>tiga dari sepuluh wanita anemia</text>
    </g>
  ),
  vitD: ({ p, cfg, frame }) => (
    <g>
      <g transform={"rotate(" + frame * 0.3 + " 300 260)"}>
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={i} x1={300} y1={150} x2={300} y2={118} stroke="#FCD34D" strokeWidth={9} strokeLinecap="round" transform={"rotate(" + i * 36 + " 300 260)"} />
        ))}
      </g>
      <circle cx={300} cy={260} r={72} fill="#FCD34D" />
      <circle cx={300} cy={260} r={72} fill="none" stroke="#FFF7ED" strokeWidth={4} opacity={0.5} />
      <g transform={"translate(700 300) rotate(" + Math.sin(frame / 14) * 10 + ")"}>
        <rect x={-110} y={-34} width={220} height={68} rx={34} fill="#FFF7ED" />
        <rect x={-110} y={-34} width={110} height={68} rx={34} fill={cfg.accent} />
        <circle cx={0} cy={0} r={10} fill="#1D0B22" />
      </g>
      <path d="M380 330 Q 520 400 610 320" fill="none" stroke="#FCD34D" strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" opacity={0.8} />
      <text x={500} y={520} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">matahari pagi 15 menit — vitamin D dibuat sendiri</text>
    </g>
  ),
  fiber: ({ p, cfg, frame }) => (
    <g>
      <g transform={"translate(300 " + (300 + Math.sin(frame / 11) * 6) + ")"}>
        <circle cx={0} cy={0} r={86} fill="#EF4444" stroke="#FFF7ED" strokeWidth={4} />
        <path d="M0 -86 q10 -34 44 -40" fill="none" stroke="#6EE7B7" strokeWidth={9} strokeLinecap="round" />
        <ellipse cx={52} cy={-108} rx={30} ry={13} fill="#6EE7B7" transform="rotate(-24 52 -108)" />
        <circle cx={-28} cy={-30} r={14} fill="#FFF7ED" opacity={0.3} />
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={"rotate(" + Math.sin(frame / 15 + i * 2) * 5 + " " + (620 + i * 90) + " 300)"}>
          <line x1={620 + i * 90} y1={420} x2={620 + i * 90} y2={190} stroke="#FCD34D" strokeWidth={8} strokeLinecap="round" />
          {[0, 1, 2, 3].map((j) => (
            <ellipse key={j} cx={620 + i * 90 + (j % 2 ? 26 : -26)} cy={220 + j * 52} rx={26} ry={10} fill="#FCD34D" opacity={0.85} transform={"rotate(" + (j % 2 ? 32 : -32) + " " + (620 + i * 90 + (j % 2 ? 26 : -26)) + " " + (220 + j * 52) + ")"} />
          ))}
        </g>
      ))}
      <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">apel 4 gram — butuh sayur, buah &amp; kacang</text>
    </g>
  ),
  water: ({ p, cfg, frame }) => {
    const fill = ease(p, 0.1, 0.85);
    return (
      <g>
        <path d="M380 120 h240 v360 a40 40 0 0 1 -40 40 h-160 a40 40 0 0 1 -40 -40 Z" fill="#FFF7ED" opacity={0.12} stroke="#FFF7ED" strokeWidth={5} />
        <path d={"M396 " + (470 - fill * 330) + " h208 v" + (330 * fill) + " a24 24 0 0 1 -24 24 h-160 a24 24 0 0 1 -24 -24 Z"} fill="#38BDF8" opacity={0.85} />
        {Array.from({ length: 6 }).map((_, i) => {
          const t = ((frame * 0.01 + i * 0.17) % 1);
          return <circle key={i} cx={430 + rnd(i, 61) * 140} cy={460 - t * 300 * fill} r={7} fill="#BAE6FD" opacity={0.9 * (1 - t)} />;
        })}
        <text x={740} y={220} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={52} fill={cfg.accent}>2,7 L</text>
        <text x={740} y={268} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={25} fill="#FFF7ED">per hari</text>
        <text x={740} y={330} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={25} fill="#FDE68A">termasuk dari</text>
        <text x={740} y={362} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={25} fill="#FDE68A">makanan</text>
        <text x={500} y={570} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">minum sebelum haus — haus itu tanda telat</text>
      </g>
    );
  },
  protein: ({ p, cfg, frame }) => (
    <g>
      <g transform={"translate(280 " + (310 + Math.sin(frame / 12) * 5) + ")"}>
        <ellipse cx={0} cy={0} rx={86} ry={104} fill="#FFF7ED" />
        <ellipse cx={0} cy={10} rx={52} ry={62} fill="#FCD34D" />
        <ellipse cx={-18} cy={-8} rx={16} ry={20} fill="#FDE68A" />
      </g>
      <g transform={"translate(560 330) rotate(" + Math.sin(frame / 16) * 4 + ")"}>
        <rect x={-100} y={-70} width={200} height={140} rx={18} fill="#D97706" stroke="#FFF7ED" strokeWidth={4} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={-70 + i * 70} y1={-70} x2={-70 + i * 70} y2={70} stroke="#FFF7ED" strokeWidth={3} opacity={0.5} />
        ))}
        <text x={0} y={110} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#FFF7ED">TEMPE</text>
      </g>
      <g transform="translate(800 300)">
        <rect x={-52} y={-90} width={104} height={180} rx={16} fill="#FFF7ED" opacity={0.92} />
        <rect x={-52} y={-90} width={104} height={52} rx={16} fill={cfg.accent} />
        <text x={0} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#1D0B22">SUSU</text>
      </g>
      <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">telur + tempe + susu = 40 gram sehari</text>
    </g>
  ),
  sugarcube: ({ p, cfg, frame }) => (
    <g>
      {Array.from({ length: 6 }).map((_, i) => {
        const on = ease(p, 0.1 + i * 0.1, 0.35 + i * 0.1);
        const x = 190 + (i % 3) * 92;
        const y = 330 - Math.floor(i / 3) * 84;
        return <rect key={i} x={x} y={y} width={80} height={80} rx={12} fill="#FFF7ED" opacity={0.25 + 0.7 * on} stroke={cfg.accent} strokeWidth={4} transform={"translate(0 " + (1 - on) * 40 + ")"} />;
      })}
      <text x={330} y={480} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={cfg.accent}>25 GRAM</text>
      <text x={330} y={516} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill="#FFF7ED">batas sehari</text>
      <g transform={"translate(700 300) rotate(" + Math.sin(frame / 18) * 3 + ")"}>
        <path d="M-90 -110 h180 v180 a50 50 0 0 1 -50 50 h-80 a50 50 0 0 1 -50 -50 Z" fill="#FDE68A" opacity={0.9} stroke="#FFF7ED" strokeWidth={4} />
        <path d="M90 -60 q60 10 40 70 q-14 44 -70 30" fill="none" stroke="#FFF7ED" strokeWidth={8} />
        <path d="M-70 -110 q30 -40 70 -30" fill="none" stroke="#FFF7ED" strokeWidth={7} strokeLinecap="round" />
      </g>
      <text x={700} y={480} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#EF4444">30 GRAM</text>
      <text x={700} y={516} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill="#FFF7ED">satu gelas teh manis</text>
    </g>
  ),
  greens: ({ p, cfg, frame }) => (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const x = 220 + i * 160;
        const sway = Math.sin(frame / 14 + i * 1.4) * 7;
        return (
          <g key={i} transform={"rotate(" + sway + " " + x + " 320)"}>
            <ellipse cx={x} cy={320} rx={62} ry={104} fill="#22C55E" opacity={0.92} />
            <line x1={x} y1={230} x2={x} y2={410} stroke="#166534" strokeWidth={5} />
            {[0, 1, 2].map((j) => (
              <line key={j} x1={x} y1={270 + j * 46} x2={x + 34} y2={252 + j * 46} stroke="#166534" strokeWidth={4} opacity={0.7} />
            ))}
          </g>
        );
      })}
      <circle cx={820} cy={180} r={52} fill="#F97316" stroke="#FFF7ED" strokeWidth={4} />
      <circle cx={820} cy={180} r={52} fill="none" stroke="#FDBA74" strokeWidth={3} strokeDasharray="4 8" />
      <path d="M820 128 q6 -26 30 -30" fill="none" stroke="#22C55E" strokeWidth={7} strokeLinecap="round" />
      <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">bayam + kacang + jeruk — folat dari sekitarmu</text>
    </g>
  ),
  rise: ({ p, cfg }) => {
    const draw = ease(p, 0.08, 0.85);
    return (
      <g>
        <path d="M170 90 L170 510 L880 510" stroke="#FFF7ED" strokeWidth={4} fill="none" opacity={0.6} />
        <path d="M170 430 C360 420 520 340 690 220 C760 170 820 140 870 120" fill="none" stroke={cfg.accent} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        {[[170, 430], [345, 415], [520, 340], [690, 220], [870, 120]].map((pt, i) => {
          const o = ease(p, 0.1 + i * 0.16, 0.26 + i * 0.16);
          return <circle key={i} cx={pt[0]} cy={pt[1]} r={13} fill="#FFF7ED" opacity={o} stroke={cfg.accent} strokeWidth={5} />;
        })}
        <text x={500} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill={cfg.accent}>mesin tubuh memanas — lapar itu normal</text>
      </g>
    );
  },
  crave: ({ p, cfg, frame }) => (
    <g>
      <g transform={"translate(500 300) rotate(" + Math.sin(frame / 20) * 2 + ")"}>
        {[0, 1, 2, 3].map((i) => {
          const on = ease(p, 0.1 + i * 0.12, 0.4 + i * 0.12);
          return <rect key={i} x={-190 + i * 100} y={-70} width={88} height={140} rx={14} fill="#78350F" stroke="#FFF7ED" strokeWidth={4} opacity={0.3 + 0.7 * on} transform={"translate(0 " + (1 - on) * 30 + ")"} />;
        })}
        <text x={0} y={120} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#FCD34D">Mg</text>
      </g>
      {Array.from({ length: 5 }).map((_, i) => {
        const t = ((frame * 0.01 + i * 0.2) % 1);
        return <path key={i} d={"M" + (330 + i * 90) + " " + (140 - t * 60) + " l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5 Z"} fill="#FDE68A" opacity={0.9 * (1 - t)} />;
      })}
      <text x={500} y={480} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">magnesium turun saat PMS</text>
    </g>
  ),
  breakfast: ({ p, cfg, frame }) => (
    <g>
      <g transform={"rotate(" + frame * 0.2 + " 760 170)"}>
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={i} x1={760} y1={70} x2={760} y2={40} stroke="#FCD34D" strokeWidth={8} strokeLinecap="round" transform={"rotate(" + i * 36 + " 760 170)"} />
        ))}
      </g>
      <circle cx={760} cy={170} r={62} fill="#FCD34D" />
      <circle cx={340} cy={340} r={150} fill="#FFF7ED" opacity={0.95} />
      <circle cx={340} cy={340} r={112} fill="none" stroke="#D6D3D1" strokeWidth={4} />
      <ellipse cx={300} cy={330} rx={62} ry={76} fill="#FFF7ED" stroke="#E7E5E4" strokeWidth={3} />
      <ellipse cx={300} cy={338} rx={34} ry={42} fill="#F59E0B" />
      <rect x={400} y={300} width={90} height={70} rx={12} fill="#D97706" stroke="#FFF7ED" strokeWidth={3} transform={"rotate(" + Math.sin(frame / 16) * 3 + " 445 335)"} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={"M" + (250 + i * 90) + " 240 c -14 -26 14 -38 0 -64 c -12 -22 10 -36 2 -58"} fill="none" stroke="#FFF7ED" strokeWidth={7} strokeLinecap="round" opacity={0.3 + 0.2 * Math.sin(frame / 16 + i * 2)} strokeDasharray="8 12" strokeDashoffset={-frame * 1.2} />
      ))}
      <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">telur + tempe pagi — kenyang lama</text>
    </g>
  ),
  mag: ({ p, cfg, frame }) => (
    <g>
      <path d="M660 90 a110 110 0 1 0 80 190 a88 88 0 1 1 -80 -190 Z" fill="#FDE68A" />
      {Array.from({ length: 12 }).map((_, i) => (
        <circle key={i} cx={90 + rnd(i, 71) * 460} cy={80 + rnd(i, 72) * 260} r={3.4} fill="#FFF7ED" opacity={0.35 + 0.55 * Math.abs(Math.sin(frame / 14 + i * 1.9))} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 180 + (i % 3) * 150;
        const y = 380 + Math.floor(i / 3) * 110;
        const bob = Math.sin(frame / 11 + i * 1.7) * 5;
        return <ellipse key={i} cx={x} cy={y + bob} rx={42} ry={28} fill={i % 2 ? "#D97706" : "#92400E"} stroke="#FFF7ED" strokeWidth={3} transform={"rotate(" + (i * 24) + " " + x + " " + (y + bob) + ")"} />;
      })}
      <circle cx={700} cy={430} r={46} fill="#FCD34D" stroke="#FFF7ED" strokeWidth={4} />
      <text x={700} y={446} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#78350F">Mg</text>
      <text x={500} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">kacang & biji labu — tidur nyenyak</text>
    </g>
  ),
  fish: ({ p, cfg, frame }) => (
    <g>
      <g transform={"translate(" + (250 + Math.sin(frame / 18) * 40) + " 300)"}>
        <ellipse cx={0} cy={0} rx={130} ry={62} fill={cfg.accent} stroke="#FFF7ED" strokeWidth={4} />
        <path d="M120 0 L190 -52 L190 52 Z" fill={cfg.accent} stroke="#FFF7ED" strokeWidth={4} />
        <circle cx={-72} cy={-12} r={11} fill="#1C0A00" />
        <path d="M-20 -40 q30 40 0 80" fill="none" stroke="#FFF7ED" strokeWidth={5} opacity={0.7} />
        <path d="M20 -44 q30 44 0 88" fill="none" stroke="#FFF7ED" strokeWidth={5} opacity={0.7} />
      </g>
      {Array.from({ length: 6 }).map((_, i) => {
        const t = ((frame * 0.012 + i * 0.16) % 1);
        return <circle key={i} cx={620 + i * 40} cy={480 - t * 320} r={10 - t * 4} fill="#BAE6FD" opacity={0.85 * (1 - t)} />;
      })}
      <circle cx={760} cy={180} r={64} fill="none" stroke={cfg.accent} strokeWidth={5} strokeDasharray="6 10" />
      <text x={760} y={196} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={cfg.accent}>Ω3</text>
      <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">ikan 2× seminggu — bahan baku otak</text>
    </g>
  ),
  coffee: ({ p, cfg, frame }) => (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const on = ease(p, 0.1 + i * 0.14, 0.4 + i * 0.14);
        return (
          <g key={i} opacity={0.35 + 0.65 * on}>
            <rect x={150 + i * 180} y={300} width={130} height={110} rx={16} fill={i < 3 ? cfg.accent : "#A8A29E"} stroke="#FFF7ED" strokeWidth={4} />
            <path d={"M" + (280 + i * 180) + " 320 q44 8 30 60 q-10 34 -52 26"} fill="none" stroke="#FFF7ED" strokeWidth={7} />
            <text x={215 + i * 180} y={470} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#FFF7ED">{100 * (i + 1)} MG</text>
          </g>
        );
      })}
      {[0, 1, 2].map((i) => (
        <path key={i} d={"M" + (300 + i * 180) + " 250 c -18 -34 18 -50 0 -84 c -14 -26 12 -44 4 -66"} fill="none" stroke="#FFF7ED" strokeWidth={7} strokeLinecap="round" opacity={0.3 + 0.2 * Math.sin(frame / 15 + i * 2)} strokeDasharray="8 12" strokeDashoffset={-frame * 1.2} />
      ))}
      <text x={500} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">cangkir keempat masih aman — kelima, hati-hati</text>
    </g>
  ),
  tea: ({ p, cfg, frame }) => (
    <g>
      <g transform={"translate(300 320) rotate(" + Math.sin(frame / 18) * 3 + ")"}>
        <path d="M-110 -90 h220 v150 a60 60 0 0 1 -60 60 h-100 a60 60 0 0 1 -60 -60 Z" fill="#FDE68A" opacity={0.9} stroke="#FFF7ED" strokeWidth={4} />
        <path d="M110 -40 q64 10 44 74 q-14 46 -74 32" fill="none" stroke="#FFF7ED" strokeWidth={8} />
        <path d="M-80 -90 q20 -34 50 -24" fill="none" stroke="#FFF7ED" strokeWidth={7} strokeLinecap="round" />
      </g>
      <circle cx={700} cy={300} r={130} fill="rgba(20,6,24,.8)" stroke={cfg.accent} strokeWidth={5} />
      <line x1={700} y1={300} x2={700} y2={200} stroke={cfg.accent} strokeWidth={8} strokeLinecap="round" transform={"rotate(" + frame * 0.4 + " 700 300)"} />
      <line x1={700} y1={300} x2={770} y2={300} stroke="#FFF7ED" strokeWidth={8} strokeLinecap="round" />
      <circle cx={700} cy={300} r={12} fill={cfg.accent} />
      <text x={700} y={470} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={cfg.accent}>1–2 JAM</text>
      <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">tanin mengikat zat besi — beri jarak</text>
    </g>
  ),
  gut: ({ p, cfg, frame }) => (
    <g>
      <path d="M250 180 q250 -70 500 0 q-250 70 -500 0 M250 300 q250 -70 500 0 q-250 70 -500 0 M250 420 q250 -70 500 0 q-250 70 -500 0" fill="none" stroke="#FDA4AF" strokeWidth={16} strokeLinecap="round" opacity={0.85} />
      {Array.from({ length: 10 }).map((_, i) => {
        const t = ((frame * 0.008 + i * 0.1) % 1);
        const x = 250 + t * 500;
        const y = 180 + (i % 3) * 120 + Math.sin(t * 6.28 + i) * 18;
        return <circle key={i} cx={x} cy={y} r={12} fill={cfg.accent} stroke="#FFF7ED" strokeWidth={3} opacity={0.9} />;
      })}
      <circle cx={500} cy={120} r={10} fill={cfg.accent} opacity={0.9} />
      <text x={500} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">tempe & yoghurt — makanan bakteri baik</text>
    </g>
  ),
  mealclock: ({ p, cfg, frame }) => (
    <g>
      <circle cx={500} cy={300} r={180} fill="rgba(20,6,24,.8)" stroke={cfg.accent} strokeWidth={5} />
      {[0, 1, 2].map((i) => {
        const ang = (i * 120 - 90) * Math.PI / 180;
        const x = 500 + 180 * Math.cos(ang);
        const y = 300 + 180 * Math.sin(ang);
        return <circle key={i} cx={x} cy={y} r={26} fill={i === 0 ? "#FCD34D" : i === 1 ? cfg.accent : "#6EE7B7"} stroke="#FFF7ED" strokeWidth={3} />;
      })}
      <line x1={500} y1={300} x2={500} y2={160} stroke="#FFF7ED" strokeWidth={9} strokeLinecap="round" transform={"rotate(" + frame * 0.5 + " 500 300)"} />
      <circle cx={500} cy={300} r={14} fill={cfg.accent} />
      <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill={cfg.accent}>tiga kali sehari — tubuhmu suka jadwal</text>
    </g>
  ),
  pair: ({ p, cfg, frame }) => (
    <g>
      <circle cx={300} cy={300} r={128} fill="rgba(34,197,94,.18)" stroke="#22C55E" strokeWidth={5} />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={300} cy={240 + i * 60} rx={52} ry={26} fill="#22C55E" opacity={0.9} transform={"rotate(" + (i * 30 - 30) + " 300 " + (240 + i * 60) + ")"} />
      ))}
      <circle cx={700} cy={300} r={128} fill="rgba(239,68,68,.16)" stroke="#EF4444" strokeWidth={5} />
      <circle cx={700} cy={300} r={72} fill="#EF4444" stroke="#FFF7ED" strokeWidth={4} />
      <path d="M700 228 q8 -30 34 -36" fill="none" stroke="#22C55E" strokeWidth={7} strokeLinecap="round" />
      <text x={500} y={322} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={72} fill="#FDE68A">+</text>
      <text x={300} y={480} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={25} fill="#FFF7ED">BAYAM — zat besi</text>
      <text x={700} y={480} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={25} fill="#FFF7ED">TOMAT — vitamin C</text>
      <text x={500} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill={cfg.accent}>pasangan tepat — serapan naik</text>
    </g>
  ),
  night: ({ p, cfg, frame }) => (
    <g>
      <path d="M640 84 a120 120 0 1 0 88 208 a96 96 0 1 1 -88 -208 Z" fill="#FDE68A" />
      {Array.from({ length: 12 }).map((_, i) => (
        <circle key={i} cx={90 + rnd(i, 81) * 480} cy={70 + rnd(i, 82) * 280} r={3.4} fill="#FFF7ED" opacity={0.35 + 0.55 * Math.abs(Math.sin(frame / 14 + i * 1.9))} />
      ))}
      {["Z", "Z", "Z"].map((z, i) => (
        <text key={i} x={700 + i * 52} y={300 - ((frame * 0.7 + i * 44) % 130)} fontFamily={FONT} fontWeight={800} fontSize={34 + i * 10} fill="#C4B5FD" opacity={0.9 - i * 0.2}>{z}</text>
      ))}
      <circle cx={300} cy={330} r={150} fill="#FFF7ED" opacity={0.95} />
      <circle cx={300} cy={330} r={112} fill="none" stroke="#D6D3D1" strokeWidth={4} />
      <ellipse cx={270} cy={320} rx={52} ry={66} fill="#FFF7ED" stroke="#E7E5E4" strokeWidth={3} />
      <ellipse cx={270} cy={328} rx={28} ry={36} fill="#F59E0B" />
      <rect x={360} y={300} width={80} height={60} rx={12} fill="#D97706" stroke="#FFF7ED" strokeWidth={3} />
      <text x={380} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">laparmu berubah semalam</text>
    </g>
  ),
  late: ({ p, cfg, frame }) => (
    <g>
      <circle cx={500} cy={290} r={170} fill="rgba(20,6,24,.8)" stroke={cfg.accent} strokeWidth={5} />
      <line x1={500} y1={290} x2={500} y2={170} stroke={cfg.accent} strokeWidth={9} strokeLinecap="round" transform={"rotate(" + (frame * 0.25) + " 500 290)"} />
      <line x1={500} y1={290} x2={590} y2={290} stroke="#FFF7ED" strokeWidth={9} strokeLinecap="round" />
      <circle cx={500} cy={290} r={14} fill={cfg.accent} />
      <circle cx={330} cy={470} r={40} fill="#FDBA74" stroke="#FFF7ED" strokeWidth={3} />
      <circle cx={670} cy={470} r={40} fill="#C4B5FD" stroke="#FFF7ED" strokeWidth={3} />
      <text x={330} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill="#FFF7ED">MAKAN MALAM</text>
      <text x={670} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill="#FFF7ED">TIDUR</text>
      <text x={500} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FDE68A">beri jarak 2–3 jam sebelum tidur</text>
    </g>
  ),
  myplate: ({ p, cfg }) => {
    const a = ease(p, 0.1, 0.6);
    return (
      <g>
        <circle cx={500} cy={310} r={210} fill="#FFF7ED" opacity={0.95} />
        <circle cx={500} cy={310} r={168} fill="none" stroke="#D6D3D1" strokeWidth={4} />
        <path d="M500 142 A168 168 0 0 1 500 478 Z" fill="#22C55E" opacity={0.25 + 0.65 * a} />
        <path d="M500 478 A168 168 0 0 1 332 310 L500 310 Z" fill="#F59E0B" opacity={0.25 + 0.65 * ease(p, 0.3, 0.8)} />
        <path d="M500 478 A168 168 0 0 0 668 310 L500 310 Z" fill="#D97706" opacity={0.25 + 0.65 * ease(p, 0.45, 0.9)} />
        <line x1={500} y1={142} x2={500} y2={478} stroke="#FFF7ED" strokeWidth={5} />
        <line x1={500} y1={310} x2={332} y2={310} stroke="#FFF7ED" strokeWidth={5} />
        <line x1={500} y1={310} x2={668} y2={310} stroke="#FFF7ED" strokeWidth={5} />
        <text x={620} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#166534">½ SAYUR</text>
        <text x={620} y={332} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#166534">& BUAH</text>
        <text x={420} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#92400E">¼ KARBO</text>
        <text x={590} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#92400E">¼ LAUK</text>
        <text x={500} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">satu piring benar &gt; sepuluh aplikasi kalori</text>
      </g>
    );
  },
  full: ({ p, cfg, frame }) => {
    const fill = ease(p, 0.1, 0.85);
    return (
      <g>
        <rect x={200} y={150} width={600} height={90} rx={24} fill="#FFF7ED" opacity={0.14} />
        <rect x={200} y={150} width={600 * fill} height={90} rx={24} fill={cfg.accent} />
        <text x={500} y={208} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill="#FFF7ED">KENYANG {Math.round(fill * 100)}%</text>
        {[0, 1, 2, 3, 4].map((i) => {
          const on = ease(p, 0.15 + i * 0.12, 0.4 + i * 0.12);
          return (
            <g key={i} opacity={0.3 + 0.7 * on}>
              <circle cx={300 + i * 100} cy={340} r={34} fill="#22C55E" stroke="#FFF7ED" strokeWidth={3} />
              <path d={"M" + (286 + i * 100) + " 340 l10 12 l20 -24"} fill="none" stroke="#FFF7ED" strokeWidth={5} strokeLinecap="round" />
            </g>
          );
        })}
        <text x={500} y={470} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#FFF7ED">serat dicerna perlahan — kenyang lama</text>
        <text x={500} y={520} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill={cfg.accent}>sayur tiap makan, buah ganti camilan</text>
      </g>
    );
  },
  scale2: ({ p, cfg }) => {
    const g = ease(p, 0.1, 0.7);
    return (
      <g>
        <line x1={180} y1={470} x2={820} y2={470} stroke="#FFF7ED" strokeWidth={4} opacity={0.5} />
        <rect x={230} y={470 - 8 * g} width={190} height={8 * g} fill={cfg.accent} />
        <rect x={580} y={470 - 64 * g} width={190} height={64 * g} fill={cfg.accent} />
        <text x={325} y={430} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#FFF7ED">0,5 MM</text>
        <text x={325} y={530} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={25} fill={cfg.accent}>kelopak mata — setipis kertas</text>
        <text x={675} y={360} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#FFF7ED">4 MM</text>
        <text x={675} y={530} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={25} fill={cfg.accent}>telapak kaki — 8× lebih tebal</text>
        <path d="M325 180 L675 180 M500 180 l0 44 M462 236 L500 196 L538 236" fill="none" stroke="#FDE68A" strokeWidth={6} strokeLinecap="round" opacity={ease(p, 0.5, 0.9)} />
      </g>
    );
  },
};

export const SceneVisual: React.FC<{ cfg: SegCfg; seg: number; layout: "long" | "short"; progress: number }> = ({ cfg, progress }) => {
  const frame = useCurrentFrame();
  const Comp = T[cfg.template] ?? T.layers;
  const zoom = 1 + progress * 0.05;
  // ATURAN EDIT BARU 2026-12-07 22:46 WIB: tiap frame MAKSIMAL 4 DETIK lalu
  // ganti frame baru — potongan kamera tiap 120 frame (4 dtk @30fps): wide,
  // close-up kiri, close-up kanan, transisi halus 10 frame. Tidak ada frame
  // berulang dalam satu video.
  const SHOTS = [
    { s: 1, x: 0, y: 0 },
    { s: 1.18, x: -58, y: -16 },
    { s: 1.18, x: 58, y: 14 },
  ];
  const block = Math.floor(frame / 120);
  const shot = block % 3;
  const prev = (shot + 2) % 3;
  const bt = interpolate(frame % 120, [0, 10], [0, 1], clamp);
  const cur = SHOTS[shot];
  const prv = SHOTS[prev];
  const cs = prv.s + (cur.s - prv.s) * bt;
  const cx = prv.x + (cur.x - prv.x) * bt;
  const cy = prv.y + (cur.y - prv.y) * bt;
  return (
    <div style={{ position: "absolute", inset: 0, transform: "translate(" + cx + "px, " + cy + "px) scale(" + cs + ")" }}>
      <div style={{ position: "absolute", inset: 0, transform: "scale(" + zoom + ")" }}>
        <svg viewBox="0 0 1000 620" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <Particles n={16} color={cfg.accent} frame={frame} />
          <Comp cfg={cfg} p={progress} frame={frame} />
          <Mira pose={cfg.pose} frame={frame} accent={cfg.accent} />
        </svg>
      </div>
    </div>
  );
};

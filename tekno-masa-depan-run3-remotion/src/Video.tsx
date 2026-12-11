import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { FONT } from "./fonts";
import { CFG } from "./config";
import { Headline, Mascot, SceneVisual, StatChip } from "./Scene";
import data from "./data.json";

export const FPS = 30;

export const Watermark: React.FC<{ layout: "long" | "short" }> = ({ layout }) => (
  <div
    style={{
      position: "absolute",
      top: layout === "long" ? 40 : 54,
      right: layout === "long" ? 54 : 56,
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: layout === "long" ? 29 : 34,
      color: "#FFFFFF",
      opacity: 0.55,
      letterSpacing: 1,
      textShadow: "0 2px 8px rgba(0,0,0,.6)",
    }}
  >
    🤖 Tekno Masa Depan
  </div>
);

export const Bg: React.FC<{ accent: string; dim?: boolean }> = ({ accent, dim }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(1200px 700px at 78% 18%, ${accent}26, transparent 60%), radial-gradient(1000px 800px at 12% 88%, #0EA5E922, transparent 60%), linear-gradient(160deg, #050A1E 0%, #0A1233 55%, #050A1E 100%)`,
      opacity: dim ? 0.55 : 1,
    }}
  />
);

// Kamera fase (aturan edit baru 2026-12-07: frame baru tiap <=4 detik):
// tiap 105 frame (3,5 dtk) komposisi bergeser — slow zoom / pan bergantian
// (Gaya Zack: slow zoom/pan, close-up + highlight). Fase 0: zoom-in pelan,
// fase 1: pan kiri + zoom, fase 2: zoom-out + pan kanan.
export const PhaseCam: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const phase = Math.floor(frame / 105) % 3;
  const p = (frame % 105) / 105;
  let transform = "";
  if (phase === 0) transform = `scale(${1 + 0.07 * p}) translate(0px, 0px)`;
  else if (phase === 1) transform = `scale(${1.07 + 0.05 * p}) translate(${-42 * p}px, ${-12 * p}px)`;
  else transform = `scale(${1.12 - 0.12 * p}) translate(${42 * (1 - p) - 42}px, ${10 * p}px)`;
  return (
    <div style={{ position: "absolute", inset: 0, transform, transformOrigin: "50% 42%" }}>
      {children}
    </div>
  );
};

// KOMBINASI: kartun/animasi 3D adalah visual utama; footage bebas lisensi
// (segmen 3, 15, 24) dipakai sebagai lapisan latar di bawah animasi.
// Tiap segmen = adegan animasi SVG/CSS yang menggambarkan isi narasinya
// (>=3 lapis gerak). Angka hanya penegas kecil terintegrasi (StatChip /
// label dalam adegan). Maskot "Tetes" menemani narasi dan bereaksi per
// segmen. Cross-fade antar segmen.
export const SegmentScene: React.FC<{
  seg: number;
  dur: number;
  layout: "long" | "short";
}> = ({ seg, dur, layout }) => {
  const frame = useCurrentFrame();
  const cfg = CFG[seg];
  const progress = dur > 0 ? frame / dur : 0;
  const phase = Math.floor(frame / 105) % 3;
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [Math.max(12, dur - 12), dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      {cfg.footage ? (
        <>
          <OffthreadVideo
            src={staticFile(cfg.footage)}
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.7 }}
          />
          <AbsoluteFill style={{ background: "rgba(10,6,16,0.42)" }} />
          <Bg accent={cfg.accent} dim />
        </>
      ) : (
        <Bg accent={cfg.accent} />
      )}
      <div style={{ position: "absolute", inset: 0, opacity: Math.min(fadeIn, fadeOut) }}>
        <PhaseCam>
          <SceneVisual cfg={cfg} seg={seg} layout={layout} progress={progress} phase={phase} />
        </PhaseCam>
      </div>
      <Mascot mood={cfg.mood} layout={layout} phase={phase} />
      <StatChip cfg={cfg} layout={layout} />
      <Headline cfg={cfg} seg={seg} layout={layout} total={25} />
    </AbsoluteFill>
  );
};

export const SubtitleLine: React.FC<{ text: string; layout: "long" | "short" }> = ({ text, layout }) => {
  const long = layout === "long";
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          ...(long ? { bottom: 54 } : { top: Math.round(2560 * 0.8) }),
          display: "flex",
          justifyContent: "center",
          padding: "0 60px",
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: long ? 600 : 700,
            fontSize: long ? 50 : 42,
            lineHeight: 1.28,
            color: "#FFFFFF",
            textAlign: "center",
            whiteSpace: "pre-line",
            maxWidth: long ? 1560 : 1280,
            textShadow:
              "3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000, 0 0 22px rgba(0,0,0,.85), 0 8px 26px rgba(0,0,0,.7)",
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const backsoundVolume = (total: number) => (f: number) => {
  const fadeIn = Math.min(1, f / 45);
  const fadeOut = Math.min(1, Math.max(0, (total - f) / 90));
  return 0.12 * fadeIn * fadeOut;
};

export const LongVideo: React.FC = () => {
  const total = data.totalLong;
  return (
    <AbsoluteFill style={{ backgroundColor: "#050A1E" }}>
      <Audio src={staticFile("audio/backsound.mp3")} loop volume={backsoundVolume(total)} />
      {data.segments.map((s) => (
        <Sequence key={s.i} from={s.start} durationInFrames={s.dur}>
          <SegmentScene seg={s.i} dur={s.dur} layout="long" />
        </Sequence>
      ))}
      {data.segments.map((s) => (
        <Sequence key={`a${s.i}`} from={s.start} durationInFrames={s.dur}>
          <Audio src={staticFile(s.audio)} />
        </Sequence>
      ))}
      {data.subsLong.map((c, i) => (
        <Sequence key={i} from={c.from} durationInFrames={Math.max(1, c.to - c.from)}>
          <SubtitleLine text={c.text} layout="long" />
        </Sequence>
      ))}
      <Watermark layout="long" />
    </AbsoluteFill>
  );
};

export const ShortVideo: React.FC = () => {
  const total = data.totalShort;
  return (
    <AbsoluteFill style={{ backgroundColor: "#050A1E" }}>
      <Audio src={staticFile("audio/backsound.mp3")} loop volume={backsoundVolume(total)} />
      {data.shortIdx.map((segNum, pos) => (
        <Sequence key={segNum} from={data.shortStarts[pos]} durationInFrames={data.shortDurs[pos]}>
          <SegmentScene seg={segNum} dur={data.shortDurs[pos]} layout="short" />
        </Sequence>
      ))}
      {data.shortIdx.map((segNum, pos) => (
        <Sequence key={`a${segNum}`} from={data.shortStarts[pos]} durationInFrames={data.shortDurs[pos]}>
          <Audio src={staticFile(`audio/seg-${String(segNum).padStart(2, "0")}.mp3`)} />
        </Sequence>
      ))}
      {data.subsShort.map((c, i) => (
        <Sequence key={i} from={c.from} durationInFrames={Math.max(1, c.to - c.from)}>
          <SubtitleLine text={c.text} layout="short" />
        </Sequence>
      ))}
      <Watermark layout="short" />
    </AbsoluteFill>
  );
};

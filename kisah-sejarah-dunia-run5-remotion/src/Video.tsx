import React from "react";
import {
  AbsoluteFill,
  Audio,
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
// Aturan edit baru 2026-12-07 22:46 WIB: tiap adegan/frame MAKSIMAL 4 DETIK
// lalu frame BARU. Satu segmen dipotong jadi shot-shot 4 detik (120 frame):
// shot 0 = wide, shot 1 = zoom menengah, shot 2 = close-up + highlight fokus.
export const SHOT_FRAMES = 120;
const SHOTS = [
  { scale: 1.0, x: 0, y: 0 },
  { scale: 1.18, x: -52, y: 14 },
  { scale: 1.32, x: 44, y: -18 },
];
const SHOTS_SHORT = [
  { scale: 1.0, x: 0, y: 0 },
  { scale: 1.12, x: -40, y: 20 },
  { scale: 1.22, x: 36, y: -24 },
];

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
      opacity: 0.5,
      letterSpacing: 1,
      textShadow: "0 2px 8px rgba(0,0,0,.6)",
    }}
  >
    📜 Kisah Sejarah Dunia
  </div>
);

export const Bg: React.FC<{ accent: string }> = ({ accent }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(1200px 700px at 78% 18%, ${accent}26, transparent 60%), radial-gradient(1000px 800px at 12% 88%, #7C4A2122, transparent 60%), linear-gradient(160deg, #0B1026 0%, #1A2340 55%, #0B1026 100%)`,
    }}
  />
);

// 100% motion grafis ilustratif: every segment is an animated illustrative
// scene (no photo cards, no footage). Slow zoom/pan per Gaya Zack + shot baru
// tiap 4 detik + maskot sejarawan yang bergerak & bereaksi.
export const SegmentScene: React.FC<{
  seg: number;
  dur: number;
  layout: "long" | "short";
}> = ({ seg, dur, layout }) => {
  const frame = useCurrentFrame();
  const cfg = CFG[seg];
  const progress = dur > 0 ? frame / dur : 0;
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [Math.max(12, dur - 12), dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Shot 4 detik: transisi halus 12 frame dari shot sebelumnya ke shot kini.
  const shotIdx = Math.floor(frame / SHOT_FRAMES) % 3;
  const prevIdx = (shotIdx + 2) % 3;
  const shotFrame = frame % SHOT_FRAMES;
  const blend = interpolate(shotFrame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const table = layout === "long" ? SHOTS : SHOTS_SHORT;
  const cur = table[shotIdx];
  const prev = table[prevIdx];
  const scale = prev.scale + (cur.scale - prev.scale) * blend;
  const tx = prev.x + (cur.x - prev.x) * blend;
  const ty = prev.y + (cur.y - prev.y) * blend;
  return (
    <AbsoluteFill>
      <Bg accent={cfg.accent} />
      <div style={{ position: "absolute", inset: 0, opacity: Math.min(fadeIn, fadeOut), transform: `scale(${scale}) translate(${tx}px, ${ty}px)`, transformOrigin: "50% 42%" }}>
        <SceneVisual cfg={cfg} seg={seg} layout={layout} progress={progress} shot={shotIdx} />
      </div>
      <StatChip cfg={cfg} seg={seg} layout={layout} progress={progress} />
      <Headline cfg={cfg} seg={seg} layout={layout} />
      <Mascot cfg={cfg} layout={layout} shot={shotIdx} />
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
            fontWeight: 700,
            fontSize: long ? 48 : 44,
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
    <AbsoluteFill style={{ backgroundColor: "#0B1026" }}>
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
    <AbsoluteFill style={{ backgroundColor: "#0B1026" }}>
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

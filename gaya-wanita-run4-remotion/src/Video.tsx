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
import { Headline, SceneVisual, StatChip } from "./Scene";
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
      fontSize: layout === "long" ? 27 : 33,
      color: "#FFFFFF",
      opacity: 0.5,
      letterSpacing: 1,
      textShadow: "0 2px 8px rgba(0,0,0,.6)",
    }}
  >
    🌸 Gaya Wanita Hari Ini
  </div>
);

export const Bg: React.FC<{ accent: string }> = ({ accent }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(1200px 700px at 80% 14%, ${accent}2b, transparent 60%), radial-gradient(1000px 800px at 10% 90%, #F472B61f, transparent 60%), linear-gradient(160deg, #1D0B22 0%, #2A1133 55%, #1D0B22 100%)`,
    }}
  />
);

// 100% motion grafis ilustratif: no photos, no footage, no product shots.
// Every segment is an animated illustrative scene; the fact number lives in a
// compact StatChip panel. Smooth cross-fade at segment boundaries.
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
  const long = layout === "long";
  return (
    <AbsoluteFill>
      <Bg accent={cfg.accent} />
      <div style={{ position: "absolute", inset: 0, opacity: Math.min(fadeIn, fadeOut) }}>
        <div
          style={{
            position: "absolute",
            left: long ? 210 : 70,
            right: long ? 210 : 70,
            top: long ? 128 : 290,
            height: long ? 700 : 1240,
          }}
        >
          <SceneVisual cfg={cfg} seg={seg} layout={layout} progress={progress} />
        </div>
      </div>
      <StatChip cfg={cfg} layout={layout} />
      <Headline cfg={cfg} layout={layout} />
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
          ...(long ? { bottom: 46 } : { top: Math.round(2560 * 0.8) }),
          display: "flex",
          justifyContent: "center",
          padding: "0 60px",
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            // ATURAN EDIT BARU 2026-12-07 22:46 WIB: subtitle WAJIB Poppins Bold.
            fontWeight: 700,
            fontSize: long ? 48 : 42,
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
    <AbsoluteFill style={{ backgroundColor: "#1D0B22" }}>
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
    <AbsoluteFill style={{ backgroundColor: "#1D0B22" }}>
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

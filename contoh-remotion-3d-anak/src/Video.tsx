// @ts-nocheck
// Contoh Remotion 3D ANAK — "Why Is the Sky Blue?" Kai & Leo original chibi kids.
// Bright, friendly, Made-for-Kids style. Deterministic per-frame animation.
import React from "react";
import {
  AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import scenesData from "../scenes.json";

const FPS = 30;
const GAP = 0.25;
type Scene = { text: string; file: string; dur: number };
const SCENES = scenesData as Scene[];
const STARTS: number[] = [];
let acc = 0;
for (const s of SCENES) { STARTS.push(acc); acc += s.dur + GAP; }
export const TOTAL_SEC = acc + 0.4;
export const TOTAL_FRAMES = Math.ceil(TOTAL_SEC * FPS);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { v = clamp01(v); return v * v * (3 - 2 * v); };
const rng = (seed: number) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---------- textures ----------
const texCache: Record<string, THREE.Texture> = {};
function makeTex(key: string, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  rx = 1, ry = 1, w = 512, h = 512): THREE.Texture | undefined {
  const k = `${key}|${rx}x${ry}`;
  if (texCache[k]) return texCache[k];
  if (typeof document === "undefined") return undefined;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const g = cv.getContext("2d"); if (!g) return undefined;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texCache[k] = t; return t;
}
const gradTex = (top: string, mid: string, bot: string) => makeTex(`grad${top}${mid}${bot}`, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, 1, 1, 64, 512);
const grassTex = (rx = 7, ry = 7) => makeTex("grass", (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "#7ed957"); gr.addColorStop(1, "#4caf3c");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const R = rng(21);
  for (let i = 0; i < 5200; i++) {
    g.strokeStyle = ["#9bf07a", "#3f9e2e", "#c0f79a", "#5fc84b"][Math.floor(R() * 4)];
    g.globalAlpha = 0.5 + R() * 0.5; g.lineWidth = 2;
    const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 8, y - 7 - R() * 10); g.stroke();
  }
  g.globalAlpha = 1;
}, rx, ry);
const woodTex = (rx = 2, ry = 1) => makeTex("wood", (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "#c98a52"); gr.addColorStop(1, "#a86a38");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const R = rng(51);
  for (let p = 0; p < 4; p++) {
    g.fillStyle = "rgba(90,55,25,.5)"; g.fillRect(0, p * h / 4, w, 4);
    for (let i = 0; i < 18; i++) {
      g.strokeStyle = `rgba(120,75,35,${0.25 + R() * 0.35})`; g.lineWidth = 1 + R() * 3;
      const y = p * h / 4 + R() * h / 4; g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(w * .3, y + (R() - .5) * 12, w * .7, y + (R() - .5) * 12, w, y); g.stroke();
    }
  }
}, rx, ry);

// ---------- primitives ----------
const M = ({ c, r = 0.6, map, e, ei = 0.55, op }: any) => (
  <meshStandardMaterial color={map ? "#ffffff" : c} map={map} roughness={r} metalness={0.02}
    emissive={e || "#000000"} emissiveIntensity={e ? ei : 0}
    transparent={op !== undefined} opacity={op === undefined ? 1 : op} />
);
const Sph = ({ p, s, c, r, map, e, op, rot }: any) => (
  <mesh position={p} scale={s} rotation={rot || [0, 0, 0]}><sphereGeometry args={[1, 28, 22]} /><M c={c} r={r} map={map} e={e} op={op} /></mesh>
);
const Box = ({ p, s, c, rot, r, map }: any) => (
  <mesh position={p} scale={s} rotation={rot || [0, 0, 0]}><boxGeometry args={[1, 1, 1]} /><M c={c} r={r} map={map} /></mesh>
);
const Cyl = ({ p, s, c, rot, r, map, e, op }: any) => (
  <mesh position={p} scale={s} rotation={rot || [0, 0, 0]}><cylinderGeometry args={[1, 1, 1, 24]} /><M c={c} r={r} map={map} e={e} op={op} /></mesh>
);
const Cone = ({ p, s, c, rot, seg = 28, map, e, op }: any) => (
  <mesh position={p} scale={s} rotation={rot || [0, 0, 0]}><coneGeometry args={[1, 1, seg]} /><M c={c} map={map} e={e} op={op} /></mesh>
);
const Tor = ({ p, s, c, rot, r, arc }: any) => (
  <mesh position={p} scale={s} rotation={rot || [0, 0, 0]}><torusGeometry args={[1, 0.22, 14, 40, arc || Math.PI * 2]} /><M c={c} r={r} /></mesh>
);
const Shadow = ({ p, s, o = 0.28 }: any) => (
  <group position={p}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[s[0] * 1.35, s[1] * 1.35, 1]}>
      <circleGeometry args={[1, 32]} /><meshBasicMaterial color="#1c4a12" transparent opacity={o * 0.45} depthWrite={false} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={s}>
      <circleGeometry args={[1, 32]} /><meshBasicMaterial color="#1c4a12" transparent opacity={o} depthWrite={false} />
    </mesh>
  </group>
);

// ---------- Kai & Leo: original chibi kids ----------
// Kai: red shirt, blue pants, black spiky hair. Leo: yellow shirt, green pants, brown curly hair.
type Expr = "happy" | "wow" | "think" | "laugh";
type Act = "pointUp" | "wave" | "jump" | "clap" | "think" | "present" | "armsUp" | "dance" | "lookUp";
const Kid: React.FC<{ f: number; who: "kai" | "leo"; expr: Expr; act: Act; pos?: number[]; ry?: number; scale?: number; ph?: number }> =
  ({ f, who, expr, act, pos = [0, 0, 0], ry = 0, scale = 1, ph = 0 }) => {
    const t = f / FPS + ph;
    const shirt = who === "kai" ? "#e83a2e" : "#ffc21f";
    const shirtD = who === "kai" ? "#c42a20" : "#f0a500";
    const pants = who === "kai" ? "#2b6fd6" : "#35a852";
    const pantsD = who === "kai" ? "#1f55ab" : "#27853f";
    const skin = who === "kai" ? "#f7b978" : "#e89a5f";
    const skinD = who === "kai" ? "#e8935a" : "#d17f45";
    const hair = who === "kai" ? "#26221f" : "#6b3d1c";
    const shoe = who === "kai" ? "#ffffff" : "#e83a2e";
    const jumpAmp = act === "jump" ? 0.34 : act === "dance" ? 0.12 : 0.045;
    const jumpF = act === "jump" ? 7.5 : 5.2;
    const bounce = Math.abs(Math.sin(t * jumpF)) * jumpAmp;
    const squash = 1 - Math.abs(Math.sin(t * jumpF)) * 0.03 + Math.sin(t * 2.4) * 0.01;
    const sway = act === "dance" ? Math.sin(t * 7) * 0.14 : Math.sin(t * 2.6) * 0.035;
    const blink = ((f + (who === "leo" ? 31 : 0)) % 84) > 79 ? 0.08 : 1;
    const eyeS = expr === "wow" ? 1.25 : expr === "laugh" ? 0.75 : 1.08;
    const browY = expr === "wow" ? 0.06 : 0;
    const lookY = act === "pointUp" || act === "lookUp" || act === "armsUp" ? 0.05 : 0.01;
    const lookX = Math.sin(t * 1.6) * 0.025;
    const wave = Math.sin(t * 10) * 0.45;
    const clap = Math.sin(t * 11) * 0.35;
    const arms: Record<Act, [number[], number[]]> = {
      pointUp: [[-0.35, -0.05, 0.5, -0.5], [3.05 + Math.sin(t * 6) * 0.08, -0.15, -0.05, -0.05]],
      wave: [[-0.35, -0.05, 0.5, -0.5], [2.85 + wave, -0.1, -0.3, -0.15]],
      jump: [[-2.5, -0.2, 0.4, -0.4], [2.5, -0.2, -0.4, -0.4]],
      clap: [[-0.55 - clap, -1.05, 0.75, -0.5], [0.55 + clap, -1.05, -0.75, -0.5]],
      think: [[-0.38, -0.1, 0.95, -0.75], [2.3, -0.2, -1.75, -0.3]],
      present: [[-1.25, -0.55, 0.35, -0.4], [1.25, -0.55, -0.35, -0.4]],
      armsUp: [[-2.95 + Math.sin(t * 7) * 0.12, -0.15, 0.25, -0.3], [2.95 - Math.sin(t * 7) * 0.12, -0.15, -0.25, -0.3]],
      dance: [[-2.2 + Math.sin(t * 7) * 0.5, -0.2, 0.5, -0.5], [2.2 + Math.cos(t * 7) * 0.5, -0.2, -0.5, -0.5]],
      lookUp: [[-0.4, -0.1, 0.6, -0.6], [0.4, -0.1, -0.6, -0.6]],
    };
    const [al, ar] = arms[act];
    const headPitch = act === "pointUp" || act === "lookUp" ? -0.34 : expr === "think" ? 0.1 : -0.02;
    const headTilt = expr === "think" ? 0.16 : Math.sin(t * 2.2) * 0.04;
    const S = scale;
    const Arm = ({ side, rot }: { side: number; rot: number[] }) => (
      <group position={[side * 0.5, 1.3, 0.12]} rotation={[rot[1], 0, rot[0]]}>
        <Sph p={[0, 0.03, 0]} s={[0.175, 0.175, 0.175]} c={shirt} r={0.8} />
        <mesh position={[0, -0.15, 0]}><capsuleGeometry args={[0.15, 0.14, 8, 18]} /><M c={shirt} r={0.8} /></mesh>
        <Cyl p={[0, -0.32, 0]} s={[0.145, 0.1, 0.145]} c={shirtD} r={0.85} />
        <group position={[0, -0.38, 0]} rotation={[rot[3], 0, rot[2]]}>
          <Sph p={[0, 0, 0]} s={[0.115, 0.115, 0.115]} c={skin} r={0.55} />
          <mesh position={[0, -0.15, 0]}><capsuleGeometry args={[0.105, 0.16, 8, 18]} /><M c={skin} r={0.55} /></mesh>
          <group position={[0, -0.4, 0.02]}>
            <Sph p={[0, 0, 0]} s={[0.135, 0.15, 0.125]} c={skin} r={0.55} />
            {[-0.07, 0, 0.07].map((x, i) => (
              <Sph key={i} p={[x, -0.13, 0.04]} s={[0.045, 0.06, 0.047]} c={skin} r={0.55} />
            ))}
            <Sph p={[-side * 0.13, -0.03, 0.06]} s={[0.06, 0.09, 0.06]} c={skin} r={0.55} rot={[0, 0, side * 0.5]} />
            {act === "pointUp" && side === 1 && (
              <mesh position={[0, -0.24, 0.04]}><capsuleGeometry args={[0.04, 0.14, 6, 12]} /><M c={skin} r={0.55} /></mesh>
            )}
          </group>
        </group>
      </group>
    );
    return (
      <group position={[pos[0], pos[1] + bounce, pos[2]]} rotation={[0, ry + sway * 0.4, sway]} scale={[S, S * squash, S]}>
        <Shadow p={[0, 0.02 - bounce, 0.05]} s={[0.62, 0.54, 1]} o={0.32} />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.2, 0.5, 0]}
            rotation={[act === "jump" ? s * 0.35 : Math.sin(t * 5.2 + (s > 0 ? Math.PI : 0)) * 0.1, 0, s * 0.06]}>
            <mesh position={[0, -0.14, 0]}><capsuleGeometry args={[0.16, 0.2, 8, 18]} /><M c={pants} r={0.85} /></mesh>
            <Cyl p={[0, -0.34, 0]} s={[0.17, 0.11, 0.17]} c={pantsD} r={0.85} />
            <Sph p={[0, -0.44, 0.08]} s={[0.175, 0.14, 0.28]} c={shoe} r={0.45} />
            <Sph p={[0, -0.51, 0.1]} s={[0.19, 0.07, 0.31]} c={who === "kai" ? "#e83a2e" : "#ffffff"} r={0.6} />
            <Sph p={[0, -0.38, 0.3]} s={[0.145, 0.095, 0.1]} c={shoe} r={0.4} />
          </group>
        ))}
        {/* round tummy shirt with stripe + pocket star */}
        <Sph p={[0, 0.92, 0.02]} s={[0.5, 0.55, 0.44]} c={shirt} r={0.82} />
        <Sph p={[0, 0.8, 0.28]} s={[0.34, 0.37, 0.22]} c={shirt} r={0.82} />
        <Tor p={[0, 0.78, 0.05]} s={[0.47, 0.44, 0.55]} c="#ffffff" r={0.85} rot={[Math.PI / 2.15, 0, 0]} />
        <Sph p={[0, 1.08, 0.45]} s={[0.13, 0.13, 0.05]} c="#ffffff" r={0.6} />
        <Sph p={[0, 1.08, 0.49]} s={[0.085, 0.085, 0.04]} c={who === "kai" ? "#ffc21f" : "#e83a2e"} e={who === "kai" ? "#f0a500" : "#c42a20"} r={0.5} />
        <Tor p={[0, 1.42, 0.04]} s={[0.3, 0.27, 0.55]} c={shirtD} r={0.85} rot={[Math.PI / 2.25, 0, 0]} />
        <Arm side={-1} rot={al} /><Arm side={1} rot={ar} />
        <Cyl p={[0, 1.5, 0.02]} s={[0.155, 0.2, 0.155]} c={skinD} r={0.6} />
        <group position={[0, 1.98, 0.02]} rotation={[headPitch, lookX * 2.6, headTilt]}>
          <mesh scale={[0.64, 0.61, 0.58]}><sphereGeometry args={[1, 40, 30]} />
            <meshStandardMaterial color={skin} roughness={0.52} emissive="#8a4a1c" emissiveIntensity={0.06} /></mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <Sph p={[s * 0.38, -0.29, 0.34]} s={[0.27, 0.23, 0.23]} c={skin} r={0.55} />
              <Sph p={[s * 0.62, -0.05, 0]} s={[0.14, 0.185, 0.11]} c={skin} r={0.55} />
              <Sph p={[s * 0.68, -0.05, 0.035]} s={[0.072, 0.115, 0.058]} c="#f49b7a" r={0.6} />
            </group>
          ))}
          <Sph p={[0, -0.45, 0.28]} s={[0.25, 0.17, 0.21]} c={skin} r={0.55} />
          {who === "kai" ? (
            <group>
              <Sph p={[0, 0.4, -0.3]} s={[0.56, 0.42, 0.36]} c={hair} r={0.72} />
              {[-0.42, -0.21, 0, 0.21, 0.42].map((x, i) => (
                <Cone key={i} p={[x, 0.68 - Math.abs(x) * 0.35, 0.18 - Math.abs(x) * 0.3]}
                  s={[0.17, 0.42, 0.17]} c={hair} rot={[-0.35, 0, -x * 0.9]} />
              ))}
              <Cone p={[0, 0.78, -0.15]} s={[0.2, 0.5, 0.2]} c={hair} rot={[-0.5, 0, 0.15]} />
              {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 0.55, 0.15, -0.12]} rotation={[0.1, 0, s * 0.25]}>
                  <capsuleGeometry args={[0.18, 0.3, 8, 18]} /><M c={hair} r={0.72} /></mesh>
              ))}
            </group>
          ) : (
            <group>
              <Sph p={[0, 0.42, -0.28]} s={[0.58, 0.44, 0.38]} c={hair} r={0.72} />
              {[-0.45, -0.23, 0, 0.23, 0.45].map((x, i) => (
                <Sph key={i} p={[x, 0.55 - Math.abs(x) * 0.22, 0.32]} s={[0.19, 0.19, 0.19]} c={i % 2 ? "#7d4c24" : hair} r={0.72} />
              ))}
              {[-0.3, 0, 0.3].map((x, i) => (
                <Sph key={i} p={[x, 0.72, 0.05]} s={[0.21, 0.21, 0.21]} c={i % 2 ? hair : "#7d4c24"} r={0.72} />
              ))}
              {[-1, 1].map((s) => (
                <group key={s}>
                  <Sph p={[s * 0.56, 0.28, -0.08]} s={[0.22, 0.26, 0.26]} c={hair} r={0.72} />
                  <Sph p={[s * 0.58, -0.08, -0.14]} s={[0.18, 0.22, 0.2]} c={hair} r={0.72} />
                </group>
              ))}
            </group>
          )}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.24, 0.03, 0.51]}>
              <Sph p={[0, 0, 0]} s={[0.145 * eyeS, 0.18 * eyeS * blink, 0.072]} c="#ffffff" r={0.16} />
              <Sph p={[lookX, lookY, 0.052]} s={[0.095 * eyeS, 0.12 * eyeS * blink, 0.048]} c="#5a3a1c" r={0.16} />
              <Sph p={[lookX, lookY, 0.1]} s={[0.045 * eyeS, 0.062 * eyeS * blink, 0.03]} c="#160d06" r={0.16} />
              <Sph p={[lookX + 0.04, 0.065, 0.125]} s={[0.03, 0.03, 0.016]} c="#ffffff" e="#ffffff" />
              <Sph p={[lookX - 0.035, -0.045, 0.12]} s={[0.017, 0.017, 0.013]} c="#ffffff" e="#ffffff" />
              <mesh position={[0, 0.27 + browY, 0.05]} rotation={[0, 0, Math.PI / 2 + s * (expr === "wow" ? -0.2 : 0.05)]}>
                <capsuleGeometry args={[0.035, 0.15, 6, 12]} /><M c={hair} r={0.7} />
              </mesh>
            </group>
          ))}
          <Sph p={[0, -0.14, 0.58]} s={[0.075, 0.095, 0.075]} c={skinD} r={0.5} />
          {[-1, 1].map((s) => (
            <Sph key={s} p={[s * 0.4, -0.22, 0.45]} s={[0.14, 0.088, 0.05]} c="#f78f6d" op={0.85} r={0.7} />
          ))}
          {expr === "wow" ? (
            <group position={[0, -0.33, 0.55]}>
              <Sph p={[0, 0, 0]} s={[0.1, 0.145, 0.072]} c="#7a2e22" r={0.45} />
              <Sph p={[0, -0.07, 0.05]} s={[0.068, 0.055, 0.045]} c="#e87a7a" r={0.45} />
            </group>
          ) : expr === "think" ? (
            <group position={[0.04, -0.35, 0.56]} rotation={[0, 0, 0.18]}>
              <mesh scale={[0.13, 0.07, 0.5]}><torusGeometry args={[1, 0.2, 10, 28, Math.PI]} /><M c="#7a2e22" r={0.5} /></mesh>
            </group>
          ) : (
            <group position={[0, -0.28, 0.55]}>
              <Sph p={[0, -0.03, 0]} s={[expr === "laugh" ? 0.2 : 0.17, expr === "laugh" ? 0.14 : 0.11, 0.06]} c="#7a2e22" r={0.45} />
              <Sph p={[0, 0.025, 0.04]} s={[0.13, 0.05, 0.04]} c="#ffffff" r={0.3} />
              <Sph p={[0, -0.09, 0.04]} s={[0.09, 0.05, 0.04]} c="#e87a7a" r={0.45} />
              <mesh rotation={[0, 0, Math.PI]} scale={[0.2, 0.15, 0.5]}>
                <torusGeometry args={[1, 0.14, 10, 28, Math.PI]} /><M c="#8a3a2a" r={0.5} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    );
  };

// ---------- friendly props ----------
const Sun = ({ p, f, s = 1, warm = false }: any) => {
  const t = f / FPS;
  return (
    <group position={[p[0], p[1] + Math.sin(t * 1.8) * 0.08, p[2]]} scale={s}>
      <Sph p={[0, 0, -0.15]} s={[1.45, 1.45, 0.35]} c={warm ? "#ff9a4d" : "#ffdf80"} e={warm ? "#ff7a2b" : "#ffd24a"} op={0.35} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 + t * 0.25;
        const len = 0.42 + Math.sin(t * 3 + i * 1.7) * 0.1;
        return <Cone key={i} p={[Math.cos(a) * 1.12, Math.sin(a) * 1.12, -0.05]} s={[0.16, len, 0.16]}
          c={warm ? "#ff8a3d" : "#ffb300"} e={warm ? "#ff6a1a" : "#f59a05"} rot={[0, 0, a - Math.PI / 2]} />;
      })}
      <Sph p={[0, 0, 0]} s={[0.85, 0.85, 0.7]} c={warm ? "#ffa64d" : "#ffd21f"} e={warm ? "#ff8a2b" : "#ffb300"} r={0.35} />
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * 0.3, 0.14, 0.68]}>
          <Sph p={[0, 0, 0]} s={[0.11, 0.14, 0.05]} c="#ffffff" r={0.2} />
          <Sph p={[0, 0, 0.04]} s={[0.055, 0.075, 0.035]} c="#3a2412" r={0.2} />
          <Sph p={[0.025, 0.04, 0.07]} s={[0.02, 0.02, 0.015]} c="#ffffff" e="#ffffff" />
        </group>
      ))}
      {[-1, 1].map((sd) => <Sph key={sd} p={[sd * 0.52, -0.14, 0.62]} s={[0.14, 0.09, 0.05]} c="#ff9a6d" op={0.9} />)}
      <group position={[0, -0.16, 0.7]}>
        <Sph p={[0, -0.02, 0]} s={[0.2, 0.12, 0.05]} c="#8a4a12" r={0.45} />
        <Sph p={[0, 0.03, 0.03]} s={[0.15, 0.05, 0.035]} c="#ffffff" r={0.3} />
        <mesh rotation={[0, 0, Math.PI]} scale={[0.26, 0.18, 0.5]}>
          <torusGeometry args={[1, 0.13, 10, 28, Math.PI]} /><M c="#8a4a12" r={0.5} />
        </mesh>
      </group>
    </group>
  );
};
const Cloud = ({ p, f, s = 1, c = "#ffffff", o = 0.95, face = false }: any) => {
  const drift = Math.sin(f * 0.01 + p[0]) * 0.45;
  return (
    <group position={[p[0] + drift, p[1] + Math.sin(f * 0.03 + p[0] * 2) * 0.06, p[2]]} scale={s}>
      <Sph p={[0, 0, 0]} s={[1.05, 0.52, 0.55]} c={c} op={o} r={0.9} />
      <Sph p={[-0.75, -0.12, 0]} s={[0.7, 0.43, 0.5]} c={c} op={o} r={0.9} />
      <Sph p={[0.8, -0.1, 0.05]} s={[0.78, 0.46, 0.52]} c={c} op={o} r={0.9} />
      <Sph p={[0.22, 0.34, 0]} s={[0.66, 0.47, 0.5]} c={c} op={o} r={0.9} />
      {face && [-1, 1].map((sd) => (
        <Sph key={sd} p={[sd * 0.28, 0.02, 0.52]} s={[0.055, 0.075, 0.035]} c="#3a4a5a" />
      ))}
      {face && <mesh position={[0, -0.16, 0.52]} rotation={[0, 0, Math.PI]} scale={[0.16, 0.11, 0.5]}>
        <torusGeometry args={[1, 0.16, 8, 24, Math.PI]} /><M c="#3a4a5a" r={0.6} /></mesh>}
      {face && [-1, 1].map((sd) => <Sph key={sd} p={[sd * 0.5, -0.12, 0.48]} s={[0.11, 0.07, 0.04]} c="#ffb8c8" op={0.9} />)}
    </group>
  );
};
const Rainbow = ({ p, s = 1, f = 0 }: any) => {
  const cols = ["#ff4d4d", "#ff9a3d", "#ffd21f", "#57c84b", "#3da9f5", "#8a5fd6"];
  const grow = ease(Math.min(1, f / 40));
  return (
    <group position={p} scale={[s * grow, s * grow, s]}>
      {cols.map((c, i) => (
        <mesh key={i} scale={[1 - i * 0.085, 1 - i * 0.085, 0.55]}>
          <torusGeometry args={[2.6, 0.16, 12, 48, Math.PI]} />
          <meshStandardMaterial color={c} roughness={0.5} emissive={c} emissiveIntensity={0.35} />
        </mesh>
      ))}
      <Cloud p={[-2.6, -0.1, 0.2]} f={f} s={0.62} face />
      <Cloud p={[2.6, -0.1, 0.2]} f={f + 20} s={0.62} face />
    </group>
  );
};
const Tree = ({ p, s = 1, f = 0 }: any) => (
  <group position={p} scale={s}>
    <Shadow p={[0.3, 0.02, 0.3]} s={[1.1, 0.75, 1]} o={0.24} />
    <Cyl p={[0, 0.8, 0]} s={[0.23, 1.6, 0.23]} c="#8a5a2b" map={woodTex(1, 1)} />
    <group rotation={[0, 0, Math.sin(f * 0.025 + p[0]) * 0.03]}>
      <Sph p={[0, 2.25, 0]} s={[1.15, 1.08, 1.15]} c="#3f9e4d" r={0.85} map={grassTex(3, 3)} />
      <Sph p={[0.72, 1.85, 0.28]} s={[0.78, 0.7, 0.78]} c="#57c84b" r={0.85} map={grassTex(3, 3)} />
      <Sph p={[-0.68, 1.95, -0.18]} s={[0.7, 0.64, 0.7]} c="#2f8a3e" r={0.85} />
      {[[0.5, 2.6, 0.68], [-0.58, 2.4, 0.58], [0.08, 3.0, 0.48], [0.85, 2.05, 0.55]].map(([x, y, z], j) =>
        <Sph key={j} p={[x, y, z]} s={[0.125, 0.125, 0.125]} c="#e84a4a" r={0.35} />)}
    </group>
  </group>
);
const House = ({ p, s = 1 }: any) => (
  <group position={p} scale={s}>
    <Shadow p={[0, 0.03, 0.4]} s={[1.9, 1.2, 1]} o={0.24} />
    <Box p={[0, 1.15, 0]} s={[2.7, 2.3, 0.7]} c="#fff3d6" r={0.85} />
    <Cone p={[0, 2.95, 0]} s={[2.25, 1.25, 0.95]} c="#e86a4a" seg={4} rot={[0, Math.PI / 4, 0]} />
    <Box p={[0.65, 0.85, 0.38]} s={[0.85, 1.7, 0.14]} c="#ffffff" map={woodTex(1, 2)} />
    <Sph p={[0.38, 0.85, 0.48]} s={[0.06, 0.06, 0.06]} c="#f5c542" r={0.3} />
    <group position={[-0.7, 1.55, 0.38]}>
      <Box p={[0, 0, 0]} s={[0.95, 0.95, 0.12]} c="#8a5a2b" map={woodTex(1, 1)} />
      <Box p={[0, 0, 0.05]} s={[0.78, 0.78, 0.08]} c="#bfe8ff" e="#9ad8ff" />
      <Box p={[0, 0, 0.1]} s={[0.07, 0.78, 0.05]} c="#8a5a2b" />
      <Box p={[0, 0, 0.1]} s={[0.78, 0.07, 0.05]} c="#8a5a2b" />
    </group>
    <Cyl p={[0.95, 3.35, -0.1]} s={[0.2, 0.8, 0.2]} c="#c96f3b" />
  </group>
);
const Fence = ({ z = -2.6 }: any) => (
  <group position={[0, 0, z]}>
    {[-4.2, -3.4, -2.6, -1.8, -1.0, -0.2, 0.6, 1.4, 2.2, 3.0, 3.8].map((x) => (
      <group key={x} position={[x, 0, 0]}>
        <Box p={[0, 0.42, 0]} s={[0.2, 0.84, 0.09]} c="#ffffff" r={0.8} />
        <Cone p={[0, 0.94, 0]} s={[0.15, 0.22, 0.08]} c="#ffffff" seg={4} rot={[0, Math.PI / 4, 0]} />
      </group>
    ))}
    <Box p={[0, 0.62, -0.06]} s={[8.8, 0.13, 0.06]} c="#f2f2f2" />
    <Box p={[0, 0.3, -0.06]} s={[8.8, 0.13, 0.06]} c="#f2f2f2" />
  </group>
);
const Flowers = ({ seed = 3, n = 20 }: any) => {
  const R = rng(seed);
  const items = Array.from({ length: n }).map(() => {
    const side = R() > 0.5 ? 1 : -1;
    return { x: side * (1.6 + R() * 2.9), z: -2.2 + R() * 3.8, s: 0.7 + R() * 0.7, v: R() };
  });
  const cols = ["#ff8fb2", "#ffd21f", "#ffffff", "#c89af7", "#ff9a6d"];
  return (
    <group>{items.map((it, i) => (
      <group key={i} position={[it.x, 0, it.z]} scale={it.s}>
        {[0, 1, 2, 3].map((j) => (
          <Cone key={j} p={[Math.cos(j * 1.57) * 0.1, 0.2, Math.sin(j * 1.57) * 0.1]} s={[0.065, 0.44, 0.065]}
            c={j % 2 ? "#3f9e4d" : "#57c84b"} rot={[Math.sin(j) * 0.32, 0, Math.cos(j) * 0.32]} />
        ))}
        <Cyl p={[0.08, 0.3, 0.05]} s={[0.03, 0.6, 0.03]} c="#3f9e4d" />
        <group position={[0.08, 0.64, 0.05]}>
          {[0, 1, 2, 3, 4].map((j) => (
            <Sph key={j} p={[Math.cos(j * 1.26) * 0.1, 0, Math.sin(j * 1.26) * 0.1]} s={[0.08, 0.055, 0.08]}
              c={cols[Math.floor(it.v * cols.length) % cols.length]} />
          ))}
          <Sph p={[0, 0.035, 0]} s={[0.06, 0.055, 0.06]} c="#ffb300" />
        </group>
      </group>
    ))}</group>
  );
};
const Bird = ({ p, f, ph = 0, c = "#3da9f5" }: any) => {
  const t = f / FPS;
  const x = p[0] + Math.sin(t * 0.55 + ph) * 1.1;
  const y = p[1] + Math.sin(t * 2.2 + ph) * 0.16;
  const flap = Math.sin(t * 11 + ph) * 0.65;
  return (
    <group position={[x, y, p[2]]} rotation={[0, Math.cos(t * 0.55 + ph) > 0 ? 0.5 : -0.5, 0]}>
      <Sph p={[0, 0, 0]} s={[0.2, 0.17, 0.26]} c={c} r={0.6} />
      <Sph p={[0, 0.1, 0.24]} s={[0.14, 0.14, 0.14]} c={c} r={0.6} />
      <Cone p={[0, 0.08, 0.42]} s={[0.06, 0.16, 0.06]} c="#ffb300" rot={[Math.PI / 2, 0, 0]} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.16, 0.08, 0]} rotation={[0, 0, s * flap]}>
          <mesh position={[s * 0.22, 0, 0]} scale={[0.3, 0.045, 0.17]}>
            <sphereGeometry args={[1, 16, 10]} /><M c={c} r={0.6} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((s) => <Sph key={s} p={[s * 0.07, 0.16, 0.34]} s={[0.032, 0.04, 0.025]} c="#222" />)}
    </group>
  );
};
const Beam = ({ from, to, c = "#fff3b0", w = 0.09, op = 0.75 }: any) => {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  return (
    <group position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, from[2]]} rotation={[0, 0, ang - Math.PI / 2]}>
      <Cyl p={[0, 0, 0]} s={[w, len, w]} c={c} e={c} op={op} r={0.2} />
    </group>
  );
};
const AirDots = ({ f, n = 26, c = "#bfe8ff", spread = 3.4, base = 1.2, h = 3.4, seed = 9, big = 1 }: any) => {
  const R = rng(seed);
  const pts = Array.from({ length: n }).map(() => [R(), R(), R(), R()]);
  const t = f / FPS;
  return (
    <group>{pts.map(([a, b, cc, d], i) => {
      const x = (a - 0.5) * spread * 2 + Math.sin(t * (0.7 + d) + i * 1.9) * 0.22;
      const y = base + b * h + Math.cos(t * (0.6 + d * 0.8) + i * 2.4) * 0.18;
      const z = -2.2 + cc * 2.6;
      const tw = 0.55 + 0.45 * Math.abs(Math.sin(t * 2.4 + i * 2.1));
      return (
        <group key={i} position={[x, y, z]}>
          <mesh><sphereGeometry args={[0.075 * big * (0.75 + d * 0.7), 14, 10]} />
            <meshStandardMaterial color={c} transparent opacity={0.85 * tw} roughness={0.15}
              emissive={c} emissiveIntensity={0.5} /></mesh>
          <mesh position={[-0.025 * big, 0.03 * big, 0.05 * big]}>
            <sphereGeometry args={[0.028 * big, 10, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.9} /></mesh>
        </group>
      );
    })}</group>
  );
};
const Sparkles = ({ f, n = 30, c = "#fff7b8", seed = 7 }: any) => {
  const R = rng(seed);
  const pts = Array.from({ length: n }).map(() => [R(), R(), R(), R()]);
  const t = f / FPS;
  return (
    <group>{pts.map(([a, b, cc, d], i) => {
      const x = (a - 0.5) * 9 + Math.sin(t * (0.4 + d * 0.6) + i * 1.7) * 0.3;
      const y = 0.4 + ((b + t * (0.04 + d * 0.06)) % 1) * 4.8;
      const z = -2.6 + cc * 3.2;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (1.6 + d * 2.4) + i * 2.3));
      return <mesh key={i} position={[x, y, z]}>
        <sphereGeometry args={[0.034 * (0.7 + d * 0.9), 10, 8]} />
        <meshBasicMaterial color={c} transparent opacity={0.8 * tw} depthWrite={false} />
      </mesh>;
    })}</group>
  );
};
const Hills = ({ c1 = "#66c44f", c2 = "#4aa838" }: any) => (
  <group>
    <Sph p={[-7, -1.7, -8]} s={[5.5, 3, 2.6]} c={c1} r={0.95} />
    <Sph p={[7.2, -2.0, -8.4]} s={[6, 3.2, 2.8]} c={c2} r={0.95} />
    <Sph p={[0, -2.7, -9.4]} s={[7.5, 2.8, 2.6]} c={c1} r={0.95} />
  </group>
);
const Prism = ({ p, f }: any) => (
  <group position={[p[0], p[1] + Math.sin(f * 0.05) * 0.07, p[2]]} rotation={[Math.PI/2, 0, Math.sin(f * 0.03) * 0.2]}>
    <mesh rotation={[0, 0, 0]} scale={[1, 1, 0.8]}>
      <cylinderGeometry args={[0.85, 0.85, 0.9, 3]} />
      <meshStandardMaterial color="#dff4ff" transparent opacity={0.42} roughness={0.08}
        emissive="#9ad8ff" emissiveIntensity={0.35} />
    </mesh>
    <Sph p={[-0.25, 0.3, 0.4]} s={[0.1, 0.28, 0.05]} c="#ffffff" e="#ffffff" op={0.85} rot={[0, 0, 0.4]} />
  </group>
);
const Magnifier = ({ p, f }: any) => (
  <group position={[p[0], p[1] + Math.sin(f * 0.045) * 0.08, p[2]]} rotation={[0, 0, -0.3]}>
    <Tor p={[0, 0, 0]} s={[0.85, 0.85, 0.42]} c="#e83a2e" r={0.45} />
    <mesh><circleGeometry args={[0.72, 36]} />
      <meshStandardMaterial color="#cfeeff" transparent opacity={0.3} roughness={0.05} side={THREE.DoubleSide} /></mesh>
    <Cyl p={[0.62, -0.95, 0]} s={[0.13, 0.95, 0.13]} c="#8a5a2b" map={woodTex(1, 1)} rot={[0, 0, 0.55]} />
    <Sph p={[-0.3, 0.35, 0.06]} s={[0.09, 0.26, 0.04]} c="#ffffff" e="#ffffff" op={0.8} rot={[0, 0, 0.5]} />
  </group>
);

// ---------- themes ----------
const DAY: [string, string, string] = ["#1288e0", "#4db8f7", "#c8f0ff"];
const DAY2: [string, string, string] = ["#0f7fd4", "#45b0f2", "#ffeec2"];
const SUNSET: [string, string, string] = ["#5a3a9e", "#e86a8a", "#ffb84d"];
const SUNSET2: [string, string, string] = ["#7a3a8e", "#f28a5e", "#ffd98a"];
const PINK: [string, string, string] = ["#8a4ab8", "#f28ab8", "#ffe3c8"];
const THEMES: { sky: [string, string, string]; fog: string }[] = [
  { sky: DAY, fog: "#bfe8fa" }, { sky: DAY2, fog: "#bfe8fa" }, { sky: DAY, fog: "#bfe8fa" },
  { sky: DAY, fog: "#bfe8fa" }, { sky: DAY, fog: "#bfe8fa" }, { sky: DAY2, fog: "#bfe8fa" },
  { sky: DAY, fog: "#bfe8fa" }, { sky: DAY, fog: "#bfe8fa" }, { sky: DAY2, fog: "#bfe8fa" },
  { sky: DAY, fog: "#bfe8fa" }, { sky: DAY, fog: "#bfe8fa" },
  { sky: SUNSET, fog: "#f2b8a8" }, { sky: SUNSET2, fog: "#f7c8a0" }, { sky: SUNSET2, fog: "#f7c8a0" },
  { sky: PINK, fog: "#f7c8dc" }, { sky: DAY, fog: "#bfe8fa" }, { sky: DAY2, fog: "#bfe8fa" },
  { sky: DAY, fog: "#bfe8fa" },
];
const BG = THEMES.map((t) => t.sky[1]);

type Pose = { kai: [Expr, Act]; leo: [Expr, Act] };
const POSES: Pose[] = [
  { kai: ["wow", "pointUp"], leo: ["wow", "lookUp"] },
  { kai: ["happy", "present"], leo: ["happy", "wave"] },
  { kai: ["wow", "armsUp"], leo: ["wow", "clap"] },
  { kai: ["happy", "pointUp"], leo: ["happy", "jump"] },
  { kai: ["happy", "jump"], leo: ["happy", "pointUp"] },
  { kai: ["think", "think"], leo: ["wow", "present"] },
  { kai: ["wow", "armsUp"], leo: ["wow", "jump"] },
  { kai: ["happy", "clap"], leo: ["happy", "armsUp"] },
  { kai: ["laugh", "jump"], leo: ["laugh", "jump"] },
  { kai: ["happy", "dance"], leo: ["happy", "dance"] },
  { kai: ["laugh", "armsUp"], leo: ["happy", "clap"] },
  { kai: ["wow", "pointUp"], leo: ["wow", "lookUp"] },
  { kai: ["think", "present"], leo: ["happy", "lookUp"] },
  { kai: ["happy", "present"], leo: ["wow", "armsUp"] },
  { kai: ["laugh", "clap"], leo: ["laugh", "wave"] },
  { kai: ["happy", "dance"], leo: ["happy", "dance"] },
  { kai: ["wow", "pointUp"], leo: ["happy", "jump"] },
  { kai: ["happy", "wave"], leo: ["happy", "wave"] },
];

const Garden = ({ f, house = true }: any) => (
  <group>
    <Hills />
    <Fence />
    <Tree p={[-3.4, 0, -2.2]} f={f} s={1.05} />
    <Tree p={[3.6, 0, -2.6]} f={f + 9} s={0.9} />
    {house && <House p={[2.9, 0, -3.4]} s={0.85} />}
    <Flowers seed={5} n={20} />
  </group>
);
const Kids = ({ idx, f, kx = -0.95, lx = 0.95, z = 0.45, s = 0.94 }: any) => (
  <group>
    <Kid f={f} who="kai" expr={POSES[idx].kai[0]} act={POSES[idx].kai[1]} pos={[kx, 0, z]} ry={0.18} scale={s} />
    <Kid f={f} who="leo" expr={POSES[idx].leo[0]} act={POSES[idx].leo[1]} pos={[lx, 0, z]} ry={-0.18} scale={s} ph={1.3} />
  </group>
);

const Set3D: React.FC<{ idx: number; f: number; p: number }> = ({ idx, f, p }) => {
  const t = f / FPS;
  switch (idx) {
    case 0: return (<group>
      <Garden f={f} />
      <Sun p={[2.6, 4.9, -4.5]} f={f} s={0.95} />
      <Cloud p={[-2.9, 5.3, -5]} f={f} s={0.95} face />
      <Cloud p={[0.2, 6.1, -5.5]} f={f + 30} s={0.75} />
      <Bird p={[-1.6, 4.1, -3]} f={f} />
      <Bird p={[1.2, 4.6, -3.4]} f={f} ph={2.4} c="#ff8fb2" />
      <Kids idx={idx} f={f} />
    </group>);
    case 1: return (<group>
      <Garden f={f} />
      <Sun p={[0, 4.6, -4.2]} f={f} s={1.25} />
      {[-2.4, -1.2, 0, 1.2, 2.4].map((x, i) => (
        <Beam key={i} from={[x * 0.35, 3.9, -3.6]} to={[x, 1.15, -1.2]} w={0.07} op={0.55} />
      ))}
      <Cloud p={[-3.2, 5.6, -5]} f={f} s={0.85} face />
      <Cloud p={[3.3, 5.9, -5.2]} f={f + 22} s={0.8} />
      <Kids idx={idx} f={f} />
    </group>);
    case 2: return (<group>
      <Garden f={f} house={false} />
      <Sun p={[-2.55, 4.9, -4.4]} f={f} s={0.85} />
      <Beam from={[-2.15, 4.55, -3.4]} to={[-0.25, 3.15, -2.2]} w={0.13} op={0.9} />
      <Prism p={[0, 2.95, -2.1]} f={f} />
      {["#ff4d4d", "#ff9a3d", "#ffd21f", "#57c84b", "#3da9f5", "#8a5fd6"].map((c, i) => (
        <Beam key={i} from={[0.45, 2.95 - i * 0.09, -2.1]} to={[3.1, 3.7 - i * 0.34, -2.3]} c={c} w={0.075} op={0.9} />
      ))}
      <Cloud p={[2.9, 5.7, -5]} f={f} s={0.8} face />
      <Kids idx={idx} f={f} />
    </group>);
    case 3: case 4: return (<group>
      <Garden f={f} />
      <Rainbow p={[0, 1.15, -4.6]} s={1.18} f={f} />
      <Sun p={[-3.1, 5.2, -4.8]} f={f} s={0.75} />
      <Bird p={[1.8, 4.3, -3]} f={f} ph={idx} />
      <Kids idx={idx} f={f} />
    </group>);
    case 5: return (<group>
      <Garden f={f} />
      <Sun p={[2.9, 5.1, -4.6]} f={f} s={0.85} />
      <Cloud p={[-3.0, 5.6, -5]} f={f} s={0.85} face />
      <AirDots f={f} n={30} c="#a8dcff" big={1.15} />
      <Magnifier p={[0, 3.15, -1.7]} f={f} />
      <AirDots f={f + 15} n={10} c="#7ec8f7" spread={0.55} base={2.6} h={1.1} seed={31} big={1.7} />
      <Kids idx={idx} f={f} />
    </group>);
    case 6: return (<group>
      <Garden f={f} house={false} />
      <Sun p={[-3.0, 5.0, -4.5]} f={f} s={0.95} />
      <AirDots f={f} n={24} c="#a8dcff" />
      {[-1.6, -0.4, 0.8, 1.9].map((x, i) => (
        <group key={i}>
          <Beam from={[-2.3, 4.6 - i * 0.35, -3.2]} to={[x, 3.1 - i * 0.28, -2.0]} w={0.07} op={0.8} />
          <Beam from={[x, 3.1 - i * 0.28, -2.0]} to={[x + 1.15, 3.85 - i * 0.2, -2.0]} c="#7ec8f7" w={0.06} op={0.85} />
          <Sph p={[x, 3.1 - i * 0.28, -2.0]} s={[0.15, 0.15, 0.15]} c="#dff4ff" e="#9ad8ff" />
        </group>
      ))}
      <Kids idx={idx} f={f} />
    </group>);
    case 7: return (<group>
      <Garden f={f} />
      <Sun p={[3.0, 5.2, -4.6]} f={f} s={0.85} />
      <AirDots f={f} n={38} c="#5eb8f7" big={1.25} base={1.6} h={3.8} />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + t * 0.7;
        return <Beam key={i} from={[0, 3.5, -2.3]}
          to={[Math.cos(a) * 2.5, 3.5 + Math.sin(a) * 1.7, -2.3]} c="#3da9f5" w={0.055} op={0.8} />;
      })}
      <Sph p={[0, 3.5, -2.3]} s={[0.34, 0.34, 0.34]} c="#3da9f5" e="#1288e0" r={0.2} />
      <Kids idx={idx} f={f} />
    </group>);
    case 8: return (<group>
      <Garden f={f} />
      <Sun p={[0, 5.3, -4.8]} f={f} s={0.95} />
      <Cloud p={[-3.1, 5.5, -5]} f={f} s={0.85} face />
      <Cloud p={[3.2, 5.8, -5.2]} f={f + 18} s={0.8} face />
      <AirDots f={f} n={30} c="#7ec8f7" base={1.8} h={3.4} />
      {[-1.9, -0.95, 0, 0.95, 1.9].map((x, i) => (
        <Beam key={i} from={[x, 4.3, -2.6]} to={[x * 0.45, 2.15, -0.4]} c="#5eb8f7" w={0.05} op={0.65} />
      ))}
      <Kids idx={idx} f={f} />
    </group>);
    case 9: return (<group>
      <Garden f={f} />
      <Sun p={[2.7, 5.0, -4.5]} f={f} s={1.0} />
      <Rainbow p={[0, 1.0, -4.9]} s={1.05} f={f + 40} />
      <Cloud p={[-3.0, 5.6, -5]} f={f} s={0.9} face />
      <Bird p={[-1.4, 4.2, -3]} f={f} />
      <Bird p={[1.5, 4.7, -3.4]} f={f} ph={3} c="#ffb300" />
      <Kids idx={idx} f={f} />
    </group>);
    case 10: return (<group>
      <Garden f={f} />
      <Sun p={[0, 5.0, -4.6]} f={f} s={1.15} />
      <AirDots f={f} n={26} c="#7ec8f7" base={2.0} h={3.2} />
      <group position={[0, 3.35 + Math.sin(t * 2.6) * 0.1, -2.0]}>
        <Sph p={[0, 0, 0]} s={[0.72, 0.72, 0.5]} c="#3da9f5" e="#1288e0" r={0.25} />
        <Sph p={[-0.24, 0.28, 0.42]} s={[0.18, 0.26, 0.06]} c="#dff4ff" e="#ffffff" op={0.9} rot={[0, 0, 0.4]} />
        {[-1, 1].map((s) => <Sph key={s} p={[s * 0.26, 0.08, 0.47]} s={[0.07, 0.095, 0.04]} c="#123a5a" />)}
        <mesh position={[0, -0.22, 0.48]} rotation={[0, 0, Math.PI]} scale={[0.2, 0.14, 0.5]}>
          <torusGeometry args={[1, 0.15, 8, 24, Math.PI]} /><M c="#123a5a" r={0.6} /></mesh>
        {[-1, 1].map((s) => <Sph key={s} p={[s * 0.45, -0.1, 0.42]} s={[0.11, 0.07, 0.04]} c="#ffb8c8" op={0.9} />)}
      </group>
      <Kids idx={idx} f={f} />
    </group>);
    case 11: return (<group>
      <Garden f={f} />
      <Sun p={[2.5, 2.35 - ease(p) * 0.5, -4.4]} f={f} s={1.15} warm />
      <Cloud p={[-2.9, 5.2, -5]} f={f} s={0.95} c="#ffd8e8" face />
      <Cloud p={[0.4, 6.0, -5.4]} f={f + 26} s={0.75} c="#ffc8dc" />
      <Bird p={[-1.8, 4.0, -3]} f={f} c="#8a5fd6" />
      <Kids idx={idx} f={f} />
    </group>);
    case 12: return (<group>
      <Garden f={f} house={false} />
      <Sun p={[-2.0, 2.95, -4.3]} f={f} s={0.9} warm />
      {[-0.6, 0, 0.6].map((dy, i) => (
        <Beam key={i} from={[-1.3, 2.95 + dy, -3.4]} to={[2.9, 2.5 + dy * 1.6, -2.4]} c="#ffb84d" w={0.07} op={0.75} />
      ))}
      <AirDots f={f} n={22} c="#ffd0a8" base={1.4} h={3.2} />
      <Cloud p={[2.8, 5.4, -5]} f={f} s={0.85} c="#ffd8c8" face />
      <Kids idx={idx} f={f} />
    </group>);
    case 13: return (<group>
      <Garden f={f} />
      <Sun p={[2.6, 2.1, -4.4]} f={f} s={1.1} warm />
      <AirDots f={f} n={16} c="#ffb84d" base={2.2} h={2.6} big={1.2} />
      {[-2.2, -1.2, -0.2, 0.8].map((x, i) => (
        <Beam key={i} from={[x, 4.6, -2.8]} to={[x - 0.9, 5.6, -2.8]} c="#7ec8f7" w={0.05} op={0.55} />
      ))}
      <Cloud p={[-2.8, 5.3, -5]} f={f} s={0.9} c="#ffd8e8" face />
      <Kids idx={idx} f={f} />
    </group>);
    case 14: return (<group>
      <Garden f={f} />
      <Sun p={[0, 2.0, -4.5]} f={f} s={1.3} warm />
      <Cloud p={[-3.0, 4.9, -5]} f={f} s={0.95} c="#ffd8e8" face />
      <Cloud p={[3.1, 5.4, -5.2]} f={f + 20} s={0.85} c="#ffc8dc" face />
      <Bird p={[-1.5, 3.9, -3]} f={f} c="#e86a8a" />
      <Bird p={[1.7, 4.4, -3.4]} f={f} ph={2} c="#8a5fd6" />
      <Kids idx={idx} f={f} />
    </group>);
    case 15: return (<group>
      <Garden f={f} />
      <Rainbow p={[0, 1.05, -4.7]} s={1.22} f={f + 40} />
      <Sun p={[-3.0, 5.1, -4.7]} f={f} s={0.85} />
      <AirDots f={f} n={24} c="#a8dcff" base={1.8} h={3.4} />
      <Bird p={[1.9, 4.4, -3]} f={f} />
      <Kids idx={idx} f={f} />
    </group>);
    case 16: return (<group>
      <Garden f={f} />
      <Sun p={[2.7, 5.0, -4.5]} f={f} s={0.95} />
      <Cloud p={[-2.9, 5.5, -5]} f={f} s={0.9} face />
      <Magnifier p={[0, 3.3, -1.8]} f={f} />
      <AirDots f={f} n={26} c="#7ec8f7" />
      <Kids idx={idx} f={f} />
    </group>);
    default: return (<group>
      <Garden f={f} />
      <Sun p={[2.6, 4.9, -4.5]} f={f} s={1.0} />
      <Rainbow p={[0, 1.0, -5.0]} s={1.02} f={f + 40} />
      <Cloud p={[-3.0, 5.5, -5]} f={f} s={0.9} face />
      <Cloud p={[0.3, 6.2, -5.5]} f={f + 24} s={0.72} />
      <Bird p={[-1.6, 4.2, -3]} f={f} />
      <Bird p={[1.3, 4.7, -3.4]} f={f} ph={2.4} c="#ff8fb2" />
      <Kids idx={idx} f={f} />
    </group>);
  }
};

const ColorGrade: React.FC = () => {
  const gl = useThree((s) => s.gl);
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.14;
  gl.outputColorSpace = THREE.SRGBColorSpace;
  return null;
};

// safe margin: camera farther back, gentle push-in, kids never touch frame edges
const CamRig: React.FC<{ idx: number; p: number }> = ({ idx, p }) => {
  const camera = useThree((s) => s.camera);
  const z = 9.0 - ease(p) * 0.7;
  const x = Math.sin(idx * 2.3) * 0.18 + ease(p) * (idx % 2 ? -0.16 : 0.16);
  camera.position.set(x, 2.65 - ease(p) * 0.2, z);
  camera.lookAt(0, 1.85, -0.6);
  return null;
};

const Scene3D: React.FC<{ idx: number; local: number; durF: number }> = ({ idx, local, durF }) => {
  const p = clamp01(local / durF);
  const pop = spring({ frame: local, fps: FPS, config: { damping: 14, stiffness: 160, mass: 0.7 } });
  const th = THEMES[idx];
  return (
    <group scale={0.95 + pop * 0.05}>
      <fog attach="fog" args={[th.fog, 13, 28]} />
      <mesh position={[0, 6.5, -11]}>
        <planeGeometry args={[52, 30]} />
        <meshBasicMaterial map={gradTex(th.sky[0], th.sky[1], th.sky[2])} fog={false} />
      </mesh>
      <hemisphereLight args={["#fff3d6", "#4a7a3a", 0.6]} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[4.5, 7.5, 5]} intensity={2.9} color="#fff0c8" />
      <directionalLight position={[-5, 3.5, 2.5]} intensity={0.8} color="#9ad8ff" />
      <pointLight position={[0, 3.6, 3.4]} intensity={16} distance={12} color="#ffe9c4" />
      <directionalLight position={[-3.5, 4.5, -4]} intensity={1.9} color="#ffd98a" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[17, 48]} />
        <meshStandardMaterial map={grassTex()} roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -0.2]} scale={[4.8, 3.2, 1]}>
        <circleGeometry args={[1, 40]} />
        <meshBasicMaterial color="#fff7c8" transparent opacity={0.15} depthWrite={false} />
      </mesh>
      <ColorGrade />
      <CamRig idx={idx} p={p} />
      <Set3D idx={idx} f={local} p={p} />
      <Sparkles f={local} seed={idx * 13 + 7} />
    </group>
  );
};

// subtitle karaoke: small active scale + wide word gap so words never stick together
const Subtitle: React.FC<{ idx: number; local: number; durF: number }> = ({ idx, local, durF }) => {
  const words = SCENES[idx].text.split(" ");
  const weights = words.map((w) => w.length + 2);
  const total = weights.reduce((a, b) => a + b, 0);
  let cur = 0; let active = 0;
  const prog = (local / durF) * total;
  for (let i = 0; i < words.length; i++) { cur += weights[i]; if (prog >= cur) active = i + 1; }
  active = Math.min(active, words.length - 1);
  return (
    <div style={{
      position: "absolute", left: 64, right: 150, bottom: 310, textAlign: "center",
      fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 56, lineHeight: 1.45,
    }}>
      {words.map((w, i) => (
        <span key={i} style={{
          color: i === active ? "#ffd21f" : "#ffffff",
          display: "inline-block", margin: "0 16px", padding: "0 2px",
          transform: i === active ? "scale(1.05)" : "scale(1)",
          textShadow: "3px 3px 0 #123a5a, -3px 3px 0 #123a5a, 3px -3px 0 #123a5a, -3px -3px 0 #123a5a, 0 5px 14px rgba(0,0,0,.45)",
        }}>{w}</span>
      ))}
    </div>
  );
};

export const Contoh3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  let idx = SCENES.length - 1;
  for (let i = 0; i < SCENES.length; i++) {
    if (frame < (STARTS[i] + SCENES[i].dur + GAP) * FPS) { idx = i; break; }
  }
  const local = Math.max(0, Math.floor(frame - STARTS[idx] * FPS));
  const durF = Math.round(SCENES[idx].dur * FPS);
  return (
    <AbsoluteFill style={{ backgroundColor: BG[idx] }}>
      <style>{`@font-face{font-family:Poppins;src:url(${staticFile("Poppins-Bold.ttf")});font-weight:700;}`}</style>
      <div style={{ position: "absolute", inset: 0, filter: "saturate(1.2) contrast(1.05) brightness(1.03)" }}>
        <ThreeCanvas width={width} height={height} camera={{ fov: 46, near: 0.15, far: 70, position: [0, 2.65, 9] }}>
          <Scene3D idx={idx} local={local} durF={durF} />
        </ThreeCanvas>
      </div>
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: "radial-gradient(ellipse 95% 82% at 50% 42%, rgba(255,220,130,0.10) 0%, rgba(0,0,0,0) 55%, rgba(18,58,90,0.34) 100%)",
      }} />
      <div style={{
        position: "absolute", top: 44, left: 44, fontFamily: "Poppins, sans-serif", fontWeight: 700,
        fontSize: 30, color: "rgba(255,255,255,.85)", textShadow: "2px 2px 0 rgba(18,58,90,.55)",
      }}>CONTOH 3D ANAK</div>
      <Subtitle idx={idx} local={local} durF={durF} />
      <Audio src={staticFile("music.mp3")} volume={0.3} />
      {SCENES.map((s, i) => (
        <Sequence key={i} from={Math.round(STARTS[i] * FPS)} durationInFrames={Math.ceil(s.dur * FPS) + 6}>
          <Audio src={staticFile(s.file)} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

import { bundle } from "@remotion/bundler";
import { selectComposition, renderMedia } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Render the SHORT (1440x2560, 2K vertical, ~2 minutes) — Kisah Sejarah Dunia run4.
// Runs on GitHub Actions. Output: out/kisah-sejarah-dunia-run5-short-2k.mp4
const projectDir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(projectDir, "out");
const outPath = path.join(outDir, "kisah-sejarah-dunia-run5-short-2k.mp4");
const BROWSER = process.env.REMOTION_BROWSER || null;
fs.mkdirSync(outDir, { recursive: true });

console.log("Bundling...");
const serveUrl = await bundle({
  entryPoint: path.join(projectDir, "src/index.ts"),
  publicDir: path.join(projectDir, "public"),
  onProgress: () => {},
});

const comp = await selectComposition({
  serveUrl,
  id: "KisahSejarahDunia5Short",
  ...(BROWSER ? { browserExecutable: BROWSER } : {}),
});
console.log(
  `Composition KisahSejarahDunia5Short: ${comp.width}x${comp.height}, ${comp.durationInFrames} frames @${comp.fps}fps`
);

await renderMedia({
  composition: comp,
  serveUrl,
  codec: "h264",
  pixelFormat: "yuv420p",
  crf: 18,
  audioCodec: "aac",
  outputLocation: outPath,
  ...(BROWSER ? { browserExecutable: BROWSER } : {}),
  concurrency: 2,
  overwrite: true,
});
console.log("SHORT RENDER OK:", outPath);

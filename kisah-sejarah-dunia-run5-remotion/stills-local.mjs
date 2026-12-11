import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Local QC stills. Usage: node stills-local.mjs <compId> <frame> <out.png> [more triplets...]
const projectDir = path.dirname(fileURLToPath(import.meta.url));
const BROWSER =
  process.env.REMOTION_BROWSER ||
  "/home/hatch/workspace/remotion-mg/.browser/chrome-headless-shell-linux64/chrome-headless-shell";

const serveUrl = await bundle({
  entryPoint: path.join(projectDir, "src/index.ts"),
  publicDir: path.join(projectDir, "public"),
  onProgress: () => {},
});

const args = process.argv.slice(2);
for (let i = 0; i + 2 < args.length + 1 && i + 2 <= args.length; i += 3) {
  const [id, frame, out] = [args[i], Number(args[i + 1]), args[i + 2]];
  const comp = await selectComposition({ serveUrl, id, browserExecutable: BROWSER });
  await renderStill({
    composition: comp,
    serveUrl,
    frame,
    browserExecutable: BROWSER,
    output: path.isAbsolute(out) ? out : path.join(projectDir, out),
    overwrite: true,
  });
  console.log("STILL OK", id, frame, out);
}
console.log("ALL STILLS DONE");

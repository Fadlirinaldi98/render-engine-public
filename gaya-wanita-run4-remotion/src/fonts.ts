import { loadFont } from "@remotion/fonts";
import { staticFile, delayRender, continueRender } from "remotion";

// Load local Poppins faces (deterministic, offline).
// ATURAN EDIT BARU user 2026-12-07 22:46 WIB: font subtitle WAJIB Poppins Bold
// (bukan Montserrat). Poppins-Bold.ttf dipakai untuk weight 700 & 800,
// Poppins-SemiBold.ttf untuk weight 600.
const handle = delayRender("Loading Poppins fonts");

Promise.all([
  loadFont({
    family: "Poppins",
    url: staticFile("fonts/Poppins-Bold.ttf"),
    format: "truetype",
    weight: "700",
  }),
  loadFont({
    family: "Poppins",
    url: staticFile("fonts/Poppins-Bold.ttf"),
    format: "truetype",
    weight: "800",
  }),
  loadFont({
    family: "Poppins",
    url: staticFile("fonts/Poppins-SemiBold.ttf"),
    format: "truetype",
    weight: "600",
  }),
])
  .then(() => continueRender(handle))
  .catch((err) => {
    console.error("Font loading failed:", err);
    continueRender(handle);
  });

export const FONT = "Poppins";

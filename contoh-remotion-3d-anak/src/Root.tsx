import React from "react";
import { Composition } from "remotion";
import { Contoh3D, TOTAL_FRAMES } from "./Video";
export const Root: React.FC = () => (
  <Composition id="Contoh3D" component={Contoh3D} durationInFrames={TOTAL_FRAMES}
    fps={30} width={1080} height={1920} />
);

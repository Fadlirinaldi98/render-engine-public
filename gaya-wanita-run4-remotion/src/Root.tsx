import React from "react";
import { Composition } from "remotion";
import { LongVideo, ShortVideo } from "./Video";
import data from "./data.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GayaWanitaRun4Long"
        component={LongVideo}
        durationInFrames={data.totalLong}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="GayaWanitaRun4Short"
        component={ShortVideo}
        durationInFrames={data.totalShort}
        fps={30}
        width={1440}
        height={2560}
      />
    </>
  );
};

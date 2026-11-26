import "./index.css";
import { Composition } from "remotion";
import { VIDEO_CONFIG } from "./design/theme";
import { Ep01KetukanLantaiEmpat } from "./episodes/ep01/Ep01KetukanLantaiEmpat";
import ep01Timings from "./episodes/ep01/timings.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Ep01KetukanLantaiEmpat"
        component={Ep01KetukanLantaiEmpat}
        durationInFrames={ep01Timings.totalDurationInFrames}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
    </>
  );
};

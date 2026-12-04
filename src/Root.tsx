import "./index.css";
import { Composition, Folder, Still } from "remotion";
import { EpisodeThumbnail } from "./components/core/EpisodeThumbnail";
import { VIDEO_CONFIG } from "./design/theme";
import { Ep01KetukanLantaiEmpat } from "./episodes/ep01/Ep01KetukanLantaiEmpat";
import ep01Timings from "./episodes/ep01/timings.json";
import { Ep02PenumpangGerbongTerakhir } from "./episodes/ep02/Ep02PenumpangGerbongTerakhir";
import ep02Timings from "./episodes/ep02/timings.json";
import { Ep03RekamanCctvShiftMalam } from "./episodes/ep03/Ep03RekamanCctvShiftMalam";
import ep03Timings from "./episodes/ep03/timings.json";
import { Ep04SemeruPart1 } from "./episodes/ep04/Ep04SemeruPart1";
import ep04Timings from "./episodes/ep04/timings.json";
import { Ep05SemeruPart2 } from "./episodes/ep05/Ep05SemeruPart2";
import ep05Timings from "./episodes/ep05/timings.json";
import { Ep06SemeruPart3 } from "./episodes/ep06/Ep06SemeruPart3";
import ep06Timings from "./episodes/ep06/timings.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Episodes">
        <Composition
          id="Ep01KetukanLantaiEmpat"
          component={Ep01KetukanLantaiEmpat}
          durationInFrames={ep01Timings.totalDurationInFrames}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Ep02PenumpangGerbongTerakhir"
          component={Ep02PenumpangGerbongTerakhir}
          durationInFrames={ep02Timings.totalDurationInFrames}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Ep03RekamanCctvShiftMalam"
          component={Ep03RekamanCctvShiftMalam}
          durationInFrames={ep03Timings.totalDurationInFrames}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Ep04SemeruPart1"
          component={Ep04SemeruPart1}
          durationInFrames={ep04Timings.totalFrames}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Ep05SemeruPart2"
          component={Ep05SemeruPart2}
          durationInFrames={ep05Timings.totalFrames}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Ep06SemeruPart3"
          component={Ep06SemeruPart3}
          durationInFrames={ep06Timings.totalFrames}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
      </Folder>

      <Folder name="Thumbnails">
        <Still
          id="Ep01Thumbnail"
          component={EpisodeThumbnail}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            episode: "ep01",
            badge: "RIDDLE HORROR • EP. 01",
            titleLine1: "KETUKAN",
            titleLine2: "LANTAI EMPAT",
            teaserLine: "Kenapa tulisannya tidak terbalik?",
          }}
        />
        <Still
          id="Ep02Thumbnail"
          component={EpisodeThumbnail}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            episode: "ep02",
            badge: "URBAN LEGEND • EP. 02",
            titleLine1: "GERBONG",
            titleLine2: "TERAKHIR",
            teaserLine: "Gerbong 8 harusnya dikunci dari sore...",
          }}
        />
        <Still
          id="Ep03Thumbnail"
          component={EpisodeThumbnail}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            episode: "ep03",
            badge: "CREEPYPASTA • EP. 03",
            titleLine1: "REKAMAN CCTV",
            titleLine2: "SHIFT MALAM",
            teaserLine: "Siapa yang merekam dari belakang?",
          }}
        />
        <Still
          id="Ep04Thumbnail"
          component={EpisodeThumbnail}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            episode: "ep04",
            badge: "CARITA HARITA • PART 1",
            titleLine1: "HILANG DI DEKAPAN",
            titleLine2: "SEMERU",
            teaserLine: "Cuma 2 menit... sahabatnya raib ditelan kabut.",
          }}
        />
        <Still
          id="Ep05Thumbnail"
          component={EpisodeThumbnail}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            episode: "ep05",
            badge: "CARITA HARITA • PART 2",
            titleLine1: "PENCARIAN DI KABUT",
            titleLine2: "KALIMATI",
            teaserLine: "",
          }}
        />
        <Still
          id="Ep06Thumbnail"
          component={EpisodeThumbnail}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{
            episode: "ep06",
            badge: "CARITA HARITA • TAMAT",
            titleLine1: "JAWABAN DI LUAR",
            titleLine2: "NALAR",
            teaserLine: "",
          }}
        />
      </Folder>
    </>
  );
};

import React from "react";
import { Composition } from "remotion";
import { MasterVideo, MASTER_VIDEO_DURATION_FRAMES } from "./MasterVideo";
import { Scene01LuxuryContrast } from "./scenes/Scene01LuxuryContrast";
import { Scene02Origin } from "./scenes/Scene02Origin";
import { Scene03WorldChampionship } from "./scenes/Scene03WorldChampionship";
import { Scene04ChannelingDefect } from "./scenes/Scene04ChannelingDefect";
import { Scene05TotalImmersion } from "./scenes/Scene05TotalImmersion";
import { Scene06SubBoilingChemistry } from "./scenes/Scene06SubBoilingChemistry";
import { Scene07PneumaticPressure } from "./scenes/Scene07PneumaticPressure";
import { Scene08MicroPaperMembrane } from "./scenes/Scene08MicroPaperMembrane";
import { Scene09PolypropyleneDurability } from "./scenes/Scene09PolypropyleneDurability";
import { Scene10SqueegeePuckEjection } from "./scenes/Scene10SqueegeePuckEjection";
import { Scene11CostPerUse } from "./scenes/Scene11CostPerUse";
import { Scene12SpecialScoreVerdict } from "./scenes/Scene12SpecialScoreVerdict";
import { Thumbnail } from "./Thumbnail";
import { BicMasterVideo, BIC_MASTER_VIDEO_DURATION_FRAMES } from "./BicMasterVideo";
import { BicThumbnail } from "./BicThumbnail";
import { CasioMasterVideo } from "./CasioMasterVideo";
import { CasioThumbnail } from "./CasioThumbnail";
import { CasioShortVideo, CASIO_SHORT_DURATION_FRAMES } from "./CasioShortVideo";

import { MokaMasterVideo, MOKA_MASTER_VIDEO_DURATION_FRAMES } from "./MokaMasterVideo";
import { MokaThumbnail } from "./MokaThumbnail";
import { MokaShortVideo, MOKA_SHORT_DURATION_FRAMES } from "./MokaShortVideo";
import { LodgeMasterVideo, LODGE_MASTER_VIDEO_DURATION_FRAMES } from "./LodgeMasterVideo";
import { LodgeShortVideo, LODGE_SHORT_DURATION_FRAMES } from "./LodgeShortVideo";
import { LodgeThumbnail } from "./LodgeThumbnail";
import { VictorinoxMasterVideo, VICTORINOX_MASTER_VIDEO_DURATION_FRAMES } from "./VictorinoxMasterVideo";
import { VictorinoxShortVideo, VICTORINOX_SHORT_DURATION_FRAMES } from "./VictorinoxShortVideo";
import { VictorinoxThumbnail } from "./VictorinoxThumbnail";
import { ZojirushiMasterVideo, ZOJIRUSHI_MASTER_VIDEO_DURATION_FRAMES } from "./ZojirushiMasterVideo";
import { ZojirushiShortVideo, ZOJIRUSHI_SHORT_DURATION_FRAMES } from "./ZojirushiShortVideo";
import { ZojirushiThumbnail } from "./ZojirushiThumbnail";
import { SonyMDRMasterVideo, SONY_MDR_MASTER_VIDEO_DURATION_FRAMES } from "./SonyMDRMasterVideo";
import { SonyMDRShortVideo, SONY_MDR_SHORT_DURATION_FRAMES } from "./SonyMDRShortVideo";
import { SonyMDRThumbnail } from "./SonyMDRThumbnail";



export const Root: React.FC = () => {
  return (
    <>
      {/* 1. Master Sequence: Full 12-Scene Cinematic Video Essay (~2m 11s) */}
      <Composition
        id="AeroPressMaster"
        component={MasterVideo}
        durationInFrames={MASTER_VIDEO_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 2. Video 2: Bic Cristal Master Video Essay (~2m 34s) */}
      <Composition
        id="BicCristalMaster"
        component={BicMasterVideo}
        durationInFrames={BIC_MASTER_VIDEO_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 3. Video 3: Casio F-91W 4-Minute Master Video Essay (7,200 frames @ 30fps) */}
      <Composition
        id="CasioMaster"
        component={CasioMasterVideo}
        durationInFrames={7200}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 4. Video 4: Bialetti Moka Express Master Video Essay (~3m 34s) */}
      <Composition
        id="MokaMaster"
        component={MokaMasterVideo}
        durationInFrames={MOKA_MASTER_VIDEO_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 2. Individual Scene Compositions (Can be rendered as individual Shorts / Reels) */}
      <Composition
        id="Scene01"
        component={Scene01LuxuryContrast}
        durationInFrames={350}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene02"
        component={Scene02Origin}
        durationInFrames={355}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene03"
        component={Scene03WorldChampionship}
        durationInFrames={355}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene04"
        component={Scene04ChannelingDefect}
        durationInFrames={330}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene05"
        component={Scene05TotalImmersion}
        durationInFrames={340}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene06"
        component={Scene06SubBoilingChemistry}
        durationInFrames={350}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene07"
        component={Scene07PneumaticPressure}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene08"
        component={Scene08MicroPaperMembrane}
        durationInFrames={305}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene09"
        component={Scene09PolypropyleneDurability}
        durationInFrames={305}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene10"
        component={Scene10SqueegeePuckEjection}
        durationInFrames={320}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene11"
        component={Scene11CostPerUse}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene12"
        component={Scene12SpecialScoreVerdict}
        durationInFrames={330}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 3. YouTube Thumbnail Compositions (1920x1080 Full HD with Viral Hook Stickers) */}
      <Composition
        id="ThumbnailWin"
        component={() => <Thumbnail variant="how-did-it-win" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ThumbnailBeat"
        component={() => <Thumbnail variant="it-beat-this" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ThumbnailBetter"
        component={() => <Thumbnail variant="better-coffee" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 4. Bic Cristal YouTube Thumbnail Compositions */}
      <Composition
        id="BicThumbnailBeat"
        component={() => <BicThumbnail variant="it-beat-600" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BicThumbnailLegal"
        component={() => <BicThumbnail variant="how-is-this-legal" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BicThumbnailMoMA"
        component={() => <BicThumbnail variant="moma-bought-this" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 5. Casio F-91W YouTube Thumbnail Compositions */}
      <Composition
        id="CasioThumbnailBeat"
        component={() => <CasioThumbnail variant="it-beat-10000" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CasioThumbnailWhy"
        component={() => <CasioThumbnail variant="why-is-this-15" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CasioThumbnailRolex"
        component={() => <CasioThumbnail variant="rolex-killer" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />

      
      {/* 5b. Casio F-91W YouTube Short / Reel (9:16 Vertical, 57s) */}
      <Composition
        id="CasioShort"
        component={CasioShortVideo}
        durationInFrames={CASIO_SHORT_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* 6. Bialetti Moka Express YouTube Thumbnail Compositions */}
      <Composition
        id="MokaThumbnailBeat"
        component={() => <MokaThumbnail variant="it-beat-3000" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="MokaThumbnailWhy"
        component={() => <MokaThumbnail variant="why-is-this-35" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="MokaThumbnailItalian"
        component={() => <MokaThumbnail variant="italian-secret" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 7. Bialetti Moka Express YouTube Short / Reel (9:16 Vertical, 58s) */}
      <Composition
        id="MokaShort"
        component={MokaShortVideo}
        durationInFrames={MOKA_SHORT_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* 8. Lodge Cast Iron Skillet Master Video Essay (~4m 05s / 7,346 frames) */}
      <Composition
        id="LodgeMaster"
        component={LodgeMasterVideo}
        durationInFrames={LODGE_MASTER_VIDEO_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 9. Lodge Cast Iron Skillet YouTube Short / Reel (9:16 Vertical, 57s) */}
      <Composition
        id="LodgeShort"
        component={LodgeShortVideo}
        durationInFrames={LODGE_SHORT_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* 10. Lodge Cast Iron Skillet YouTube Thumbnail Compositions */}
      <Composition
        id="LodgeThumbnailBeat"
        component={() => <LodgeThumbnail variant="it-beat-300" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="LodgeThumbnailWhy"
        component={() => <LodgeThumbnail variant="why-is-this-25" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="LodgeThumbnailKiller"
        component={() => <LodgeThumbnail variant="teflon-killer" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 11. Victorinox Swiss Army Knife 3D Master Video Essay (~3m 17s / 5,909 frames) */}
      <Composition
        id="VictorinoxMaster"
        component={VictorinoxMasterVideo}
        durationInFrames={VICTORINOX_MASTER_VIDEO_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 12. Victorinox Swiss Army Knife 3D YouTube Short / Reel (9:16 Vertical, 52.63s) */}
      <Composition
        id="VictorinoxShort"
        component={VictorinoxShortVideo}
        durationInFrames={VICTORINOX_SHORT_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* 13. Victorinox YouTube Thumbnail Compositions */}
      <Composition
        id="VictorinoxThumbnailBeat"
        component={() => <VictorinoxThumbnail variant="it-beat-250" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="VictorinoxThumbnailWhy"
        component={() => <VictorinoxThumbnail variant="why-is-this-42" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="VictorinoxThumbnailSwiss"
        component={() => <VictorinoxThumbnail variant="swiss-secret" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 14. Zojirushi Stainless Vacuum Mug 3D Master Video Essay */}
      <Composition
        id="ZojirushiMaster"
        component={ZojirushiMasterVideo}
        durationInFrames={ZOJIRUSHI_MASTER_VIDEO_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 15. Zojirushi Stainless Vacuum Mug 3D YouTube Short (9:16 Vertical, < 60s) */}
      <Composition
        id="ZojirushiShort"
        component={ZojirushiShortVideo}
        durationInFrames={ZOJIRUSHI_SHORT_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* 16. Zojirushi YouTube Thumbnail Compositions */}
      <Composition
        id="ZojirushiThumbnailBeat"
        component={() => <ZojirushiThumbnail variant="it-beat-150" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ZojirushiThumbnailWhy"
        component={() => <ZojirushiThumbnail variant="why-is-this-35" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ZojirushiThumbnailCopper"
        component={() => <ZojirushiThumbnail variant="copper-secret" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 17. Sony MDR-7506 Studio Headphones 3D Master Video Essay */}
      <Composition
        id="SonyMDRMaster"
        component={SonyMDRMasterVideo}
        durationInFrames={SONY_MDR_MASTER_VIDEO_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 18. Sony MDR-7506 Studio Headphones 3D YouTube Short (9:16 Vertical, < 60s) */}
      <Composition
        id="SonyMDRShort"
        component={SonyMDRShortVideo}
        durationInFrames={SONY_MDR_SHORT_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* 19. Sony MDR-7506 YouTube Thumbnail Compositions */}
      <Composition
        id="SonyMDRThumbnailBeat"
        component={() => <SonyMDRThumbnail variant="it-beat-550" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="SonyMDRThumbnailWhy"
        component={() => <SonyMDRThumbnail variant="why-is-this-99" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="SonyMDRThumbnailScrews"
        component={() => <SonyMDRThumbnail variant="four-screws" />}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};

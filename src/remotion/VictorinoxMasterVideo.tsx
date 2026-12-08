import React from "react";
import { AbsoluteFill, Audio, Series, staticFile, useVideoConfig } from "remotion";
import { HeaderBadge } from "./components/HeaderBadge";
import { AnimatedCard } from "./components/AnimatedCard";
import { CaptionBar, CaptionSegment } from "./components/CaptionBar";
import { DiagramType, Scene3DStage } from "./components/Scene3DStage";
import { ThreeDSceneMode } from "./components/Victorinox3DCanvas";

export const VICTORINOX_MASTER_VIDEO_DURATION_FRAMES = 5938;

interface MasterSceneDef {
  frames: number;
  audio: string;
  image: string;
  prevImage?: string;
  threeMode?: ThreeDSceneMode;
  hybridOverlay?: boolean;
  wireframeOnly?: boolean;
  orbitDir: 1 | -1;
  telemetryBadge: string;
  telemetryValue: string;
  telemetrySub: string;
  diagramType?: DiagramType;
  cardTag: string;
  cardTitle: string;
  cardDesc: string;
  accent?: "emerald" | "amber" | "sky";
  captions: CaptionSegment[];
  isLastScene?: boolean;
}

const SCENES: MasterSceneDef[] = [
  // Scene 1: Real Studio Hero Photo (Slate & Walnut macro)
  {
    frames: 622,
    audio: "audio/victorinox/victorinox_scene01_in.mp3",
    image: "images/victorinox-scene-01-hero.jpg",
    orbitDir: 1,
    telemetryBadge: "THE EDC PARADOX",
    telemetryValue: "$42 vs. $250",
    telemetrySub: "1891 Swiss Icon vs. Titanium Hype",
    cardTag: "The Luxury Paradox",
    cardTitle: "$42 Victorinox vs. $250 Titanium EDC",
    cardDesc: "Flown aboard NASA Space Shuttles • 15 tools in 97 grams",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 315, text: "Walk into any modern everyday carry forum, and you will find enthusiasts flaunting two hundred and fifty dollar titanium folding knives with ceramic bearings." },
      { startFrame: 315, endFrame: 616, text: "Yet sitting in the pocket of astronauts and engineers is a forty-two dollar red icon conceived in eighteen ninety-one: the Victorinox Swiss Army Knife." },
    ],
  },
  // Scene 2: Hybrid — Real 1890s Swiss Cutler Workbench Photo + Floating 3D CAD Vector Wireframe Knife
  {
    frames: 545,
    audio: "audio/victorinox/victorinox_scene02_in.mp3",
    image: "images/victorinox-scene-02-origin.jpg",
    prevImage: "images/victorinox-scene-01-hero.jpg",
    threeMode: "origin",
    hybridOverlay: true,
    wireframeOnly: true,
    orbitDir: -1,
    telemetryBadge: "IBACH, SWITZERLAND",
    telemetryValue: "Est. 1891",
    telemetrySub: "Karl Elsener • 3D Blueprint CAD",
    cardTag: "The Origin",
    cardTitle: "Karl Elsener's Swiss Cutler Workshop",
    cardDesc: "Blade, screwdriver, can opener & reamer unified around a single spring",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 280, text: "In eighteen ninety-one, Swiss master cutler Karl Elsener in Ibach realized Swiss soldiers needed a compact tool built in Switzerland rather than Germany." },
      { startFrame: 280, endFrame: 540, text: "He engineered a compact folding chassis uniting blade, screwdriver, can opener, and reamer around a single shared spring." },
    ],
  },
  // Scene 3: Real MoMA Museum Vitrine Photo
  {
    frames: 455,
    audio: "audio/victorinox/victorinox_scene03_in.mp3",
    image: "images/victorinox-scene-03-museum.jpg",
    prevImage: "images/victorinox-scene-02-origin.jpg",
    orbitDir: 1,
    telemetryBadge: "GLOBAL HERITAGE",
    telemetryValue: "500M+ Crafted",
    telemetrySub: "MoMA Permanent Collection • NASA",
    cardTag: "Cultural Proof",
    cardTitle: "MoMA Industrial Design Collection",
    cardDesc: "Over 500 million pocket knives produced with timeless ergonomics",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 215, text: "Over five hundred million Victorinox pocket knives have been crafted since those early workshops." },
      { startFrame: 215, endFrame: 450, text: "Today, the classic red Swiss Army Knife sits permanently in New York's Museum of Modern Art and has flown aboard NASA space shuttle missions." },
    ],
  },
  // Scene 4: Real Side-by-Side Comparison Photo (Broken cheap tools vs. Victorinox)
  {
    frames: 446,
    audio: "audio/victorinox/victorinox_scene04_in.mp3",
    image: "images/victorinox-scene-04-comparison.jpg",
    prevImage: "images/victorinox-scene-03-museum.jpg",
    orbitDir: -1,
    telemetryBadge: "STATUS QUO FLAW",
    telemetryValue: "Uniform Steel Fail",
    telemetrySub: "Single-hardness stamping rounds tips",
    cardTag: "Why Cheap Tools Break",
    cardTitle: "Single-Sheet Stamping Fatigue",
    cardDesc: "Soft steel tips twist on screws; brittle steel snaps under pry loads",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 228, text: "Most cheap hardware store multi-tools fail quickly because every tool is stamped from one soft sheet of generic steel." },
      { startFrame: 228, endFrame: 441, text: "Put torque on the screwdriver, and the tip twists; cut hardwood, and the edge rolls over immediately." },
    ],
  },
  // Scene 5: Real Swiss Forge Heat-Treatment Photo + Animated 3D HUD Hardness Bars
  {
    frames: 546,
    audio: "audio/victorinox/victorinox_scene05_in.mp3",
    image: "images/victorinox-scene-05-forge.jpg",
    prevImage: "images/victorinox-scene-04-comparison.jpg",
    orbitDir: 1,
    telemetryBadge: "PROPRIETARY ALLOY",
    telemetryValue: "X55CrMo14",
    telemetrySub: "0.55% Carbon • 15% Cr • Mo + V",
    diagramType: "metallurgy",
    cardTag: "Metallurgy Breakthrough",
    cardTitle: "Differential Martensitic Steel",
    cardDesc: "Each tool receives an independent heat-treatment cycle",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 300, text: "Victorinox solves this through differential metallurgy using proprietary martensitic stainless steel alloyed with carbon, chromium, molybdenum, and vanadium." },
      { startFrame: 300, endFrame: 540, text: "Instead of one uniform hardness, each component is heat-treated for its exact mechanical role." },
    ],
  },
  // Scene 6: Full-Screen Three.js 3D Metallurgy Animation (Glowing 56 HRC blade + rising 3D HRC columns)
  {
    frames: 511,
    audio: "audio/victorinox/victorinox_scene06_in.mp3",
    image: "images/victorinox-scene-05-forge.jpg",
    threeMode: "metallurgy",
    orbitDir: -1,
    telemetryBadge: "ROCKWELL C SCALE",
    telemetryValue: "56 HRC vs. 49 HRC",
    telemetrySub: "3D Differential Tempering Model",
    diagramType: "metallurgy",
    cardTag: "3D Precision Tempering",
    cardTitle: "56 HRC Blade • 49 HRC Drivers",
    cardDesc: "Sharpens in 60s on a ceramic mug rim without brittle chipping",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 276, text: "The main drop-point blade is tempered to fifty-six Rockwell C, balancing crisp edge retention with toughness so it never shatters under lateral load." },
      { startFrame: 276, endFrame: 505, text: "Meanwhile, the screwdrivers sit at forty-nine Rockwell to absorb twisting shock without snapping." },
    ],
  },
  // Scene 7: Full-Screen Three.js 3D Slip-Joint Kinematics (Animated 0° -> 90° -> 180° blade cycle)
  {
    frames: 498,
    audio: "audio/victorinox/victorinox_scene07_in.mp3",
    image: "images/victorinox-scene-07-backspring.jpg",
    threeMode: "slipjoint",
    orbitDir: 1,
    telemetryBadge: "1891 KINEMATICS",
    telemetryValue: "Slip-Joint Spine",
    telemetrySub: "3D Cam Detent: 0° → 90° → 180°",
    diagramType: "slipjoint",
    cardTag: "3D Mechanical Motion",
    cardTitle: "Full-Length Tempered Backsprings",
    cardDesc: "Continuous cam torque resists pocket lint, mud, and corrosion",
    accent: "sky",
    captions: [
      { startFrame: 0, endFrame: 252, text: "Look at the open spine, and you discover Karl Elsener's slip-joint kinematics." },
      { startFrame: 252, endFrame: 492, text: "There are no fragile liner locks, coil springs, or sliding buttons to clog with pocket lint—just full-length steel backsprings applying continuous cam torque." },
    ],
  },
  // Scene 8: Full-Screen Three.js 3D Exploded CAD Teardown
  {
    frames: 506,
    audio: "audio/victorinox/victorinox_scene08_in.mp3",
    image: "images/victorinox-scene-06-exploded.jpg",
    threeMode: "exploded",
    orbitDir: -1,
    telemetryBadge: "CHASSIS ARCHITECTURE",
    telemetryValue: "97 Grams Total",
    telemetrySub: "Solid Brass Rivets + 1.2mm Al Liners",
    cardTag: "3D Exploded CAD",
    cardTitle: "Peened Brass & Aluminum Sandwich",
    cardDesc: "Zero galvanic corrosion • Rinse with warm water & mineral oil",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 268, text: "Solid brass rivets peened through one-point-two millimeter aluminum alloy liners bind the entire ninety-seven gram chassis together." },
      { startFrame: 268, endFrame: 500, text: "There is zero galvanic corrosion, and rinsing under warm water restores factory snap in seconds." },
    ],
  },
  // Scene 9: Real Top-Down Knolling Exploded Disassembly Photo
  {
    frames: 466,
    audio: "audio/victorinox/victorinox_scene09_in.mp3",
    image: "images/victorinox-scene-06-exploded.jpg",
    prevImage: "images/victorinox-scene-07-backspring.jpg",
    orbitDir: 1,
    telemetryBadge: "TOOL DENSITY",
    telemetryValue: "15 Tools • 91mm",
    telemetrySub: "Actual Disassembled Knolling Parts",
    cardTag: "Pocket Capability",
    cardTitle: "91 × 26 × 21mm Huntsman Platform",
    cardDesc: "Spring-tensioned micro-scissors & double-cut wood saw included",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 232, text: "Inside a pocket footprint just ninety-one millimeters long, the Huntsman packs fifteen genuine tools:" },
      { startFrame: 232, endFrame: 460, text: "two razor blades, double-cut wood saw, spring-tensioned scissors, bottle and can openers, corkscrew, tweezers, and toothpick." },
    ],
  },
  // Scene 10: Real Close-Up Backspring & Brass Rivet Macro Photo
  {
    frames: 400,
    audio: "audio/victorinox/victorinox_scene10_in.mp3",
    image: "images/victorinox-scene-07-backspring.jpg",
    prevImage: "images/victorinox-scene-06-exploded.jpg",
    orbitDir: -1,
    telemetryBadge: "HONEST CAVEATS",
    telemetryValue: "3 Compromises",
    telemetrySub: "Non-locking • Soft Cellidor • No Carry-On",
    cardTag: "The Unvarnished Flaws",
    cardTitle: "Non-Locking & Carry-On Restrictions",
    cardDesc: "Not for heavy prying • Glossy Cellidor scales scuff against keys",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 202, text: "Still, we keep it honest. The non-locking blade is never meant for heavy prying," },
      { startFrame: 202, endFrame: 394, text: "glossy Cellidor scales scuff easily against house keys, and airport carry-on rules strictly forbid blades in cabin luggage." },
    ],
  },
  // Scene 11: Full-Screen Three.js 3D Cost-Per-Use Comparison Towers
  {
    frames: 509,
    audio: "audio/victorinox/victorinox_scene11_in.mp3",
    image: "images/victorinox-scene-04-comparison.jpg",
    threeMode: "cpu",
    orbitDir: 1,
    telemetryBadge: "COST-PER-USE MATH",
    telemetryValue: "< $0.004 / Task",
    telemetrySub: "40-year lifespan vs. 2-year junk",
    diagramType: "cpu",
    cardTag: "3D Ownership Economics",
    cardTitle: "$42 Heirloom vs. 20 Disposable Tools",
    cardDesc: "Zero planned obsolescence • Backed by lifetime factory repair",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 254, text: "Compare the economics over twenty years. Cheap eighteen-dollar multi-tools strip rivets and rust out every two years." },
      { startFrame: 254, endFrame: 503, text: "A single forty-two dollar Victorinox outlasts twenty disposable replacements—costing less than half a cent per task." },
    ],
  },
  // Scene 12: Full-Screen Three.js 3D Verdict Turntable (9.5 / 10 Modern Masterpiece)
  {
    frames: 434,
    audio: "audio/victorinox/victorinox_scene12_in.mp3",
    image: "images/victorinox-scene-01-hero.jpg",
    threeMode: "verdict",
    orbitDir: -1,
    telemetryBadge: "FINAL VERDICT",
    telemetryValue: "9.5 / 10",
    telemetrySub: "Modern Masterpiece",
    diagramType: "verdict",
    cardTag: "The Special Index™",
    cardTitle: "Modern Masterpiece (9.5 / 10)",
    cardDesc: "Read the full teardown & interactive CPU calculator on isitspecial.com",
    accent: "emerald",
    isLastScene: true,
    captions: [
      { startFrame: 0, endFrame: 232, text: "With differential Swiss steel, zero-failure slip-joint springs, and a legendary lifetime service guarantee," },
      { startFrame: 232, endFrame: 424, text: "the Victorinox Huntsman earns an authoritative nine point five out of ten. A true Modern Masterpiece." },
    ],
  },
];

const ACCENT_MAP = {
  emerald: {
    tagBg: "rgba(6, 78, 59, 0.92)",
    tagColor: "#34d399",
    tagBorder: "#10b981",
    borderColor: "#10b981",
    glowColor: "rgba(16, 185, 129, 0.25)",
  },
  amber: {
    tagBg: "rgba(120, 53, 15, 0.92)",
    tagColor: "#fbbf24",
    tagBorder: "#f59e0b",
    borderColor: "rgba(245, 158, 11, 0.85)",
    glowColor: "rgba(245, 158, 11, 0.22)",
  },
  sky: {
    tagBg: "rgba(12, 74, 110, 0.92)",
    tagColor: "#38bdf8",
    tagBorder: "#0ea5e9",
    borderColor: "#38bdf8",
    glowColor: "rgba(56, 189, 248, 0.25)",
  },
};

const SceneWrapper: React.FC<{ scene: MasterSceneDef }> = ({ scene }) => {
  const { durationInFrames } = useVideoConfig();
  const colors = ACCENT_MAP[scene.accent || "emerald"];

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden", fontFamily: "Segoe UI, Inter, sans-serif" }}>
      <Audio src={staticFile(scene.audio)} />
      <Scene3DStage
        currentImage={scene.image}
        prevImage={scene.prevImage}
        threeMode={scene.threeMode}
        hybridOverlay={scene.hybridOverlay}
        wireframeOnly={scene.wireframeOnly}
        orbitDir={scene.orbitDir}
        telemetryBadge={scene.telemetryBadge}
        telemetryValue={scene.telemetryValue}
        telemetrySub={scene.telemetrySub}
        diagramType={scene.diagramType}
        isLastScene={scene.isLastScene}
        fadeDurationFrames={14}
      />
      <HeaderBadge />
      <AnimatedCard
        startFrame={12}
        exitLeadFrames={Math.min(24, Math.floor(durationInFrames * 0.1))}
        tagText={scene.cardTag}
        tagBg={colors.tagBg}
        tagColor={colors.tagColor}
        tagBorder={colors.tagBorder}
        borderColor={colors.borderColor}
        glowColor={colors.glowColor}
        title={scene.cardTitle}
        description={scene.cardDesc}
        bottom={118}
      />
      <CaptionBar captions={scene.captions} bottom={38} />
    </AbsoluteFill>
  );
};

export const VictorinoxMasterVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#020617" }}>
      <Series>
        {SCENES.map((scene, i) => (
          <Series.Sequence key={i} durationInFrames={scene.frames}>
            <SceneWrapper scene={scene} />
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};

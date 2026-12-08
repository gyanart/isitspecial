import React from "react";
import { AbsoluteFill, Audio, Series, staticFile, useVideoConfig } from "remotion";
import { HeaderBadge } from "./components/HeaderBadge";
import { AnimatedCard } from "./components/AnimatedCard";
import { CaptionBar, CaptionSegment } from "./components/CaptionBar";
import { DiagramType, Scene3DStage } from "./components/Scene3DStage";

export const VICTORINOX_MASTER_VIDEO_DURATION_FRAMES = 5909;

interface MasterSceneDef {
  frames: number;
  audio: string;
  image: string;
  prevImage?: string;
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
  {
    frames: 596,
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
      { startFrame: 0, endFrame: 300, text: "Walk into any modern everyday carry forum, and you will find enthusiasts flaunting two hundred and fifty dollar titanium folding knives with ceramic bearings." },
      { startFrame: 300, endFrame: 590, text: "Yet sitting in the pocket of astronauts and engineers is a forty-two dollar red icon conceived in eighteen ninety-one: the Victorinox Swiss Army Knife." },
    ],
  },
  {
    frames: 565,
    audio: "audio/victorinox/victorinox_scene02_in.mp3",
    image: "images/victorinox-scene-02-origin.jpg",
    prevImage: "images/victorinox-scene-01-hero.jpg",
    orbitDir: -1,
    telemetryBadge: "IBACH, SWITZERLAND",
    telemetryValue: "Est. 1891",
    telemetrySub: "Karl Elsener • Modell 1890",
    cardTag: "The Origin",
    cardTitle: "Karl Elsener's Swiss Cutler Workshop",
    cardDesc: "Blade, screwdriver, can opener & reamer unified around a single spring",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 290, text: "In eighteen ninety-one, Swiss master cutler Karl Elsener in Ibach realized Swiss soldiers needed a compact tool built in Switzerland rather than Germany." },
      { startFrame: 290, endFrame: 560, text: "He engineered a compact folding chassis uniting blade, screwdriver, can opener, and reamer around a single shared spring." },
    ],
  },
  {
    frames: 488,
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
      { startFrame: 0, endFrame: 230, text: "Over five hundred million Victorinox pocket knives have been crafted since those early workshops." },
      { startFrame: 230, endFrame: 482, text: "Today, the classic red Swiss Army Knife sits permanently in New York's Museum of Modern Art and has flown aboard NASA space shuttle missions." },
    ],
  },
  {
    frames: 449,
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
      { startFrame: 0, endFrame: 230, text: "Most cheap hardware store multi-tools fail quickly because every tool is stamped from one soft sheet of generic steel." },
      { startFrame: 230, endFrame: 444, text: "Put torque on the screwdriver, and the tip twists; cut hardwood, and the edge rolls over immediately." },
    ],
  },
  {
    frames: 508,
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
      { startFrame: 0, endFrame: 280, text: "Victorinox solves this through differential metallurgy using proprietary martensitic stainless steel alloyed with carbon, chromium, molybdenum, and vanadium." },
      { startFrame: 280, endFrame: 502, text: "Instead of one uniform hardness, each component is heat-treated for its exact mechanical role." },
    ],
  },
  {
    frames: 491,
    audio: "audio/victorinox/victorinox_scene06_in.mp3",
    image: "images/victorinox-scene-06-exploded.jpg",
    prevImage: "images/victorinox-scene-05-forge.jpg",
    orbitDir: -1,
    telemetryBadge: "ROCKWELL C SCALE",
    telemetryValue: "56 HRC vs. 49 HRC",
    telemetrySub: "Edge retention balanced with shock absorption",
    diagramType: "metallurgy",
    cardTag: "Precision Tempering",
    cardTitle: "56 HRC Blade • 49 HRC Drivers",
    cardDesc: "Sharpens in 60s on a ceramic mug rim without brittle chipping",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 265, text: "The main drop-point blade is tempered to fifty-six Rockwell C, balancing crisp edge retention with toughness so it never shatters under lateral load." },
      { startFrame: 265, endFrame: 486, text: "Meanwhile, the screwdrivers sit at forty-nine Rockwell to absorb twisting shock without snapping." },
    ],
  },
  {
    frames: 474,
    audio: "audio/victorinox/victorinox_scene07_in.mp3",
    image: "images/victorinox-scene-07-backspring.jpg",
    prevImage: "images/victorinox-scene-06-exploded.jpg",
    orbitDir: 1,
    telemetryBadge: "1891 KINEMATICS",
    telemetryValue: "Slip-Joint Spine",
    telemetrySub: "Zero tiny torsion coils or liner locks",
    diagramType: "slipjoint",
    cardTag: "Anti-Fragile Mechanics",
    cardTitle: "Full-Length Tempered Backsprings",
    cardDesc: "Continuous cam torque resists pocket lint, mud, and corrosion",
    accent: "sky",
    captions: [
      { startFrame: 0, endFrame: 240, text: "Look at the open spine, and you discover Karl Elsener's slip-joint kinematics." },
      { startFrame: 240, endFrame: 468, text: "There are no fragile liner locks, coil springs, or sliding buttons to clog with pocket lint—just full-length steel backsprings applying continuous cam torque." },
    ],
  },
  {
    frames: 472,
    audio: "audio/victorinox/victorinox_scene08_in.mp3",
    image: "images/victorinox-scene-06-exploded.jpg",
    prevImage: "images/victorinox-scene-07-backspring.jpg",
    orbitDir: -1,
    telemetryBadge: "CHASSIS ARCHITECTURE",
    telemetryValue: "97 Grams Total",
    telemetrySub: "Solid Brass Rivets + 1.2mm Al Liners",
    cardTag: "Zero-Seize Construction",
    cardTitle: "Peened Brass & Aluminum Sandwich",
    cardDesc: "Zero galvanic corrosion • Rinse with warm water & mineral oil",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 250, text: "Solid brass rivets peened through one-point-two millimeter aluminum alloy liners bind the entire ninety-seven gram chassis together." },
      { startFrame: 250, endFrame: 466, text: "There is zero galvanic corrosion, and rinsing under warm water restores factory snap in seconds." },
    ],
  },
  {
    frames: 471,
    audio: "audio/victorinox/victorinox_scene09_in.mp3",
    image: "images/victorinox-scene-01-hero.jpg",
    prevImage: "images/victorinox-scene-06-exploded.jpg",
    orbitDir: 1,
    telemetryBadge: "TOOL DENSITY",
    telemetryValue: "15 Tools • 91mm",
    telemetrySub: "Scissors • Wood Saw • Drivers • Blades",
    cardTag: "Pocket Capability",
    cardTitle: "91 × 26 × 21mm Huntsman Platform",
    cardDesc: "Spring-tensioned micro-scissors & double-cut wood saw included",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 235, text: "Inside a pocket footprint just ninety-one millimeters long, the Huntsman packs fifteen genuine tools:" },
      { startFrame: 235, endFrame: 465, text: "two razor blades, double-cut wood saw, spring-tensioned scissors, bottle and can openers, corkscrew, tweezers, and toothpick." },
    ],
  },
  {
    frames: 446,
    audio: "audio/victorinox/victorinox_scene10_in.mp3",
    image: "images/victorinox-scene-07-backspring.jpg",
    prevImage: "images/victorinox-scene-01-hero.jpg",
    orbitDir: -1,
    telemetryBadge: "HONEST CAVEATS",
    telemetryValue: "3 Compromises",
    telemetrySub: "Non-locking • Soft Cellidor • No Carry-On",
    cardTag: "The Unvarnished Flaws",
    cardTitle: "Non-Locking & Carry-On Restrictions",
    cardDesc: "Not for heavy prying • Glossy Cellidor scales scuff against keys",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 225, text: "Still, we keep it honest. The non-locking blade is never meant for heavy prying," },
      { startFrame: 225, endFrame: 440, text: "glossy Cellidor scales scuff easily against house keys, and airport carry-on rules strictly forbid blades in cabin luggage." },
    ],
  },
  {
    frames: 512,
    audio: "audio/victorinox/victorinox_scene11_in.mp3",
    image: "images/victorinox-scene-04-comparison.jpg",
    prevImage: "images/victorinox-scene-07-backspring.jpg",
    orbitDir: 1,
    telemetryBadge: "COST-PER-USE MATH",
    telemetryValue: "< $0.004 / Task",
    telemetrySub: "40-year lifespan vs. 2-year junk",
    diagramType: "cpu",
    cardTag: "Long-Term Economics",
    cardTitle: "$42 Heirloom vs. 20 Disposable Tools",
    cardDesc: "Zero planned obsolescence • Backed by lifetime factory repair",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 255, text: "Compare the economics over twenty years. Cheap eighteen-dollar multi-tools strip rivets and rust out every two years." },
      { startFrame: 255, endFrame: 506, text: "A single forty-two dollar Victorinox outlasts twenty disposable replacements—costing less than half a cent per task." },
    ],
  },
  {
    frames: 437,
    audio: "audio/victorinox/victorinox_scene12_in.mp3",
    image: "images/victorinox-scene-01-hero.jpg",
    prevImage: "images/victorinox-scene-04-comparison.jpg",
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
      { startFrame: 0, endFrame: 235, text: "With differential Swiss steel, zero-failure slip-joint springs, and a legendary lifetime service guarantee," },
      { startFrame: 235, endFrame: 425, text: "the Victorinox Huntsman earns an authoritative nine point five out of ten. A true Modern Masterpiece." },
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
        orbitDir={scene.orbitDir}
        telemetryBadge={scene.telemetryBadge}
        telemetryValue={scene.telemetryValue}
        telemetrySub={scene.telemetrySub}
        diagramType={scene.diagramType}
        isLastScene={scene.isLastScene}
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

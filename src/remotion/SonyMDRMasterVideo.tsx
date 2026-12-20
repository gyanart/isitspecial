import React from "react";
import { AbsoluteFill, Audio, Series, staticFile, useVideoConfig } from "remotion";
import { HeaderBadge } from "./components/HeaderBadge";
import { AnimatedCard } from "./components/AnimatedCard";
import { CaptionBar, CaptionSegment } from "./components/CaptionBar";
import { Scene3DStage } from "./components/Scene3DStage";
import { SonyMDR3DCanvas, SonyMDR3DMode } from "./components/SonyMDR3DCanvas";

export const SONY_MDR_MASTER_VIDEO_DURATION_FRAMES = 7961;

type SonyDiagramType = "none" | "driver" | "frequency" | "serviceable" | "cpu" | "verdict";

interface SonyMasterSceneDef {
  frames: number;
  audio: string;
  image: string;
  prevImage?: string;
  threeMode?: SonyMDR3DMode;
  hybridOverlay?: boolean;
  wireframeOnly?: boolean;
  orbitDir: 1 | -1;
  telemetryBadge: string;
  telemetryValue: string;
  telemetrySub: string;
  diagramType?: SonyDiagramType;
  cardTag: string;
  cardTitle: string;
  cardDesc: string;
  accent?: "emerald" | "amber" | "sky";
  captions: CaptionSegment[];
  isLastScene?: boolean;
}

const SCENES: SonyMasterSceneDef[] = [
  // Scene 1: Real Studio Hero Photo
  {
    frames: 814,
    audio: "audio/sony_mdr/sony_mdr_scene01_in.mp3",
    image: "images/sony-mdr-7506-scene-01-hero.jpg",
    orbitDir: 1,
    telemetryBadge: "THE STUDIO PARADOX",
    telemetryValue: "$99 vs. $550",
    telemetrySub: "1991 Studio Monitor vs. Wireless ANC",
    cardTag: "The Audio Paradox",
    cardTitle: "$99 Sony MDR-7506 vs. $550 Flagships",
    cardDesc: "Zero batteries • Zero Bluetooth DSP • 230g folding chassis",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 420, text: "Every year, tech influencers hype four-hundred to five-hundred-and-fifty-dollar wireless headphones packed with noise-canceling processors, spatial gyroscopes, and sealed lithium batteries." },
      { startFrame: 420, endFrame: 806, text: "Yet inside nearly every radio booth, film set, and mastering studio from London to Los Angeles sits a ninety-nine-dollar wired icon unchanged since nineteen ninety-one: the Sony MDR seventy-five oh six." },
    ],
  },
  // Scene 2: Hybrid — 1991 Analog Console Photo + Floating 3D CAD Blueprint Wireframe
  {
    frames: 626,
    audio: "audio/sony_mdr/sony_mdr_scene02_in.mp3",
    image: "images/sony-mdr-7506-scene-02-origin.jpg",
    prevImage: "images/sony-mdr-7506-scene-01-hero.jpg",
    threeMode: "origin",
    hybridOverlay: true,
    wireframeOnly: true,
    orbitDir: -1,
    telemetryBadge: "PRO AUDIO LINEAGE",
    telemetryValue: "Est. 1991",
    telemetrySub: "Evolved from 1985 MDR-V6 Studio Blueprint",
    cardTag: "35-Year Pedigree",
    cardTitle: "Born in Sony's Pro Audio Division",
    cardDesc: "Iconic blue Studio Monitor badge built for mixing consoles",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 310, text: "To understand why engineers still reach for a thirty-five-year-old design, trace its lineage back to nineteen eighty-five with Sony's MDR V-six," },
      { startFrame: 310, endFrame: 618, text: "before Sony's Professional Audio division refined it in nineteen ninety-one into the studio-standard seventy-five oh six, complete with that unmistakable blue studio monitor badge." },
    ],
  },
  // Scene 3: Real Broadcast Control Room Photo
  {
    frames: 571,
    audio: "audio/sony_mdr/sony_mdr_scene03_in.mp3",
    image: "images/sony-mdr-7506-scene-03-broadcast.jpg",
    prevImage: "images/sony-mdr-7506-scene-02-origin.jpg",
    orbitDir: 1,
    telemetryBadge: "BROADCAST STANDARD",
    telemetryValue: "230g Folding",
    telemetrySub: "Collapsible Field Kit Ergonomics",
    cardTag: "Global Ubiquity",
    cardTitle: "Behind the Glass in Every Radio Booth",
    cardDesc: "Folds inward on steel gimbal forks into a palm-sized travel bundle",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 290, text: "Walk behind the glass at major public broadcasters, voiceover booths, and location sound carts, and you see the exact same silhouette hanging from boom hooks." },
      { startFrame: 290, endFrame: 564, text: "At roughly two hundred and thirty grams without its cord, it folds compactly into a palm-sized bundle inside any field kit." },
    ],
  },
  // Scene 4: Real Side-by-Side E-Waste Teardown Photo
  {
    frames: 706,
    audio: "audio/sony_mdr/sony_mdr_scene04_in.mp3",
    image: "images/sony-mdr-7506-scene-04-ewaste.jpg",
    prevImage: "images/sony-mdr-7506-scene-03-broadcast.jpg",
    orbitDir: -1,
    telemetryBadge: "E-WASTE TEARDOWN",
    telemetryValue: "500 Cycles",
    telemetrySub: "Glued Li-Ion Pouch Battery Expiration",
    cardTag: "Planned Obsolescence",
    cardTitle: "Why $550 Wireless Headphones Die Early",
    cardDesc: "Ultrasonic glue & non-serviceable batteries turn luxury cans into landfill",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 350, text: "Now compare that longevity against modern flagship wireless headphones. Consumers spend five hundred dollars on sealed aluminum and plastic shells glued around non-standard lithium-ion cells." },
      { startFrame: 350, endFrame: 698, text: "After roughly five hundred charge cycles, battery chemistry degrades, turning luxury audio gear into silent electronic waste." },
    ],
  },
  // Scene 5: Full-Screen Three.js 3D Exploded 40mm PET Neodymium Driver
  {
    frames: 655,
    audio: "audio/sony_mdr/sony_mdr_scene05_in.mp3",
    image: "images/sony-mdr-7506-scene-05-driver.jpg",
    threeMode: "driver",
    orbitDir: 1,
    telemetryBadge: "TRANSDUCER PHYSICS",
    telemetryValue: "40mm PET Dome",
    telemetrySub: "Neodymium Motor • 106 dB/mW • 10Hz–20kHz",
    diagramType: "driver",
    cardTag: "3D CAD Driver Cutaway",
    cardTitle: "40mm PET Diaphragm & Neodymium Motor",
    cardDesc: "High stiffness-to-mass dome tracks transients with zero DSP tricks",
    accent: "sky",
    captions: [
      { startFrame: 0, endFrame: 320, text: "Inside each elliptical earcup, Sony replaces software gimmicks with pure electromechanical precision." },
      { startFrame: 320, endFrame: 648, text: "A forty-millimeter dynamic dome driver pairs a stiff polyethylene terephthalate diaphragm with a high-energy neodymium magnet, delivering one hundred and six decibels per milliwatt across ten hertz to twenty kilohertz." },
    ],
  },
  // Scene 6: Full-Screen Three.js 3D Frequency Shelf & Soundwaves
  {
    frames: 678,
    audio: "audio/sony_mdr/sony_mdr_scene06_in.mp3",
    image: "images/sony-mdr-7506-scene-05-driver.jpg",
    threeMode: "frequency",
    orbitDir: -1,
    telemetryBadge: "VOCAL MICROSCOPE",
    telemetryValue: "63 Ω • 3–5 kHz",
    telemetrySub: "Exposes Sibilance, Mic Pops & Bad Edits",
    diagramType: "frequency",
    cardTag: "3D Acoustic Response",
    cardTitle: "Diagnostic Upper-Midrange Precision",
    cardDesc: "63-ohm classic studio load spotlights vocal flaws instead of bloated bass",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 335, text: "At sixty-three ohms in its classic studio rating, that lightweight PET diaphragm tracks vocal transients with ruthless speed." },
      { startFrame: 335, endFrame: 670, text: "Unlike consumer headphones tuned with bloated sub-bass, the seventy-five oh six emphasizes the three-to-five kilohertz presence band, exposing microphone pops, edits, and sibilance immediately." },
    ],
  },
  // Scene 7: Hybrid — Real Coiled OFC Cable & TRS Macro Photo + 3D Wireframe Overlay
  {
    frames: 601,
    audio: "audio/sony_mdr/sony_mdr_scene07_in.mp3",
    image: "images/sony-mdr-7506-scene-06-cable.jpg",
    prevImage: "images/sony-mdr-7506-scene-05-driver.jpg",
    threeMode: "cable",
    hybridOverlay: true,
    wireframeOnly: true,
    orbitDir: 1,
    telemetryBadge: "HARDWARE CHASSIS",
    telemetryValue: "3.0m Coiled OFC",
    telemetrySub: "Spring Steel Arch • Gold 3.5mm + 6.3mm TRS",
    cardTag: "Tactile Durability",
    cardTitle: "Spring Steel, Gimbal Yokes & Coiled OFC",
    cardDesc: "Screw-on 1/4-inch brass studio adapter and tangle-free helical cord",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 295, text: "Every mechanical stress point is built for studio punishment. Stamped spring steel reinforces the headband arch, pinned aluminum gimbal yokes pivot smoothly," },
      { startFrame: 295, endFrame: 594, text: "and a heavy three-meter coiled oxygen-free copper cable terminates in a gold-plated mini jack with a screw-on quarter-inch brass adapter." },
    ],
  },
  // Scene 8: Full-Screen Three.js 3D Four-Screw Serviceability Disassembly
  {
    frames: 600,
    audio: "audio/sony_mdr/sony_mdr_scene08_in.mp3",
    image: "images/sony-mdr-7506-scene-04-ewaste.jpg",
    threeMode: "serviceable",
    orbitDir: -1,
    telemetryBadge: "ZERO GLUE DESIGN",
    telemetryValue: "4 Phillips Screws",
    telemetrySub: "Full Access to Baffle, Solder Tabs & Driver",
    diagramType: "serviceable",
    cardTag: "3D Repairability CAD",
    cardTitle: "Built Without Glue for 35-Year Service",
    cardDesc: "Replacement drivers, hinges, and cords stay stocked decades later",
    accent: "sky",
    captions: [
      { startFrame: 0, endFrame: 295, text: "Best of all, there is virtually zero planned obsolescence inside the housing. Remove the earpad and four exposed Phillips screws grant direct access to the baffle plate, solder tabs, and driver capsule." },
      { startFrame: 295, endFrame: 592, text: "Replacement drivers, hinges, and yokes remain widely stocked decades after launch." },
    ],
  },
  // Scene 9: Real Flaking Earpads vs Velour Inspection Photo
  {
    frames: 741,
    audio: "audio/sony_mdr/sony_mdr_scene09_in.mp3",
    image: "images/sony-mdr-7506-scene-07-earpads.jpg",
    prevImage: "images/sony-mdr-7506-scene-06-cable.jpg",
    orbitDir: 1,
    telemetryBadge: "HONEST CAVEATS",
    telemetryValue: "12–18 Mo Pads",
    telemetrySub: "PU Pleather Flaking • Fixed Cord • Bright Mids",
    cardTag: "The Unvarnished Flaws",
    cardTitle: "Three Real Compromises to Know",
    cardDesc: "Peeling stock pleather, permanently soldered cable & bright 3–5 kHz",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 365, text: "Still, an honest teardown must call out three real flaws. First, the stock black polyurethane earpads begin peeling dark flakes onto your ears after twelve to eighteen months of sweat." },
      { startFrame: 365, endFrame: 733, text: "Second, that three-meter coiled cord is permanently soldered in, not detachable. And third, the upper midrange brightness can fatigue casual listeners." },
    ],
  },
  // Scene 10: Real Driver Macro Photo (Velour Pad Fix & Alternative)
  {
    frames: 647,
    audio: "audio/sony_mdr/sony_mdr_scene10_in.mp3",
    image: "images/sony-mdr-7506-scene-05-driver.jpg",
    prevImage: "images/sony-mdr-7506-scene-07-earpads.jpg",
    orbitDir: -1,
    telemetryBadge: "THE $15 UPGRADE",
    telemetryValue: "Velour Pad Swap",
    telemetrySub: "60-Second Fix • Or ATH-M40x for Detachable Cord",
    cardTag: "The Studio Vet Fix",
    cardTitle: "60-Second Velour Pad Upgrade",
    cardDesc: "Eliminates flaking permanently & tames treble sharpness for long edits",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 345, text: "Thankfully, studio veterans solved the pad issue years ago: a fifteen-dollar pair of plush velour replacement earpads stretches straight over the lip in sixty seconds, eliminating flaking forever while softening treble fatigue." },
      { startFrame: 345, endFrame: 639, text: "If you strictly require a detachable cable, consider the Audio-Technica M-forty-x instead." },
    ],
  },
  // Scene 11: Full-Screen Three.js 3D Cost-Per-Use Comparison Towers
  {
    frames: 729,
    audio: "audio/sony_mdr/sony_mdr_scene11_in.mp3",
    image: "images/sony-mdr-7506-scene-04-ewaste.jpg",
    threeMode: "cpu",
    orbitDir: 1,
    telemetryBadge: "25-YEAR ECONOMICS",
    telemetryValue: "< $0.02 / Session",
    telemetrySub: "$99 + Pads vs. ~$3,600+ in ANC E-Waste",
    diagramType: "cpu",
    cardTag: "3D Ownership Math",
    cardTitle: "$99 Heirloom vs. Disposable ANC Gear",
    cardDesc: "Saves over $3,500 across 25 years of daily studio & desk listening",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 360, text: "Run the twenty-five-year cost-per-use math. Replacing four-hundred-and-fifty-dollar wireless headphones every three years as sealed batteries die costs nearly four thousand dollars over a quarter century." },
      { startFrame: 360, endFrame: 721, text: "One ninety-nine-dollar Sony MDR seventy-five oh six plus occasional replacement pads delivers decades of listening for under two cents per session." },
    ],
  },
  // Scene 12: Full-Screen Three.js 3D Verdict Turntable (9.3 / 10 True Gem)
  {
    frames: 593,
    audio: "audio/sony_mdr/sony_mdr_scene12_in.mp3",
    image: "images/sony-mdr-7506-scene-01-hero.jpg",
    threeMode: "verdict",
    orbitDir: -1,
    telemetryBadge: "FINAL VERDICT",
    telemetryValue: "9.3 / 10",
    telemetrySub: "True Gem • 35-Year Serviceable Icon",
    diagramType: "verdict",
    cardTag: "The Special Index™",
    cardTitle: "True Gem (9.3 / 10)",
    cardDesc: "Read the full teardown & interactive CPU calculator on isitspecial.com",
    accent: "emerald",
    isLastScene: true,
    captions: [
      { startFrame: 0, endFrame: 295, text: "True utility outlives firmware updates every time. With forty-millimeter neodymium precision, screw-mounted repairability, and zero batteries to rot in a drawer," },
      { startFrame: 295, endFrame: 583, text: "the Sony MDR seventy-five oh six earns nine point three out of ten on The Special Index. An indisputable True Gem." },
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

function renderSonyDiagram(type: SonyDiagramType | undefined, diagSpring: number) {
  if (!type || type === "none") return null;

  if (type === "driver") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: "#38bdf8", letterSpacing: "0.12em", textTransform: "uppercase" }}>
          40mm Transducer Architecture
        </div>
        {[
          { layer: "PET Dome Diaphragm", val: "40 mm low-mass film", pct: 95, color: "#38bdf8" },
          { layer: "Neodymium Magnet", val: "High flux density", pct: 96, color: "#10b981" },
          { layer: "Sensitivity Output", val: "106 dB/mW", pct: 92, color: "#f59e0b" },
          { layer: "Rated Bandwidth", val: "10 Hz – 20 kHz", pct: 89, color: "#34d399" },
        ].map((item) => (
          <div key={item.layer}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 700, color: "#f8fafc", marginBottom: 4 }}>
              <span>{item.layer}</span>
              <span style={{ color: item.color }}>{item.val}</span>
            </div>
            <div style={{ height: 9, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${item.pct * diagSpring}%`, borderRadius: 99, backgroundColor: item.color }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "frequency") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: "#f59e0b", letterSpacing: "0.12em", textTransform: "uppercase" }}>
          Diagnostic Frequency Focus (63 Ω)
        </div>
        {[
          { label: "Sub-Bass (60 Hz)", val: "Tight, unbloated", pct: 64, color: "#38bdf8" },
          { label: "Vocal Core (1 kHz)", val: "Neutral reference", pct: 76, color: "#10b981" },
          { label: "Presence Shelf (3–5 kHz)", val: "Sibilance microscope", pct: 96, color: "#f59e0b" },
        ].map((row) => (
          <div key={row.label}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 700, color: "#f8fafc", marginBottom: 4 }}>
              <span>{row.label}</span>
              <span style={{ color: row.color }}>{row.val}</span>
            </div>
            <div style={{ height: 11, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.1)" }}>
              <div style={{ height: "100%", width: `${row.pct * diagSpring}%`, borderRadius: 99, backgroundColor: row.color }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "serviceable") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: "#38bdf8", letterSpacing: "0.12em", textTransform: "uppercase" }}>
          Field-Serviceable Architecture
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          {[
            { step: "Step 1", title: "Peel Earpad", desc: "Tool-free lip" },
            { step: "Step 2", title: "4 Screws", desc: "Standard Phillips" },
            { step: "Step 3", title: "Swap Driver", desc: "Zero glue seal" },
          ].map((n) => (
            <div
              key={n.step}
              style={{
                padding: "12px 10px",
                borderRadius: 14,
                backgroundColor: "rgba(15,23,42,0.9)",
                border: "1px solid rgba(56,189,248,0.4)",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 900, color: "#38bdf8" }}>{n.step}</div>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#fff", marginTop: 2 }}>{n.title}</div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{n.desc}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === "cpu") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: "#fbbf24", letterSpacing: "0.12em", textTransform: "uppercase" }}>
          25-Year Ownership Cost (5x / wk)
        </div>
        {[
          { name: "Sony MDR-7506 + Velour Pads", cost: "$159", pct: 16, color: "#10b981" },
          { name: "Sealed-Battery ANC (9x cycles)", cost: "$4,050", pct: 95, color: "#ef4444" },
        ].map((row) => (
          <div key={row.name}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 700, color: "#f8fafc", marginBottom: 4 }}>
              <span>{row.name}</span>
              <span style={{ color: row.color }}>{row.cost}</span>
            </div>
            <div style={{ height: 12, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.1)" }}>
              <div style={{ height: "100%", width: `${row.pct * diagSpring}%`, borderRadius: 99, backgroundColor: row.color }} />
            </div>
          </div>
        ))}
        <div style={{ fontSize: 14, color: "#6ee7b7", fontWeight: 700 }}>
          Over 25 years: ~$0.015 per listening session
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18 }}>
      <div>
        <div style={{ fontSize: 12, fontWeight: 800, color: "#6ee7b7", letterSpacing: "0.14em", textTransform: "uppercase" }}>
          The Special Index™
        </div>
        <div style={{ fontSize: 32, fontWeight: 900, color: "#ffffff", marginTop: 2 }}>
          True Gem
        </div>
        <div style={{ fontSize: 14, color: "#cbd5e1", marginTop: 4 }}>
          40mm PET • 4 Screws • Zero Batteries
        </div>
      </div>
      <div
        style={{
          fontSize: 54,
          fontWeight: 900,
          color: "#10b981",
          padding: "10px 18px",
          borderRadius: 18,
          backgroundColor: "rgba(6,78,59,0.7)",
          border: "2px solid #10b981",
          boxShadow: "0 0 28px rgba(16,185,129,0.45)",
        }}
      >
        9.3
      </div>
    </div>
  );
}

const SceneWrapper: React.FC<{ scene: SonyMasterSceneDef }> = ({ scene }) => {
  const { durationInFrames } = useVideoConfig();
  const colors = ACCENT_MAP[scene.accent || "emerald"];

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden", fontFamily: "Segoe UI, Inter, sans-serif" }}>
      <Audio src={staticFile(scene.audio)} />
      <Scene3DStage
        currentImage={scene.image}
        prevImage={scene.prevImage}
        customCanvas={
          scene.threeMode ? (
            <SonyMDR3DCanvas
              mode={scene.threeMode}
              orbitDir={scene.orbitDir}
              transparentBg={Boolean(scene.hybridOverlay)}
              wireframeOnly={Boolean(scene.wireframeOnly)}
            />
          ) : undefined
        }
        hybridOverlay={scene.hybridOverlay}
        wireframeOnly={scene.wireframeOnly}
        orbitDir={scene.orbitDir}
        telemetryBadge={scene.telemetryBadge}
        telemetryValue={scene.telemetryValue}
        telemetrySub={scene.telemetrySub}
        renderCustomDiagram={
          scene.diagramType && scene.diagramType !== "none"
            ? (diagSpring) => renderSonyDiagram(scene.diagramType, diagSpring)
            : undefined
        }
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

export const SonyMDRMasterVideo: React.FC = () => {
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

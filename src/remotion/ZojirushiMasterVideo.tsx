import React from "react";
import { AbsoluteFill, Audio, Series, staticFile, useVideoConfig } from "remotion";
import { HeaderBadge } from "./components/HeaderBadge";
import { AnimatedCard } from "./components/AnimatedCard";
import { CaptionBar, CaptionSegment } from "./components/CaptionBar";
import { Scene3DStage } from "./components/Scene3DStage";
import { Zojirushi3DCanvas, Zojirushi3DMode } from "./components/Zojirushi3DCanvas";

export const ZOJIRUSHI_MASTER_VIDEO_DURATION_FRAMES = 8070;

type ZojDiagramType = "none" | "vacuum" | "retention" | "lid" | "cpu" | "verdict";

interface ZojMasterSceneDef {
  frames: number;
  audio: string;
  image: string;
  prevImage?: string;
  threeMode?: Zojirushi3DMode;
  hybridOverlay?: boolean;
  wireframeOnly?: boolean;
  orbitDir: 1 | -1;
  telemetryBadge: string;
  telemetryValue: string;
  telemetrySub: string;
  diagramType?: ZojDiagramType;
  cardTag: string;
  cardTitle: string;
  cardDesc: string;
  accent?: "emerald" | "amber" | "sky";
  captions: CaptionSegment[];
  isLastScene?: boolean;
}

const SCENES: ZojMasterSceneDef[] = [
  // Scene 1: Real Studio Hero Photo
  {
    frames: 785,
    audio: "audio/zojirushi/zojirushi_scene01_in.mp3",
    image: "images/zojirushi-scene-01-hero.jpg",
    orbitDir: 1,
    telemetryBadge: "THE THERMAL PARADOX",
    telemetryValue: "$35 vs. $150",
    telemetrySub: "Japanese Vacuum Physics vs. Smart Mugs",
    cardTag: "The Gadget Paradox",
    cardTitle: "$35 Zojirushi vs. $150 Heated Smart Mug",
    cardDesc: "Zero batteries • Zero Bluetooth apps • 250g commuter weight",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 392, text: "Every winter, tech feeds hype one hundred and fifty dollar app-controlled smart mugs alongside oversized tumblers that spill the second they tip sideways." },
      { startFrame: 392, endFrame: 778, text: "Yet sitting quietly inside commuter bags from Tokyo to New York is a thirty-five dollar cylinder with zero electronics: the Zojirushi stainless vacuum mug." },
    ],
  },
  // Scene 2: Hybrid — 1918 Osaka Origin Photo + Floating 3D CAD Blueprint Wireframe
  {
    frames: 752,
    audio: "audio/zojirushi/zojirushi_scene02_in.mp3",
    image: "images/zojirushi-scene-02-origin.jpg",
    prevImage: "images/zojirushi-scene-01-hero.jpg",
    threeMode: "origin",
    hybridOverlay: true,
    wireframeOnly: true,
    orbitDir: -1,
    telemetryBadge: "OSAKA, JAPAN",
    telemetryValue: "Est. 1918",
    telemetrySub: "Ichikawa Brothers • Glass Vacuum Origin",
    cardTag: "1918 Engineering Roots",
    cardTitle: "From Hand-Blown Glass Flasks to Metal",
    cardDesc: "Over a century of Japanese thermal vacuum mastery",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 365, text: "To understand why Zojirushi outperforms gadgets costing four times as much, travel back to Osaka, Japan, in nineteen eighteen." },
      { startFrame: 365, endFrame: 745, text: "Brothers Ginzaburo and Kinzaburo Ichikawa founded a precision glass vacuum flask workshop, stamping each vessel with an elephant emblem." },
    ],
  },
  // Scene 3: Real Alpine Outdoor Steam Photo
  {
    frames: 662,
    audio: "audio/zojirushi/zojirushi_scene03_in.mp3",
    image: "images/zojirushi-scene-07-alpine.jpg",
    prevImage: "images/zojirushi-scene-02-origin.jpg",
    orbitDir: 1,
    telemetryBadge: "HYDRO-FORMED SHELL",
    telemetryValue: "250g / 0.48L",
    telemetrySub: "Feathery CompactLight™ Construction",
    cardTag: "Ergonomic Precision",
    cardTitle: "Work-Hardened 18/8 Stainless Frame",
    cardDesc: "Full 16 oz thermal capacity at roughly half typical bottle weight",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 295, text: "Over a century later, that vacuum obsession evolved into precision hydro-formed metalwork." },
      { startFrame: 295, endFrame: 655, text: "While chunky tumblers rely on thick gaps, Zojirushi engineered its sixteen-ounce frame down to a remarkably slim two hundred and fifty grams." },
    ],
  },
  // Scene 4: Real Side-by-Side Comparison Photo (Dead Li-Ion Smart Mug + Tipped Pastel Tumbler)
  {
    frames: 657,
    audio: "audio/zojirushi/zojirushi_scene04_in.mp3",
    image: "images/zojirushi-scene-06-comparison.jpg",
    prevImage: "images/zojirushi-scene-07-alpine.jpg",
    orbitDir: -1,
    telemetryBadge: "E-WASTE TEARDOWN",
    telemetryValue: "1–2 Yr Battery",
    telemetrySub: "Sealed 3500 mAh Li-Ion Coaster Fatigue",
    cardTag: "Planned Obsolescence",
    cardTitle: "Why Heated Smart Mugs Retire Early",
    cardDesc: "Ribbon cables & glued Lithium cells turn $150 hardware into e-waste",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 325, text: "Compare that engineering against modern heated alternatives. Electronic smart mugs seal a proprietary lithium battery behind fragile ribbon cables." },
      { startFrame: 325, endFrame: 650, text: "After five hundred daily charge cycles, chemical aging kills run time, turning a one hundred and fifty dollar mug into e-waste within two years." },
    ],
  },
  // Scene 5: Full-Screen Three.js 3D Vacuum Cavity Cutaway + Architecture Diagram
  {
    frames: 611,
    audio: "audio/zojirushi/zojirushi_scene05_in.mp3",
    image: "images/zojirushi-scene-03-cutaway.jpg",
    threeMode: "vacuum",
    orbitDir: 1,
    telemetryBadge: "VACUUM CHAMBER",
    telemetryValue: "~1.0 mm Gap",
    telemetrySub: "Eliminates Conduction & Convection",
    diagramType: "vacuum",
    cardTag: "3D CAD Cross-Section",
    cardTitle: "The 1-Millimeter Hard Vacuum Wall",
    cardDesc: "Zero air molecules inside the thinned double-wall cavity",
    accent: "sky",
    captions: [
      { startFrame: 0, endFrame: 280, text: "Zojirushi refuses every battery and wireless chip, relying instead on textbook thermodynamics." },
      { startFrame: 280, endFrame: 604, text: "Between its inner and outer stainless steel shells sits an evacuated vacuum chamber thinned down to just one millimeter." },
    ],
  },
  // Scene 6: Real EDM Wire-Cut Cutaway Macro Photo
  {
    frames: 678,
    audio: "audio/zojirushi/zojirushi_scene06_in.mp3",
    image: "images/zojirushi-scene-03-cutaway.jpg",
    prevImage: "images/zojirushi-scene-06-comparison.jpg",
    orbitDir: -1,
    telemetryBadge: "RADIATION BARRIER",
    telemetryValue: "Copper Foil",
    telemetrySub: "Internal Infrared Shield Inside Vacuum",
    cardTag: "Macro Cross-Section",
    cardTitle: "The Hidden Copper Foil Layer",
    cardDesc: "Wrapped around the inner vessel to block silent radiant loss",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 325, text: "Even in a hard vacuum, hot liquids still shed warmth silently as invisible infrared thermal radiation." },
      { startFrame: 325, endFrame: 671, text: "Look closely inside a Zojirushi cutaway, and you discover their second barrier: an ultra-thin sheet of copper foil wrapped around the inner cylinder." },
    ],
  },
  // Scene 7: Full-Screen Three.js 3D Copper Radiation Reflection + Retention Data
  {
    frames: 699,
    audio: "audio/zojirushi/zojirushi_scene07_in.mp3",
    image: "images/zojirushi-scene-03-cutaway.jpg",
    threeMode: "copper",
    orbitDir: 1,
    telemetryBadge: "STEFAN-BOLTZMANN",
    telemetryValue: "154°F @ 6 Hrs",
    telemetrySub: "68°C Verified from 95°C Starting Pour",
    diagramType: "retention",
    cardTag: "3D Infrared Reflection",
    cardTitle: "Bouncing Thermal Rays Back Inward",
    cardDesc: "6-hour lab retention without drawing a single watt of power",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 350, text: "That gleaming metallic foil acts as an internal infrared mirror. Thermal rays strike the foil and bounce straight back into your morning pour." },
      { startFrame: 350, endFrame: 692, text: "Testing under laboratory starting temperatures keeps liquids near one hundred and fifty-four degrees Fahrenheit—or sixty-eight Celsius—six hours later." },
    ],
  },
  // Scene 8: Hybrid SlickSteel Photo + Open 3D CAD Rim Wireframe
  {
    frames: 679,
    audio: "audio/zojirushi/zojirushi_scene08_in.mp3",
    image: "images/zojirushi-scene-04-slicksteel.jpg",
    prevImage: "images/zojirushi-scene-03-cutaway.jpg",
    threeMode: "slicksteel",
    hybridOverlay: true,
    wireframeOnly: true,
    orbitDir: -1,
    telemetryBadge: "INTERIOR METALLURGY",
    telemetryValue: "SlickSteel®",
    telemetrySub: "Electropolished 18/8 • Zero PTFE Paint",
    cardTag: "Uncoated Purity",
    cardTitle: "Electropolished Mirror Stainless Liner",
    cardDesc: "Resists coffee tannins and lingering odors without plastic flaking",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 330, text: "Open the stainless mouth, and another material detail separates genuine models from entry-level nonstick versions." },
      { startFrame: 330, endFrame: 672, text: "Zojirushi's SlickSteel series mirror-electropolishes raw stainless steel down to microscopic smoothness, resisting coffee stains without plastic coatings." },
    ],
  },
  // Scene 9: Full-Screen Three.js 3D Flip-Lid & Safety Lock Kinematics
  {
    frames: 604,
    audio: "audio/zojirushi/zojirushi_scene09_in.mp3",
    image: "images/zojirushi-scene-05-gaskets.jpg",
    threeMode: "lid",
    orbitDir: 1,
    telemetryBadge: "TWO-STAGE SEAL",
    telemetryValue: "0.0 mL Leak",
    telemetrySub: "Steam Vent Release + Mechanical Latch",
    diagramType: "lid",
    cardTag: "3D Lid Mechanics",
    cardTitle: "Pressurized Vent & Safety Slide Lock",
    cardDesc: "Safe upside-down inside commuter bags next to camera gear & laptops",
    accent: "sky",
    captions: [
      { startFrame: 0, endFrame: 300, text: "On the lid, spring tension and silicone engineering solve leaks permanently. A two-stage release vents condensed steam safely before opening," },
      { startFrame: 300, endFrame: 597, text: "while a mechanical safety switch locks the latch bone-dry inside a laptop backpack alongside cameras and notebooks." },
    ],
  },
  // Scene 10: Real Disassembled Gasket Knolling & Coated Sample Photo
  {
    frames: 720,
    audio: "audio/zojirushi/zojirushi_scene10_in.mp3",
    image: "images/zojirushi-scene-05-gaskets.jpg",
    prevImage: "images/zojirushi-scene-04-slicksteel.jpg",
    orbitDir: -1,
    telemetryBadge: "HONEST CAVEATS",
    telemetryValue: "Verify Model",
    telemetrySub: "Clean Multi-Part Gaskets • Pick SlickSteel®",
    cardTag: "The Unvarnished Flaws",
    cardTitle: "Gasket Maintenance & PTFE Confusion",
    cardDesc: "Buy SM-ZA48 Seamless Lid to eliminate crevices; skip nonstick liners",
    accent: "amber",
    captions: [
      { startFrame: 0, endFrame: 365, text: "Still, let us be unvarnished about two compromises. Multi-part lids hide tight silicone gaskets demanding monthly cleaning—though newer Seamless Lids solve this." },
      { startFrame: 365, endFrame: 713, text: "And remember: older grey nonstick variants eventually scratch if scrubbed with abrasive brushes, so check the spec label carefully." },
    ],
  },
  // Scene 11: Full-Screen Three.js 3D Cost-Per-Use Comparison Towers
  {
    frames: 620,
    audio: "audio/zojirushi/zojirushi_scene11_in.mp3",
    image: "images/zojirushi-scene-06-comparison.jpg",
    threeMode: "cpu",
    orbitDir: 1,
    telemetryBadge: "20-YEAR ECONOMICS",
    telemetryValue: "~$0.01 / Brew",
    telemetrySub: "20-Yr Flask + $5 Gaskets vs. Smart E-Waste",
    diagramType: "cpu",
    cardTag: "3D Ownership Economics",
    cardTitle: "$35 Heirloom vs. Disposable Smart Mugs",
    cardDesc: "Saves over $400 across 10 years of daily morning commutes",
    accent: "emerald",
    captions: [
      { startFrame: 0, endFrame: 305, text: "Now run the twenty-year math. An electronic smart mug needs coaster power and expensive battery teardowns every few years." },
      { startFrame: 305, endFrame: 613, text: "One thirty-five dollar Zojirushi flask—paired with an occasional five-dollar gasket—delivers thousands of piping-hot mornings for roughly one cent per commute." },
    ],
  },
  // Scene 12: Full-Screen Three.js 3D Verdict Turntable (9.4 / 10 True Gem)
  {
    frames: 603,
    audio: "audio/zojirushi/zojirushi_scene12_in.mp3",
    image: "images/zojirushi-scene-01-hero.jpg",
    threeMode: "verdict",
    orbitDir: -1,
    telemetryBadge: "FINAL VERDICT",
    telemetryValue: "9.4 / 10",
    telemetrySub: "True Gem • Zero Planned Obsolescence",
    diagramType: "verdict",
    cardTag: "The Special Index™",
    cardTitle: "True Gem (9.4 / 10)",
    cardDesc: "Read the full teardown & interactive CPU calculator on isitspecial.com",
    accent: "emerald",
    isLastScene: true,
    captions: [
      { startFrame: 0, endFrame: 300, text: "Pure physics beats planned obsolescence every single time. With a one-millimeter vacuum shield, radiant copper foil, and zero fragile batteries," },
      { startFrame: 300, endFrame: 593, text: "the Zojirushi SlickSteel Stainless Mug earns a decisive nine point four out of ten. An undeniable True Gem." },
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

function renderZojirushiDiagram(type: ZojDiagramType | undefined, diagSpring: number) {
  if (!type || type === "none") return null;

  if (type === "vacuum") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: "#38bdf8", letterSpacing: "0.12em", textTransform: "uppercase" }}>
          Thermal Barrier Architecture
        </div>
        {[
          { layer: "18/8 Outer Shell", val: "Work-hardened steel", pct: 95, color: "#94a3b8" },
          { layer: "~1.0 mm Hard Vacuum", val: "Blocks conduction/convection", pct: 99, color: "#38bdf8" },
          { layer: "Copper Foil Wrap", val: "Reflects IR radiation", pct: 94, color: "#f59e0b" },
          { layer: "SlickSteel® Interior", val: "Uncoated electropolish", pct: 90, color: "#10b981" },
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

  if (type === "retention") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: "#f59e0b", letterSpacing: "0.12em", textTransform: "uppercase" }}>
          6-Hour Heat Retention (95°C Start)
        </div>
        {[
          { label: "Zojirushi SM-KHE48 (0.48L)", val: "68°C (154°F)", pct: 92, color: "#10b981" },
          { label: "Generic Thick Tumbler", val: "44°C (111°F)", pct: 58, color: "#38bdf8" },
          { label: "Ember 2 Unplugged (>1.5h)", val: "Room Temp / Dead", pct: 26, color: "#ef4444" },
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

  if (type === "lid") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: "#38bdf8", letterSpacing: "0.12em", textTransform: "uppercase" }}>
          Two-Stage Flip-Lid Engineering
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          {[
            { step: "Stage 1", title: "Steam Vent", desc: "Bleeds pressure" },
            { step: "Stage 2", title: "Full Swing", desc: "No hot splatter" },
            { step: "Slide Lock", title: "Backpack Safe", desc: "Zero leak flip" },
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
          10-Year Ownership Cost (5x / wk)
        </div>
        {[
          { name: "Zojirushi + Replacement Gaskets", cost: "$45", pct: 18, color: "#10b981" },
          { name: "Sealed-Battery Smart Mugs (4x cycles)", cost: "$600", pct: 95, color: "#ef4444" },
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
          Over 20 years: ~$0.007 per morning brew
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
          1mm Vacuum • Copper Foil • SlickSteel®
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
        9.4
      </div>
    </div>
  );
}

const SceneWrapper: React.FC<{ scene: ZojMasterSceneDef }> = ({ scene }) => {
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
            <Zojirushi3DCanvas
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
            ? (diagSpring) => renderZojirushiDiagram(scene.diagramType, diagSpring)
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

export const ZojirushiMasterVideo: React.FC = () => {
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

import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Series,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { SonyMDR3DCanvas, SonyMDR3DMode } from "./components/SonyMDR3DCanvas";

export const SONY_MDR_SHORT_DURATION_FRAMES = 1472; // 49.07s (< 60.0s YouTube Shorts limit)

interface SonyShortSegmentDef {
  frames: number;
  audio: string;
  image: string;
  prevImage?: string;
  threeMode?: SonyMDR3DMode;
  hybridOverlay?: boolean;
  tag: string;
  metricLabel: string;
  metricValue: string;
  caption: string;
  orbitDir: 1 | -1;
  isLastScene?: boolean;
}

const SEGMENTS: SonyShortSegmentDef[] = [
  // Seg 1: Real Studio Hero Photo inside floating 3D card
  {
    frames: 235,
    audio: "audio/sony_mdr_short/sony_mdr_short01_in.mp3",
    image: "images/sony-mdr-7506-scene-01-hero.jpg",
    tag: "$99 VS $550 WIRELESS ANC",
    metricLabel: "STUDIO PARADOX",
    metricValue: "$99 vs. $550",
    caption: "Why do Grammy studios choose a $99 headphone from 1991 over $550 wireless gear?",
    orbitDir: 1,
  },
  // Seg 2: Hybrid — Real 1991 Console Photo + 3D Wireframe Overlay
  {
    frames: 272,
    audio: "audio/sony_mdr_short/sony_mdr_short02_in.mp3",
    image: "images/sony-mdr-7506-scene-02-origin.jpg",
    prevImage: "images/sony-mdr-7506-scene-01-hero.jpg",
    threeMode: "origin",
    hybridOverlay: true,
    tag: "ZERO BATTERIES",
    metricLabel: "SONY MDR-7506 • 1991",
    metricValue: "230g Folding",
    caption: "This is the Sony MDR-7506: 230 grams, folding steel hinges, and zero batteries inside.",
    orbitDir: -1,
  },
  // Seg 3: Full-Screen Three.js 3D Exploded 40mm PET Driver Animation
  {
    frames: 274,
    audio: "audio/sony_mdr_short/sony_mdr_short03_in.mp3",
    image: "images/sony-mdr-7506-scene-05-driver.jpg",
    threeMode: "driver",
    tag: "40MM PET + NEODYMIUM",
    metricLabel: "ACOUSTIC TRANSDUCER",
    metricValue: "106 dB/mW • 63 Ω",
    caption: "Its 40mm PET diaphragm and neodymium magnet expose vocal errors across 10 Hz to 20 kHz.",
    orbitDir: 1,
  },
  // Seg 4: Real E-Waste Teardown Photo inside 3D card
  {
    frames: 264,
    audio: "audio/sony_mdr_short/sony_mdr_short04_in.mp3",
    image: "images/sony-mdr-7506-scene-04-ewaste.jpg",
    prevImage: "images/sony-mdr-7506-scene-05-driver.jpg",
    tag: "ZERO GLUE REPAIRABILITY",
    metricLabel: "MODULAR CHASSIS",
    metricValue: "4 Phillips Screws",
    caption: "No glued plastic shells: four simple Phillips screws open the earcup for lifetime repairs.",
    orbitDir: -1,
  },
  // Seg 5: Real Earpads Inspection Photo inside 3D card
  {
    frames: 238,
    audio: "audio/sony_mdr_short/sony_mdr_short05_in.mp3",
    image: "images/sony-mdr-7506-scene-07-earpads.jpg",
    prevImage: "images/sony-mdr-7506-scene-04-ewaste.jpg",
    tag: "25-YEAR LIFESPAN",
    metricLabel: "VELOUR UPGRADE",
    metricValue: "< $0.02 / Session",
    caption: "Stock pleather pads flake over time, so swap on velour—and outlast wireless cans for pennies.",
    orbitDir: 1,
  },
  // Seg 6: Full-Screen Three.js 3D Verdict Turntable (9.3 / 10 True Gem)
  {
    frames: 189,
    audio: "audio/sony_mdr_short/sony_mdr_short06_in.mp3",
    image: "images/sony-mdr-7506-scene-01-hero.jpg",
    threeMode: "verdict",
    tag: "THE SPECIAL INDEX™",
    metricLabel: "FINAL VERDICT",
    metricValue: "9.3 / 10 True Gem",
    caption: "9.3 / 10 True Gem. Read the full teardown at isitspecial.com.",
    orbitDir: -1,
    isLastScene: true,
  },
];

const ShortSegmentView: React.FC<{ seg: SonyShortSegmentDef }> = ({ seg }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = frame / Math.max(1, durationInFrames);

  const scale = interpolate(progress, [0, 1], [1.03, 1.12]);
  const rotateY = interpolate(progress, [0, 1], [-6 * seg.orbitDir, 6 * seg.orbitDir]);
  const rotateX = interpolate(progress, [0, 1], [3, -2.5]);
  const imageOpacity = seg.prevImage
    ? interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp", easing: Easing.bezier(0.25, 0.1, 0.25, 1) })
    : 1;

  const cardY = interpolate(frame, [0, 14], [24, 0], { extrapolateRight: "clamp" });
  const cardAlpha = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = seg.isLastScene
    ? interpolate(frame, [durationInFrames - 22, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;

  const isPure3D = Boolean(seg.threeMode && !seg.hybridOverlay);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#020617",
        overflow: "hidden",
        fontFamily: "'Segoe UI', -apple-system, Roboto, sans-serif",
        opacity: fadeOut,
      }}
    >
      <Audio src={staticFile(seg.audio)} />

      {isPure3D && seg.threeMode ? (
        <SonyMDR3DCanvas mode={seg.threeMode} orbitDir={seg.orbitDir} />
      ) : (
        <>
          {seg.prevImage && (
            <AbsoluteFill>
              <Img
                src={staticFile(seg.prevImage)}
                style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(22px) brightness(0.32)", transform: "scale(1.15)" }}
              />
            </AbsoluteFill>
          )}
          <AbsoluteFill style={{ opacity: imageOpacity }}>
            <Img
              src={staticFile(seg.image)}
              style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(22px) brightness(0.34)", transform: `scale(${scale * 1.06})` }}
            />
          </AbsoluteFill>
        </>
      )}

      <AbsoluteFill
        style={{
          background: isPure3D
            ? "linear-gradient(180deg, rgba(2,6,23,0.75) 0%, rgba(2,6,23,0.0) 24%, rgba(2,6,23,0.0) 56%, rgba(2,6,23,0.92) 100%)"
            : "linear-gradient(180deg, rgba(2,6,23,0.88) 0%, rgba(2,6,23,0.18) 32%, rgba(2,6,23,0.35) 64%, rgba(2,6,23,0.96) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 1. Top Header Pill */}
      <div style={{ position: "absolute", top: 90, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 20 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 28px",
            borderRadius: 9999,
            backgroundColor: "rgba(6, 78, 59, 0.88)",
            border: "2px solid #10b981",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
          }}
        >
          <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#10b981", boxShadow: "0 0 12px #10b981" }} />
          <span style={{ fontSize: 22, fontWeight: 800, color: "#ffffff", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            IS IT SPECIAL? • {seg.tag}
          </span>
        </div>
      </div>

      {/* 2. Floating 3D Photo Card */}
      {!isPure3D && (
        <div
          style={{
            position: "absolute",
            top: 235,
            left: 48,
            right: 48,
            height: 820,
            perspective: "1200px",
            zIndex: 15,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 28,
              overflow: "hidden",
              border: "2px solid rgba(16,185,129,0.45)",
              boxShadow: "0 30px 70px rgba(0,0,0,0.85), 0 0 36px rgba(16,185,129,0.18)",
              transform: `perspective(1200px) rotateY(${rotateY}deg) rotateX(${rotateX}deg)`,
              position: "relative",
              backgroundColor: "#020617",
            }}
          >
            {seg.prevImage && (
              <Img
                src={staticFile(seg.prevImage)}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}
            <Img
              src={staticFile(seg.image)}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: imageOpacity,
                transform: `scale(${scale})`,
              }}
            />
            {seg.threeMode && seg.hybridOverlay && (
              <SonyMDR3DCanvas mode={seg.threeMode} orbitDir={seg.orbitDir} transparentBg wireframeOnly />
            )}
          </div>
        </div>
      )}

      {/* 3. HUD Telemetry Card */}
      <div
        style={{
          position: "absolute",
          top: 1120,
          left: 56,
          right: 56,
          padding: "20px 30px",
          borderRadius: 22,
          backgroundColor: "rgba(15, 23, 42, 0.88)",
          border: "1.5px solid rgba(16,185,129,0.65)",
          boxShadow: "0 18px 40px rgba(0,0,0,0.7)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: cardAlpha,
          transform: `translateY(${cardY}px)`,
          zIndex: 20,
        }}
      >
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#6ee7b7", letterSpacing: "0.14em" }}>
            VERIFIED DATA • {seg.metricLabel}
          </div>
          <div style={{ fontSize: 40, fontWeight: 900, color: "#10b981", marginTop: 4 }}>
            {seg.metricValue}
          </div>
        </div>
        <div
          style={{
            padding: "10px 18px",
            borderRadius: 14,
            backgroundColor: "rgba(16,185,129,0.16)",
            border: "1px solid rgba(16,185,129,0.5)",
            color: "#ecfdf5",
            fontSize: 18,
            fontWeight: 800,
          }}
        >
          16:9 + 3D CAD
        </div>
      </div>

      {/* 4. Mobile Captions Container */}
      <div
        style={{
          position: "absolute",
          top: 1290,
          left: 48,
          right: 48,
          padding: "28px 34px",
          borderRadius: 26,
          backgroundColor: "rgba(2, 6, 23, 0.88)",
          border: "1px solid rgba(255,255,255,0.14)",
          boxShadow: "0 20px 50px rgba(0,0,0,0.75)",
          zIndex: 20,
        }}
      >
        <p style={{ margin: 0, fontSize: 40, lineHeight: 1.35, fontWeight: 800, color: "#ffffff", textAlign: "center" }}>
          {seg.caption}
        </p>
      </div>

      {/* 5. Bottom Brand Anchor */}
      <div style={{ position: "absolute", bottom: 72, left: 0, right: 0, textAlign: "center", zIndex: 20 }}>
        <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: "0.22em", color: "#34d399" }}>
          THE SPECIAL INDEX™
        </div>
        <div style={{ fontSize: 20, fontWeight: 600, color: "#cbd5e1", marginTop: 6 }}>
          www.isitspecial.com/blog/sony-mdr-7506-headphones
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SonyMDRShortVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#020617" }}>
      <Series>
        {SEGMENTS.map((seg, idx) => (
          <Series.Sequence key={idx} durationInFrames={seg.frames}>
            <ShortSegmentView seg={seg} />
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};

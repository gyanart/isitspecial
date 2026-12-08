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
import { ThreeDSceneMode, Victorinox3DCanvas } from "./components/Victorinox3DCanvas";

export const VICTORINOX_SHORT_DURATION_FRAMES = 1518; // 50.60s (< 60s YouTube Shorts limit)

interface ShortSegmentDef {
  frames: number;
  audio: string;
  image: string;
  prevImage?: string;
  threeMode?: ThreeDSceneMode;
  hybridOverlay?: boolean;
  tag: string;
  metricLabel: string;
  metricValue: string;
  caption: string;
  orbitDir: 1 | -1;
  isLastScene?: boolean;
}

const SEGMENTS: ShortSegmentDef[] = [
  // Seg 1: Real Studio Hero Photo inside 3D floating card
  {
    frames: 220,
    audio: "audio/victorinox_short/victorinox_short01_in.mp3",
    image: "images/victorinox-scene-01-hero.jpg",
    tag: "THE $42 VS $250 PARADOX",
    metricLabel: "PRICE PARADOX",
    metricValue: "$42 vs. $250",
    caption: "Can a $42 Swiss pocket knife from 1891 beat a $250 titanium knife?",
    orbitDir: 1,
  },
  // Seg 2: Hybrid — Real Workbench/Museum Photo + 3D CAD Wireframe Overlay
  {
    frames: 275,
    audio: "audio/victorinox_short/victorinox_short02_in.mp3",
    image: "images/victorinox-scene-03-museum.jpg",
    prevImage: "images/victorinox-scene-01-hero.jpg",
    threeMode: "origin",
    hybridOverlay: true,
    tag: "MOMA & NASA HERITAGE",
    metricLabel: "GLOBAL PRODUCTION",
    metricValue: "500M+ Crafted",
    caption: "Created by Karl Elsener in Switzerland—500M sold, displayed in MoMA & flown by NASA.",
    orbitDir: -1,
  },
  // Seg 3: Real Forge Heat-Treatment Photo inside 3D floating card
  {
    frames: 289,
    audio: "audio/victorinox_short/victorinox_short03_in.mp3",
    image: "images/victorinox-scene-05-forge.jpg",
    prevImage: "images/victorinox-scene-03-museum.jpg",
    tag: "DIFFERENTIAL METALLURGY",
    metricLabel: "X55CrMo14 HARDNESS",
    metricValue: "56 HRC / 49 HRC",
    caption: "Blades hit 56 HRC for sharpness; drivers stay 49 HRC to absorb torque without snapping.",
    orbitDir: 1,
  },
  // Seg 4: Full-Screen Three.js 3D Exploded CAD Animation
  {
    frames: 296,
    audio: "audio/victorinox_short/victorinox_short04_in.mp3",
    image: "images/victorinox-scene-06-exploded.jpg",
    threeMode: "exploded",
    tag: "3D EXPLODED CHASSIS",
    metricLabel: "SLIP-JOINT + 15 TOOLS",
    metricValue: "15 Tools • 97g",
    caption: "Zero fragile locks to jam with lint. Backsprings & brass rivets pack 15 tools in 97g.",
    orbitDir: -1,
  },
  // Seg 5: Real Comparison Macro Photo inside 3D floating card
  {
    frames: 191,
    audio: "audio/victorinox_short/victorinox_short05_in.mp3",
    image: "images/victorinox-scene-04-comparison.jpg",
    prevImage: "images/victorinox-scene-06-exploded.jpg",
    tag: "COST-PER-USE MATH",
    metricLabel: "40-YEAR LIFESPAN",
    metricValue: "< $0.004 / Task",
    caption: "Over 40 years, it outlasts 20 disposable tools—under half a cent per task.",
    orbitDir: 1,
  },
  // Seg 6: Full-Screen Three.js 3D Verdict Turntable
  {
    frames: 247,
    audio: "audio/victorinox_short/victorinox_short06_in.mp3",
    image: "images/victorinox-scene-01-hero.jpg",
    threeMode: "verdict",
    tag: "THE SPECIAL INDEX™",
    metricLabel: "FINAL VERDICT",
    metricValue: "9.5 / 10 Masterpiece",
    caption: "Zero planned obsolescence. 9.5 / 10. Full teardown at isitspecial.com.",
    orbitDir: -1,
    isLastScene: true,
  },
];

const ShortSegmentView: React.FC<{ seg: ShortSegmentDef }> = ({ seg }) => {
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
        <Victorinox3DCanvas mode={seg.threeMode} orbitDir={seg.orbitDir} />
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

      {/* 2. Floating 3D Photo Card (when segment showcases real photography or hybrid CAD) */}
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
              <Victorinox3DCanvas mode={seg.threeMode} orbitDir={seg.orbitDir} transparentBg wireframeOnly />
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
          <div style={{ fontSize: 44, fontWeight: 900, color: "#10b981", marginTop: 4 }}>
            {seg.metricValue}
          </div>
        </div>
        <div
          style={{
            padding: "10px 18px",
            borderRadius: 14,
            backgroundColor: "rgba(6,78,59,0.75)",
            border: "1px solid #10b981",
            fontSize: 18,
            fontWeight: 800,
            color: "#ffffff",
          }}
        >
          {isPure3D ? "3D CAD MODEL" : seg.hybridOverlay ? "PHOTO + 3D CAD" : "STUDIO MACRO"}
        </div>
      </div>

      {/* 4. Verbatim Captions Pill */}
      <div
        style={{
          position: "absolute",
          top: 1300,
          left: 56,
          right: 56,
          padding: "28px 34px",
          borderRadius: 26,
          backgroundColor: "rgba(2, 6, 23, 0.88)",
          border: "1.5px solid rgba(255,255,255,0.22)",
          boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
          opacity: cardAlpha,
          zIndex: 25,
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 700, color: "#ffffff", lineHeight: 1.35, textAlign: "center" }}>
          "{seg.caption}"
        </div>
      </div>

      {/* 5. Bottom Brand Anchor */}
      <div
        style={{
          position: "absolute",
          bottom: 70,
          left: 0,
          right: 0,
          textAlign: "center",
          zIndex: 25,
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 900, color: "#10b981", letterSpacing: "0.2em" }}>
          THE SPECIAL INDEX™
        </div>
        <div style={{ fontSize: 20, fontWeight: 600, color: "#cbd5e1", marginTop: 4 }}>
          www.isitspecial.com
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const VictorinoxShortVideo: React.FC = () => {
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

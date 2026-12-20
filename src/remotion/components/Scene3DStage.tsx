import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

import { Victorinox3DCanvas, ThreeDSceneMode } from "./Victorinox3DCanvas";
import { CalloutPoint, KineticAnnotationOverlay } from "./KineticAnnotationOverlay";

export type { CalloutPoint };

export type DiagramType = "none" | "metallurgy" | "slipjoint" | "cpu" | "verdict";

interface Scene3DStageProps {
  currentImage: string;
  prevImage?: string;
  threeMode?: ThreeDSceneMode;
  customCanvas?: React.ReactNode;
  hybridOverlay?: boolean;
  wireframeOnly?: boolean;
  isLastScene?: boolean;
  fadeDurationFrames?: number;
  orbitDir?: 1 | -1;
  telemetryBadge: string;
  telemetryValue: string;
  telemetrySub: string;
  diagramType?: DiagramType;
  renderCustomDiagram?: (diagSpring: number) => React.ReactNode;
  callouts?: CalloutPoint[];
  showScanner?: boolean;
  scannerColor?: string;
  zoomPunch?: number;
}

const PARTICLES = [
  { x: 10, y: 20, size: 6, speed: 0.7, phase: 0.0 },
  { x: 22, y: 68, size: 8, speed: 0.5, phase: 1.2 },
  { x: 38, y: 18, size: 5, speed: 0.9, phase: 2.4 },
  { x: 54, y: 74, size: 7, speed: 0.6, phase: 0.8 },
  { x: 68, y: 34, size: 9, speed: 0.4, phase: 1.9 },
  { x: 82, y: 58, size: 6, speed: 0.8, phase: 3.1 },
  { x: 91, y: 22, size: 5, speed: 1.0, phase: 0.5 },
  { x: 42, y: 48, size: 4, speed: 0.85, phase: 2.1 },
  { x: 75, y: 80, size: 6, speed: 0.55, phase: 1.6 },
  { x: 17, y: 44, size: 7, speed: 0.65, phase: 3.8 },
];

export const Scene3DStage: React.FC<Scene3DStageProps> = ({
  currentImage,
  prevImage,
  threeMode,
  customCanvas,
  hybridOverlay = false,
  wireframeOnly = false,
  isLastScene = false,
  fadeDurationFrames = 22,
  orbitDir = 1,
  telemetryBadge,
  telemetryValue,
  telemetrySub,
  diagramType = "none",
  renderCustomDiagram,
  callouts,
  showScanner = false,
  scannerColor = "#10b981",
  zoomPunch = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, fadeDurationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  const fadeOut = isLastScene
    ? interpolate(frame, [durationInFrames - 22, durationInFrames], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      })
    : 1;

  const currentOpacity = fadeIn * fadeOut;

  // 3D Camera Motion across scene duration
  const progress = frame / Math.max(1, durationInFrames);
  const rotateY = interpolate(progress, [0, 1], [-4.5 * orbitDir, 4.5 * orbitDir]);
  const rotateX = interpolate(progress, [0, 1], [2.4, -2.0]);
  const scaleBg = interpolate(progress, [0, 1], [1.14, 1.23 + zoomPunch * 0.08]);
  const scaleSubject = interpolate(progress, [0, 1], [1.06, 1.15 + zoomPunch * 0.12]);
  const panX = interpolate(progress, [0, 1], [28 * orbitDir, -34 * orbitDir]);
  const panY = Math.sin(progress * Math.PI) * -12;

  // Metallic specular light sweep
  const sweepPos = interpolate(progress, [0, 1], [-30, 130]);

  // HUD 3D spring entry
  const hudSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 14, mass: 0.65, stiffness: 95 },
  });
  const hudExit = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Diagram spring
  const diagSpring = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 15, mass: 0.7, stiffness: 85 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#020617",
        perspective: "1400px",
        transformStyle: "preserve-3d",
        overflow: "hidden",
      }}
    >
      {(threeMode || customCanvas) && !hybridOverlay ? (
        <AbsoluteFill style={{ opacity: currentOpacity }}>
          {customCanvas ?? <Victorinox3DCanvas mode={threeMode!} orbitDir={orbitDir} />}
        </AbsoluteFill>
      ) : (
        <>
          {/* 1. Seamless Cross-Dissolve Underlay (No Black Dips) */}
          {prevImage && frame <= fadeDurationFrames + 6 && (
            <AbsoluteFill>
              <Img
                src={staticFile(prevImage)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: "scale(1.12)",
                  filter: "brightness(0.85)",
                }}
              />
            </AbsoluteFill>
          )}

          {/* 2. Far Depth Layer (Blurred ambient parallax plane) */}
          <AbsoluteFill
            style={{
              opacity: currentOpacity,
              transform: `translate3d(${panX * 0.45}px, ${panY * 0.5}px, -110px) scale(${scaleBg * 1.08}) rotateY(${rotateY * 0.6}deg)`,
              transformOrigin: "center center",
            }}
          >
            <Img
              src={staticFile(currentImage)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "blur(14px) brightness(0.45) saturate(1.15)",
              }}
            />
          </AbsoluteFill>

          {/* 3. Foreground 3D Tilted Subject Stage */}
          <AbsoluteFill
            style={{
              opacity: currentOpacity,
              transform: `perspective(1400px) translate3d(${panX}px, ${panY}px, 24px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(${scaleSubject})`,
              transformOrigin: "center center",
            }}
          >
            <Img
              src={staticFile(currentImage)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: hybridOverlay ? "contrast(1.06) saturate(1.05) brightness(0.76)" : "contrast(1.06) saturate(1.08)",
              }}
            />
          </AbsoluteFill>

          {/* 4. 3D Isometric Perspective Wireframe Floor Grid */}
          <div
            style={{
              position: "absolute",
              left: "-20%",
              right: "-20%",
              bottom: "-12%",
              height: "52%",
              opacity: currentOpacity * 0.22,
              backgroundImage:
                "linear-gradient(to right, rgba(16,185,129,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,185,129,0.35) 1px, transparent 1px)",
              backgroundSize: "72px 72px",
              backgroundPosition: `${frame * 0.6 * orbitDir}px ${frame * 0.4}px`,
              transform: `perspective(700px) rotateX(68deg) translateY(30px)`,
              maskImage: "linear-gradient(to top, rgba(0,0,0,0.9), transparent 85%)",
              WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.9), transparent 85%)",
              pointerEvents: "none",
            }}
          />

          {/* 4b. Hybrid 3D WebGL CAD Vector Overlay composited cleanly over real photo */}
          {(threeMode || customCanvas) && hybridOverlay && (
            <AbsoluteFill style={{ opacity: currentOpacity * 0.92, pointerEvents: "none" }}>
              {customCanvas ?? (
                <Victorinox3DCanvas mode={threeMode!} orbitDir={orbitDir} transparentBg wireframeOnly={wireframeOnly} />
              )}
            </AbsoluteFill>
          )}
        </>
      )}

      {/* 5. Specular Rim-Light Sweep */}
      <AbsoluteFill
        style={{
          opacity: currentOpacity,
          background: `linear-gradient(115deg, transparent ${sweepPos - 18}%, rgba(16,185,129,0.12) ${sweepPos}%, rgba(255,255,255,0.08) ${sweepPos + 4}%, transparent ${sweepPos + 20}%)`,
          pointerEvents: "none",
        }}
      />

      {/* 6. Floating 3D Depth Dust / Spark Particles */}
      <AbsoluteFill style={{ opacity: currentOpacity, pointerEvents: "none" }}>
        {PARTICLES.map((p, idx) => {
          const dy = Math.sin(frame * 0.03 * p.speed + p.phase) * 24;
          const dx = Math.cos(frame * 0.025 * p.speed + p.phase) * 18;
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: p.size,
                height: p.size,
                borderRadius: "50%",
                backgroundColor: idx % 2 === 0 ? "#10b981" : "#fbbf24",
                opacity: 0.45,
                boxShadow: `0 0 14px ${idx % 2 === 0 ? "#10b981" : "#fbbf24"}`,
                transform: `translate3d(${dx}px, ${dy}px, 80px)`,
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* 7. Cinematic Vignette & Optional Kinetic Callouts / Scanner */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(2,6,23,0.72) 0%, rgba(2,6,23,0.05) 28%, rgba(2,6,23,0.05) 62%, rgba(2,6,23,0.88) 100%)",
          pointerEvents: "none",
        }}
      />
      {(showScanner || (callouts && callouts.length > 0)) && (
        <KineticAnnotationOverlay
          callouts={callouts}
          showScanner={showScanner}
          scannerColor={scannerColor}
        />
      )}

      {/* 8. 3D Floating Telemetry HUD Card (Top-Right) */}
      <div
        style={{
          position: "absolute",
          top: 48,
          right: 64,
          padding: "16px 26px",
          backgroundColor: "rgba(15, 23, 42, 0.88)",
          border: "1.5px solid rgba(16, 185, 129, 0.65)",
          borderRadius: 20,
          backdropFilter: "blur(16px)",
          boxShadow: "0 20px 45px rgba(0,0,0,0.65), 0 0 28px rgba(16,185,129,0.22)",
          opacity: hudSpring * hudExit * (isLastScene ? fadeOut : 1),
          transform: `perspective(900px) rotateY(-10deg) rotateX(4deg) translateY(${(1 - hudSpring) * -28}px)`,
          zIndex: 52,
          minWidth: 300,
          fontFamily: "Segoe UI, Inter, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                backgroundColor: "#10b981",
                boxShadow: "0 0 10px #10b981",
              }}
            />
            <span
              style={{
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#6ee7b7",
              }}
            >
              {telemetryBadge}
            </span>
          </div>
          {/* Live Micro-Equalizer Bars */}
          <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 14 }}>
            {[0, 1, 2, 3, 4, 5].map((b) => {
              const h = 4 + Math.abs(Math.sin(frame * 0.22 + b * 0.9)) * 10;
              return (
                <div
                  key={b}
                  style={{
                    width: 2.5,
                    height: h,
                    borderRadius: 2,
                    backgroundColor: b % 2 === 0 ? "#10b981" : "#34d399",
                  }}
                />
              );
            })}
          </div>
        </div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 900,
            color: "#ffffff",
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
          }}
        >
          {telemetryValue}
        </div>
        <div
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: "#cbd5e1",
            marginTop: 4,
          }}
        >
          {telemetrySub}
        </div>
      </div>

      {/* 9. Optional 3D Engineering Cutaway / Data Overlay (Right-Center) */}
      {(diagramType !== "none" || renderCustomDiagram) && (
        <div
          style={{
            position: "absolute",
            right: 64,
            top: 230,
            width: 470,
            padding: "22px 26px",
            backgroundColor: "rgba(2, 6, 23, 0.86)",
            border: "1.5px solid rgba(255,255,255,0.18)",
            borderRadius: 22,
            backdropFilter: "blur(18px)",
            boxShadow: "0 24px 50px rgba(0,0,0,0.72)",
            opacity: diagSpring * hudExit * (isLastScene ? fadeOut : 1),
            transform: `perspective(1000px) rotateY(-12deg) rotateX(3deg) translateX(${(1 - diagSpring) * 40}px)`,
            zIndex: 51,
            fontFamily: "Segoe UI, Inter, sans-serif",
          }}
        >
          {renderCustomDiagram ? renderCustomDiagram(diagSpring) : null}
          {!renderCustomDiagram && diagramType === "metallurgy" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#34d399", letterSpacing: "0.12em", textTransform: "uppercase" }}>
                X55CrMo14 Differential Hardness
              </div>
              {[
                { label: "Main Drop-Point Blade", hrc: 56, pct: 92, color: "#10b981" },
                { label: "Saw & Precision Scissors", hrc: 54, pct: 86, color: "#34d399" },
                { label: "Slip-Joint Backsprings", hrc: 52.5, pct: 80, color: "#38bdf8" },
                { label: "Drivers & Can Openers", hrc: 49, pct: 70, color: "#fbbf24" },
              ].map((bar) => (
                <div key={bar.label}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 700, color: "#f8fafc", marginBottom: 4 }}>
                    <span>{bar.label}</span>
                    <span style={{ color: bar.color }}>{bar.hrc} HRC</span>
                  </div>
                  <div style={{ height: 10, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${bar.pct * diagSpring}%`,
                        borderRadius: 99,
                        backgroundColor: bar.color,
                        boxShadow: `0 0 12px ${bar.color}`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!renderCustomDiagram && diagramType === "slipjoint" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#38bdf8", letterSpacing: "0.12em", textTransform: "uppercase" }}>
                Slip-Joint Cam Kinematics
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[
                  { deg: "0°", state: "Closed Snap", desc: "Spine tension" },
                  { deg: "90°", state: "Half-Stop", desc: "Bottle opener" },
                  { deg: "180°", state: "Open Detent", desc: "Zero coil fail" },
                ].map((node) => (
                  <div
                    key={node.deg}
                    style={{
                      padding: "12px 10px",
                      borderRadius: 14,
                      backgroundColor: "rgba(15,23,42,0.9)",
                      border: "1px solid rgba(56,189,248,0.4)",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 26, fontWeight: 900, color: "#38bdf8" }}>{node.deg}</div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#fff" }}>{node.state}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{node.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!renderCustomDiagram && diagramType === "cpu" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#fbbf24", letterSpacing: "0.12em", textTransform: "uppercase" }}>
                20-Year Ownership Economics (5x / wk)
              </div>
              {[
                { name: "Victorinox Huntsman (40yr life)", cost: "$42", pct: 22, color: "#10b981" },
                { name: "10x Budget Multi-Tools (2yr life)", cost: "$180+", pct: 95, color: "#ef4444" },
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
                Cost-Per-Use: ~$0.004 / task over 40 years
              </div>
            </div>
          )}

          {!renderCustomDiagram && diagramType === "verdict" && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#6ee7b7", letterSpacing: "0.14em", textTransform: "uppercase" }}>
                  The Special Index™
                </div>
                <div style={{ fontSize: 30, fontWeight: 900, color: "#ffffff", marginTop: 2 }}>
                  Modern Masterpiece
                </div>
                <div style={{ fontSize: 14, color: "#cbd5e1", marginTop: 4 }}>
                  X55CrMo14 • 56 HRC • Lifetime Service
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
                9.5
              </div>
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

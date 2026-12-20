import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";

export interface CalloutPoint {
  /** Target point X percentage (0-100) on the 1920x1080 stage */
  xPct: number;
  /** Target point Y percentage (0-100) on the 1920x1080 stage */
  yPct: number;
  /** Label card X percentage (0-100) */
  labelXPct: number;
  /** Label card Y percentage (0-100) */
  labelYPct: number;
  /** Primary short technical callout label */
  label: string;
  /** Optional unit / spec sublabel */
  sublabel?: string;
  /** Frame within the scene when this pointer animates in */
  startFrame?: number;
  /** Hex accent color (default #10b981) */
  color?: string;
}

interface KineticAnnotationOverlayProps {
  callouts?: CalloutPoint[];
  showScanner?: boolean;
  scannerColor?: string;
}

export const KineticAnnotationOverlay: React.FC<KineticAnnotationOverlayProps> = ({
  callouts = [],
  showScanner = false,
  scannerColor = "#10b981",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  // Continuous CAD X-Ray Scanner sweep (subtle moving optical measurement band)
  const scanCycle = (frame % 160) / 160;
  const scanX = interpolate(scanCycle, [0, 1], [-10, 110]);
  const exitFade = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 48, opacity: exitFade }}>
      {showScanner && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${scanX}%`,
            width: 3,
            background: `linear-gradient(180deg, transparent 5%, ${scannerColor} 35%, #ffffff 50%, ${scannerColor} 65%, transparent 95%)`,
            boxShadow: `0 0 28px 6px ${scannerColor}55`,
            opacity: 0.65,
          }}
        />
      )}

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0 }}
      >
        {callouts.map((c, idx) => {
          const delay = c.startFrame ?? 22 + idx * 38;
          const color = c.color ?? "#10b981";
          const pop = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 14, mass: 0.55, stiffness: 120 },
          });

          if (frame < delay || pop <= 0.01) return null;

          const x1 = (c.xPct / 100) * width;
          const y1 = (c.yPct / 100) * height;
          const x2 = (c.labelXPct / 100) * width;
          const y2 = (c.labelYPct / 100) * height;
          const elbowX = x1 + (x2 - x1) * 0.55;
          const lineLen = Math.hypot(elbowX - x1, y2 - y1) + Math.abs(x2 - elbowX);

          const drawProgress = interpolate(frame - delay, [0, 20], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });
          const dashOffset = lineLen * (1 - drawProgress);
          const pulseScale = 1 + ((frame * 0.04 + idx * 0.7) % 1) * 1.4;
          const pulseOpacity = (1 - ((frame * 0.04 + idx * 0.7) % 1)) * 0.85;

          return (
            <g key={idx} opacity={pop}>
              {/* Expanding Radar Ring on Target Hotspot */}
              <circle
                cx={x1}
                cy={y1}
                r={10 * pulseScale}
                fill="none"
                stroke={color}
                strokeWidth={2}
                opacity={pulseOpacity}
              />
              {/* Core Pinpoint Target */}
              <circle cx={x1} cy={y1} r={7} fill={color} stroke="#020617" strokeWidth={2.5} />

              {/* Animated Polyline Leader */}
              <polyline
                points={`${x1},${y1} ${elbowX},${y2} ${x2},${y2}`}
                fill="none"
                stroke={color}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={lineLen}
                strokeDashoffset={dashOffset}
              />
            </g>
          );
        })}
      </svg>

      {callouts.map((c, idx) => {
        const delay = c.startFrame ?? 22 + idx * 38;
        const color = c.color ?? "#10b981";
        const cardPop = spring({
          frame: Math.max(0, frame - (delay + 10)),
          fps,
          config: { damping: 14, mass: 0.6, stiffness: 105 },
        });
        if (frame < delay + 10 || cardPop <= 0.01) return null;

        const alignRight = c.labelXPct < c.xPct;

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: `${c.labelXPct}%`,
              top: `${c.labelYPct}%`,
              transform: `translate(${alignRight ? "-100%" : "0%"}, -50%) scale(${0.88 + 0.12 * cardPop})`,
              opacity: cardPop,
              padding: "10px 18px",
              borderRadius: 14,
              backgroundColor: "rgba(2, 6, 23, 0.90)",
              border: `1.5px solid ${color}`,
              boxShadow: `0 12px 32px rgba(0,0,0,0.75), 0 0 18px ${color}33`,
              backdropFilter: "blur(12px)",
              fontFamily: "Segoe UI, Inter, sans-serif",
              whiteSpace: "nowrap",
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, color: "#ffffff", letterSpacing: "0.02em" }}>
              {c.label}
            </div>
            {c.sublabel && (
              <div style={{ fontSize: 12, fontWeight: 700, color, marginTop: 2 }}>
                {c.sublabel}
              </div>
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

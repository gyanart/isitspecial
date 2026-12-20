import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

interface ZojirushiThumbnailProps {
  variant?: "it-beat-150" | "why-is-this-35" | "copper-secret";
}

export const ZojirushiThumbnail: React.FC<ZojirushiThumbnailProps> = ({
  variant = "it-beat-150",
}) => {
  const hookText =
    variant === "why-is-this-35"
      ? "WHY IS THIS $35?"
      : variant === "copper-secret"
      ? "1MM COPPER SECRET"
      : "IT BEAT $150.";

  const bgImage =
    variant === "copper-secret"
      ? "images/zojirushi-scene-03-cutaway.jpg"
      : variant === "why-is-this-35"
      ? "images/zojirushi-scene-06-comparison.jpg"
      : "images/zojirushi-scene-01-hero.jpg";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#020617",
        overflow: "hidden",
        fontFamily: "Impact, Segoe UI Black, Montserrat, sans-serif",
      }}
    >
      <AbsoluteFill>
        <Img
          src={staticFile(bgImage)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.12) saturate(1.15) brightness(0.95)",
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(2,6,23,0.70) 0%, rgba(2,6,23,0.08) 42%, rgba(2,6,23,0.24) 60%, rgba(2,6,23,0.92) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 90,
          left: 90,
          padding: "16px 28px",
          backgroundColor: "rgba(15, 23, 42, 0.92)",
          border: "4px solid #10b981",
          borderRadius: 22,
          boxShadow: "0 20px 40px rgba(0,0,0,0.8)",
        }}
      >
        <div
          style={{
            fontSize: 20,
            fontWeight: 900,
            color: "#6ee7b7",
            letterSpacing: 2,
            fontFamily: "Segoe UI, Inter, sans-serif",
          }}
        >
          ZOJIRUSHI SLICKSTEEL
        </div>
        <div style={{ fontSize: 68, fontWeight: 900, color: "#10b981", lineHeight: 1 }}>$35.00</div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 90,
          right: 90,
          padding: "16px 28px",
          backgroundColor: "rgba(15, 23, 42, 0.92)",
          border: "4px solid #ef4444",
          borderRadius: 22,
          boxShadow: "0 20px 40px rgba(0,0,0,0.8)",
          textAlign: "right",
        }}
      >
        <div
          style={{
            fontSize: 20,
            fontWeight: 900,
            color: "#fca5a5",
            letterSpacing: 2,
            fontFamily: "Segoe UI, Inter, sans-serif",
          }}
        >
          APP-CONTROLLED SMART MUG
        </div>
        <div style={{ fontSize: 68, fontWeight: 900, color: "#ef4444", lineHeight: 1 }}>$150</div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 75,
          left: "50%",
          transform: "translateX(-50%) rotate(-1.5deg)",
          padding: "22px 64px",
          backgroundColor: "#facc15",
          border: "6px solid #000000",
          borderRadius: 28,
          boxShadow: "0 25px 60px rgba(0,0,0,0.95), 0 0 40px rgba(250, 204, 21, 0.55)",
        }}
      >
        <span style={{ fontSize: 92, fontWeight: 900, color: "#000000", letterSpacing: 3, whiteSpace: "nowrap" }}>
          {hookText}
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          top: 40,
          left: "50%",
          transform: "translateX(-50%)",
          padding: "8px 22px",
          borderRadius: 999,
          backgroundColor: "rgba(2, 6, 23, 0.85)",
          border: "1.5px solid rgba(16,185,129,0.7)",
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontFamily: "Segoe UI, Inter, sans-serif",
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: "#10b981",
            boxShadow: "0 0 12px #10b981",
          }}
        />
        <span style={{ color: "#ffffff", fontSize: 18, fontWeight: 800, letterSpacing: "0.14em" }}>
          THE SPECIAL INDEX™ • 9.4 / 10
        </span>
      </div>
    </AbsoluteFill>
  );
};

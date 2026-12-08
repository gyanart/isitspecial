import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

interface VictorinoxThumbnailProps {
  variant?: "it-beat-250" | "why-is-this-42" | "swiss-secret";
}

export const VictorinoxThumbnail: React.FC<VictorinoxThumbnailProps> = ({
  variant = "it-beat-250",
}) => {
  const hookText =
    variant === "why-is-this-42"
      ? "WHY IS THIS $42?"
      : variant === "swiss-secret"
      ? "1891 STEEL SECRET"
      : "IT BEAT $250.";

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
          src={staticFile("images/victorinox-scene-01-hero.jpg")}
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
            "linear-gradient(180deg, rgba(2,6,23,0.68) 0%, rgba(2,6,23,0.08) 42%, rgba(2,6,23,0.22) 60%, rgba(2,6,23,0.92) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 90,
          left: 90,
          padding: "16px 28px",
          backgroundColor: "rgba(15, 23, 42, 0.92)",
          border: "4px solid #ef4444",
          borderRadius: 22,
          boxShadow: "0 20px 40px rgba(0,0,0,0.8)",
        }}
      >
        <div style={{ fontSize: 20, fontWeight: 900, color: "#fca5a5", letterSpacing: 2, fontFamily: "Segoe UI, Inter, sans-serif" }}>
          BOUTIQUE TITANIUM EDC
        </div>
        <div style={{ fontSize: 68, fontWeight: 900, color: "#ef4444", lineHeight: 1 }}>$250</div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 90,
          right: 90,
          padding: "16px 28px",
          backgroundColor: "rgba(15, 23, 42, 0.92)",
          border: "4px solid #10b981",
          borderRadius: 22,
          boxShadow: "0 20px 40px rgba(0,0,0,0.8)",
          textAlign: "right",
        }}
      >
        <div style={{ fontSize: 20, fontWeight: 900, color: "#6ee7b7", letterSpacing: 2, fontFamily: "Segoe UI, Inter, sans-serif" }}>
          VICTORINOX HUNTSMAN
        </div>
        <div style={{ fontSize: 68, fontWeight: 900, color: "#10b981", lineHeight: 1 }}>$42.00</div>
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
          top: 36,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "8px 24px",
          backgroundColor: "rgba(15, 23, 42, 0.90)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          borderRadius: 9999,
        }}
      >
        <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#10b981", boxShadow: "0 0 10px #10b981" }} />
        <span style={{ fontSize: 15, fontWeight: 800, color: "#ffffff", letterSpacing: 2.5, fontFamily: "Segoe UI, Inter, sans-serif" }}>
          IS IT SPECIAL? • THE SPECIAL INDEX™
        </span>
      </div>
    </AbsoluteFill>
  );
};

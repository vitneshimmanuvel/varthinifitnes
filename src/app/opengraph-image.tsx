import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "FITROOT — Fitness that fits your life.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#123D2C",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          color: "#F7F9F5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              background: "#B7F36B",
              color: "#123D2C",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: "28px",
            }}
          >
            F
          </div>
          <span style={{ fontSize: "34px", fontWeight: 800, letterSpacing: "0.06em" }}>
            FITROOT
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "900px" }}>
          <div style={{ fontSize: "66px", fontWeight: 800, lineHeight: 1.08 }}>
            Your Fitness Journey Starts Here.
          </div>
          <div style={{ fontSize: "28px", color: "#B7F36B", fontWeight: 600 }}>
            Fitness that fits your life.
          </div>
        </div>

        <div style={{ display: "flex", gap: "28px", fontSize: "20px", color: "#D4E4DA" }}>
          <span>Digital Workouts</span>
          <span>•</span>
          <span>Community Clubs</span>
          <span>•</span>
          <span>Practical Nutrition</span>
          <span>•</span>
          <span>From ₹0/month</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

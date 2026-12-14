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
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              background: "#B7F36B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="32" height="32" viewBox="0 0 28 28" fill="none">
              <path
                d="M7 22.5V8.5C7 6.84315 8.34315 5.5 10 5.5H21.5L18.5 9.5H11V13H18.5L15.8 16.8H11V22.5H7Z"
                fill="#123D2C"
              />
              <path
                d="M15.8 22.5L21.5 14.5H24.5L18.8 22.5H15.8Z"
                fill="#123D2C"
                fillOpacity="0.45"
              />
            </svg>
          </div>
          <div style={{ display: "flex", fontSize: "38px", letterSpacing: "-0.03em" }}>
            <span style={{ fontWeight: 800, color: "#FFFFFF" }}>FIT</span>
            <span style={{ fontWeight: 600, color: "#B7F36B" }}>ROOT</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "920px" }}>
          <div style={{ fontSize: "68px", fontWeight: 800, lineHeight: 1.04, letterSpacing: "-0.03em" }}>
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

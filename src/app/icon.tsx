import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "8px",
          background: "#123D2C",
        }}
      >
        <svg width="20" height="20" viewBox="0 0 28 28" fill="none">
          <path
            d="M7 22.5V8.5C7 6.84315 8.34315 5.5 10 5.5H21.5L18.5 9.5H11V13H18.5L15.8 16.8H11V22.5H7Z"
            fill="#B7F36B"
          />
          <path
            d="M15.8 22.5L21.5 14.5H24.5L18.8 22.5H15.8Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}

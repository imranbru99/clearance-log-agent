import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0c2340",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: "#c6f135",
            color: "#172400",
            fontSize: 28,
            fontWeight: 800,
            padding: "6px 8px",
          }}
        >
          R
        </div>
      </div>
    ),
    size,
  );
}

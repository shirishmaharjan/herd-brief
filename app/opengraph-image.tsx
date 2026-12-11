import { ImageResponse } from "next/og";

export const alt = "HERD Brief";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The preview card shown when the link is shared on WhatsApp, Teams, LinkedIn or email.
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 90,
          background: "#0a74d4",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 34, opacity: 0.85 }}>HERD International</div>
        <div style={{ fontSize: 108, fontWeight: 700, marginTop: 16 }}>HERD Brief</div>
        <div style={{ fontSize: 40, marginTop: 28, maxWidth: 900, lineHeight: 1.3 }}>
          Evidence, policy and funding news for Nepal, sorted by theme.
        </div>
      </div>
    ),
    size
  );
}

import { ImageResponse } from "next/og";

export const alt = "InclusiFin — Market Screening for Financial Inclusion";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: "#f9fafb",
          color: "#111827",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 20,
              background: "linear-gradient(135deg, #10b981, #2563eb)",
              color: "#ffffff",
              fontSize: 44,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            IF
          </div>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 700, marginLeft: 32 }}>
            Inclusi<span style={{ color: "#059669" }}>Fin</span>
          </div>
        </div>
        <div style={{ fontSize: 44, marginTop: 48, color: "#374151" }}>
          Market screening for financial inclusion and sustainable finance
        </div>
        <div style={{ fontSize: 28, marginTop: 24, color: "#6b7280" }}>
          Built on IMF and World Bank data
        </div>
      </div>
    ),
    { ...size }
  );
}

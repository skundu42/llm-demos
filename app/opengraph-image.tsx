import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME} — interactive visual lessons for language models`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", color: "#182428", background: "#f7f8f4", fontFamily: "Arial, sans-serif" }}>
      <div style={{ width: 86, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5, color: "#ec5b38", borderRight: "2px solid #182428", fontSize: 18, fontWeight: 700, letterSpacing: 2 }}>
        <span>L</span><span>L</span><span>M</span><span style={{ marginTop: 18, fontSize: 12 }}>LAB</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "64px 72px", backgroundImage: "linear-gradient(rgba(24,36,40,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(24,36,40,.08) 1px, transparent 1px)", backgroundSize: "32px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 24, fontWeight: 700 }}>
          <div style={{ width: 56, height: 56, display: "flex", flexWrap: "wrap", gap: 5, padding: 9, background: "#182428" }}>
            <span style={{ width: 16, height: 16, background: "#fffefa" }} />
            <span style={{ width: 16, height: 16, background: "#fffefa" }} />
            <span style={{ width: 16, height: 16, background: "#fffefa" }} />
            <span style={{ width: 16, height: 16, background: "#ec5b38" }} />
          </div>
          {SITE_NAME}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ maxWidth: 850, fontSize: 72, lineHeight: 1.02, fontWeight: 700, letterSpacing: -4 }}>See how language models work.</div>
          <div style={{ maxWidth: 760, marginTop: 28, color: "#5f6c70", fontSize: 27, lineHeight: 1.45 }}>Explore generation, attention, embeddings, retrieval, training, and inference through interactive visual demos.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 20, borderTop: "2px solid #182428", color: "#5f6c70", fontSize: 18, letterSpacing: 1 }}>
          <span>LEARN BY CHANGING THE INPUTS</span>
          <span style={{ color: "#ec5b38", fontWeight: 700 }}>12 DEMOS →</span>
        </div>
      </div>
    </div>,
    size,
  );
}

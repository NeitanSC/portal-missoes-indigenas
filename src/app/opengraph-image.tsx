import { ImageResponse } from "next/og";

export const alt = "Portal de Missões Indígenas: conheça, ore e apoie missionários entre os povos indígenas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const diamond = (s: number, color: string) => ({
  width: s,
  height: s,
  background: color,
  transform: "rotate(45deg)",
});

export default function OpengraphImage() {
  const pattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='48' viewBox='0 0 48 24'%3E%3Cpath d='M0 12 L12 0 L24 12 L12 24 Z M24 12 L36 0 L48 12 L36 24 Z' fill='none' stroke='white' stroke-opacity='.08' stroke-width='1.2'/%3E%3C/svg%3E\")";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#022c22",
          backgroundImage: `${pattern}, radial-gradient(ellipse at top, rgba(16,185,129,0.35), transparent 65%)`,
          color: "white",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 28,
            left: 28,
            right: 28,
            bottom: 28,
            border: "2px solid rgba(252,211,77,0.25)",
            borderRadius: 24,
            display: "flex",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 16,
              background: "#064e3b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ ...diamond(34, "transparent"), border: "5px solid #fcd34d", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 12, height: 12, background: "#fcd34d" }} />
            </div>
          </div>
          <div style={{ fontSize: 34, color: "#fde68a", letterSpacing: 4, textTransform: "uppercase" }}>
            Missões Indígenas
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, maxWidth: 950 }}>
            Conheça, ore e apoie quem leva o evangelho aos povos indígenas
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={diamond(14, "#f59e0b")} />
            <div style={{ width: 220, height: 3, background: "#b45309" }} />
            <div style={diamond(10, "rgba(245,158,11,0.6)")} />
            <div style={{ fontSize: 28, color: "#a7f3d0", marginLeft: 16 }}>
              Atualizações do campo · Pedidos de oração
            </div>
          </div>
        </div>
      </div>
    ),
    size
  );
}

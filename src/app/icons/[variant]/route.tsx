import { ImageResponse } from "next/og";

const VARIANTS: Record<string, { size: number; pad: number; radius: number }> = {
  "180": { size: 180, pad: 0.18, radius: 0 },
  "192": { size: 192, pad: 0.16, radius: 0.22 },
  "512": { size: 512, pad: 0.16, radius: 0.22 },
  // Ícone "maskable": o sistema recorta as bordas, então o desenho fica menor.
  maskable: { size: 512, pad: 0.3, radius: 0 },
};

export const dynamic = "force-static";

export function generateStaticParams() {
  return Object.keys(VARIANTS).map((variant) => ({ variant }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  const v = VARIANTS[variant];
  if (!v) return new Response("Not found", { status: 404 });

  const inner = Math.round(v.size * (1 - v.pad * 2) * 0.62);
  const border = Math.max(4, Math.round(inner * 0.13));
  const dot = Math.round(inner * 0.32);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#064e3b",
          borderRadius: v.radius * v.size,
        }}
      >
        <div
          style={{
            width: inner,
            height: inner,
            border: `${border}px solid #fcd34d`,
            transform: "rotate(45deg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ width: dot, height: dot, background: "#fcd34d" }} />
        </div>
      </div>
    ),
    { width: v.size, height: v.size }
  );
}

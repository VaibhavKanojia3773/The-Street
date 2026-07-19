import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "edge";

const TIER_META: Record<string, { name: string; border: string; glow: string; sub: string }> = {
  paper: { name: "Paper Hands", border: "#cd7f4a", glow: "rgba(205,127,74,0.5)", sub: "Everyone starts here" },
  trader: { name: "Trader", border: "#c8d2dc", glow: "rgba(200,210,220,0.45)", sub: "Middle of the pack, climbing" },
  shark: { name: "Shark", border: "#f4c445", glow: "rgba(244,196,69,0.5)", sub: "Top of the school" },
  wolf: { name: "Wolf of the Street", border: "#b98cff", glow: "rgba(185,140,255,0.55)", sub: "#1 this week" },
};

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const name = p.get("n") || "A Trader";
  const handle = p.get("h") || "@trader";
  const school = p.get("s") || "The Street";
  const tierId = p.get("t") || "paper";
  const ret = parseFloat(p.get("r") || "0");
  const w = p.get("w") || "0";
  const l = p.get("l") || "0";
  const tier = TIER_META[tierId] ?? TIER_META.paper;
  const up = ret >= 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          background: "radial-gradient(900px 500px at 50% -10%, #12331f, #060807 60%)",
          padding: "56px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* frame */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            height: "100%",
            borderRadius: "36px",
            border: `4px solid ${tier.border}`,
            boxShadow: `0 0 120px ${tier.glow}`,
            background: "linear-gradient(180deg, #171c15, #0a0d0b)",
            padding: "52px 56px",
            justifyContent: "space-between",
          }}
        >
          {/* header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 52, fontWeight: 800, color: "#eafff0" }}>{name}</div>
              <div style={{ fontSize: 28, color: "rgba(210,240,220,0.55)", marginTop: 6 }}>{handle}</div>
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: tier.border,
                border: `2px solid ${tier.border}`,
                borderRadius: 999,
                padding: "10px 22px",
                textTransform: "uppercase",
                letterSpacing: 2,
              }}
            >
              {school}
            </div>
          </div>

          {/* tier center */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div
              style={{
                fontSize: 92,
                fontWeight: 900,
                color: tier.border,
                textShadow: `0 0 40px ${tier.glow}`,
              }}
            >
              {tier.name}
            </div>
            <div style={{ fontSize: 30, color: "rgba(210,240,220,0.55)", marginTop: 8 }}>{`${tier.sub} · ${school}`}</div>
          </div>

          {/* stats */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ display: "flex", gap: 56 }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: 24, color: "rgba(210,240,220,0.4)", textTransform: "uppercase", letterSpacing: 2 }}>Week</div>
                <div style={{ fontSize: 56, fontWeight: 900, color: up ? "#35d07f" : "#ff5d52" }}>
                  {`${up ? "+" : "−"}${Math.abs(ret).toFixed(1)}%`}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: 24, color: "rgba(210,240,220,0.4)", textTransform: "uppercase", letterSpacing: 2 }}>Record</div>
                <div style={{ fontSize: 56, fontWeight: 900, color: "#eafff0" }}>
                  {`${w}–${l}`}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <div style={{ fontSize: 30, fontWeight: 900, color: "#38e08a", letterSpacing: 4 }}>THE STREET</div>
              <div style={{ fontSize: 24, color: "rgba(210,240,220,0.5)" }}>can you beat them?</div>
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}

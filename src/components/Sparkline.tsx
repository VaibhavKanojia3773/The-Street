"use client";

export function Sparkline({
  points,
  up,
  className = "",
  strokeWidth = 2,
  fill = false,
}: {
  points: number[];
  up: boolean;
  className?: string;
  strokeWidth?: number;
  fill?: boolean;
}) {
  const w = 100;
  const h = 32;
  const pad = 3;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const px = (i: number) => pad + (i / (points.length - 1)) * (w - pad * 2);
  const py = (v: number) => h - pad - ((v - min) / span) * (h - pad * 2);
  const d = points.map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(" ");
  const col = up ? "var(--color-up)" : "var(--color-down)";
  const last = points[points.length - 1];
  const areaId = `sl-${up ? "u" : "d"}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={className} aria-hidden>
      {fill && (
        <>
          <defs>
            <linearGradient id={areaId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={col} stopOpacity="0.28" />
              <stop offset="100%" stopColor={col} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${d} L${px(points.length - 1)},${h} L${px(0)},${h} Z`} fill={`url(#${areaId})`} />
        </>
      )}
      <path d={d} fill="none" stroke={col} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={px(points.length - 1)} cy={py(last)} r={2.4} fill={col} />
    </svg>
  );
}

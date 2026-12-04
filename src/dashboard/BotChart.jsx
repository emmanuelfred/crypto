import { useId, useState } from "react";

const UP = "#4fc78f";
const DOWN = "#f08a63";
const W = 640;
const H = 230;
const PAD = { l: 58, r: 14, t: 12, b: 26 };

const usd = (v) =>
  `${v < 0 ? "−" : v > 0 ? "+" : ""}$${Math.abs(v).toFixed(2)}`;

// Profit over time (a line that is green above zero and orange below it) and,
// underneath, one bar for each of the latest moves.
export default function BotChart({ series, tickSeconds, startedAt }) {
  const id = useId();
  const [hover, setHover] = useState(null);
  const n = series.length;

  if (n < 2) {
    return (
      <p className="grid h-40 place-items-center text-14 text-muted/60">
        Waiting for the first move…
      </p>
    );
  }

  const lo0 = Math.min(0, ...series);
  const hi0 = Math.max(0, ...series);
  const pad = (hi0 - lo0 || 0.1) * 0.12;
  const lo = lo0 - pad;
  const hi = hi0 + pad;
  const x = (i) => PAD.l + (i / (n - 1)) * (W - PAD.l - PAD.r);
  const y = (v) => PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
  const line = series
    .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
    .join(" ");
  const area = `${line} L${x(n - 1).toFixed(1)} ${y(0).toFixed(1)} L${x(0).toFixed(1)} ${y(0).toFixed(1)} Z`;
  const y0 = y(0);

  const move = (i) => Math.round((series[i] - series[i - 1]) * 100) / 100;
  const at = (i) =>
    new Date(new Date(startedAt).getTime() + i * tickSeconds * 1000);
  const shown = hover ?? n - 1;

  const onMove = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    const i = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (n - 1));
    setHover(Math.min(n - 1, Math.max(0, i)));
  };

  // Bars for the latest moves.
  const recent = [];
  for (let i = Math.max(1, n - 60); i < n; i++) recent.push({ i, v: move(i) });
  const BH = 84;
  const big = Math.max(0.01, ...recent.map((r) => Math.abs(r.v)));
  const bw = (W - PAD.l - PAD.r) / Math.max(recent.length, 1);

  return (
    <div>
      <p className="text-14 text-muted" aria-live="off">
        {shown === 0 ? "Start" : at(shown).toLocaleTimeString()}:{" "}
        <span className="text-white">{usd(series[shown])}</span> in total
        {shown > 0 && (
          <span style={{ color: move(shown) >= 0 ? UP : DOWN }}>
            {" "}
            ({move(shown) >= 0 ? "▲" : "▼"} {usd(move(shown))} that move)
          </span>
        )}
      </p>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-2 w-full touch-pan-y"
        role="img"
        aria-label={`Profit over time. Now ${usd(series[n - 1])}, lowest ${usd(lo0)}, highest ${usd(hi0)}.`}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <clipPath id={`${id}-up`}>
            <rect x="0" y="0" width={W} height={y0} />
          </clipPath>
          <clipPath id={`${id}-down`}>
            <rect x="0" y={y0} width={W} height={H - y0} />
          </clipPath>
        </defs>
        {[hi0, 0, lo0]
          .filter((v) => v === 0 || Math.abs(y(v) - y0) >= 16)
          .map((v, k) => (
            <g key={k}>
              <line
                x1={PAD.l}
                x2={W - PAD.r}
                y1={y(v)}
                y2={y(v)}
                stroke="rgba(255,255,255,0.14)"
                strokeDasharray={v === 0 ? "4 4" : "0"}
              />
              <text
                x={PAD.l - 8}
                y={y(v) + 4}
                textAnchor="end"
                fontSize="12"
                fill="rgba(255,255,255,0.6)"
              >
                {v === 0 ? "$0" : usd(v)}
              </text>
            </g>
          ))}
        <path
          d={area}
          fill={UP}
          fillOpacity="0.12"
          clipPath={`url(#${id}-up)`}
        />
        <path
          d={area}
          fill={DOWN}
          fillOpacity="0.14"
          clipPath={`url(#${id}-down)`}
        />
        <path
          d={line}
          fill="none"
          stroke={UP}
          strokeWidth="2"
          strokeLinejoin="round"
          clipPath={`url(#${id}-up)`}
        />
        <path
          d={line}
          fill="none"
          stroke={DOWN}
          strokeWidth="2"
          strokeLinejoin="round"
          clipPath={`url(#${id}-down)`}
        />
        <text x={PAD.l} y={H - 6} fontSize="12" fill="rgba(255,255,255,0.6)">
          Start
        </text>
        <text
          x={W - PAD.r}
          y={H - 6}
          textAnchor="end"
          fontSize="12"
          fill="rgba(255,255,255,0.6)"
        >
          Now
        </text>
        {hover !== null && (
          <line
            x1={x(hover)}
            x2={x(hover)}
            y1={PAD.t}
            y2={H - PAD.b}
            stroke="rgba(255,255,255,0.3)"
          />
        )}
        <circle
          cx={x(shown)}
          cy={y(series[shown])}
          r="5"
          fill={series[shown] >= 0 ? UP : DOWN}
          stroke="#0e131d"
          strokeWidth="2"
        />
      </svg>

      <p className="mt-4 text-14 text-muted">
        Each move (latest {recent.length})
      </p>
      <svg
        viewBox={`0 0 ${W} ${BH}`}
        className="mt-1 w-full"
        role="img"
        aria-label={`The last ${recent.length} moves. ${recent.filter((r) => r.v > 0).length} gains, ${recent.filter((r) => r.v < 0).length} losses.`}
      >
        <line
          x1={PAD.l}
          x2={W - PAD.r}
          y1={BH / 2}
          y2={BH / 2}
          stroke="rgba(255,255,255,0.2)"
        />
        {recent.map((r, k) => {
          const h = (Math.abs(r.v) / big) * (BH / 2 - 4);
          return (
            <rect
              key={r.i}
              x={PAD.l + k * bw + 1}
              width={Math.max(1, bw - 2)}
              y={r.v >= 0 ? BH / 2 - h : BH / 2}
              height={Math.max(h, r.v === 0 ? 0 : 1)}
              rx="1.5"
              fill={r.v >= 0 ? UP : DOWN}
              opacity={hover === r.i ? 1 : 0.85}
            >
              <title>{`${at(r.i).toLocaleTimeString()}: ${usd(r.v)}`}</title>
            </rect>
          );
        })}
        <text
          x={PAD.l - 8}
          y={14}
          textAnchor="end"
          fontSize="12"
          fill="rgba(255,255,255,0.6)"
        >
          gain
        </text>
        <text
          x={PAD.l - 8}
          y={BH - 6}
          textAnchor="end"
          fontSize="12"
          fill="rgba(255,255,255,0.6)"
        >
          loss
        </text>
      </svg>
      <p className="mt-1 flex gap-4 text-14 text-muted/70">
        <span>
          <span style={{ color: UP }}>▲</span> Gain
        </span>
        <span>
          <span style={{ color: DOWN }}>▼</span> Loss
        </span>
      </p>
    </div>
  );
}

// Plain SVG charts with a hover/keyboard readout and a table view.
import { useLayoutEffect, useRef, useState } from "react";
import { cash } from "./store";
import { money } from "@/config/site";

// Checked for colour-blind separation on the card colour (#121722). Direction
// above or below the zero line carries the same meaning as colour.
const UP = "#2f9e6a";
const DOWN = "#d9663f";
const HEIGHT = 200;
const PAD = { left: 52, right: 12, top: 12, bottom: 24 };

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(600);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(240, entry.contentRect.width)),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

function Frame({ label, points, format, formatTick, domain, bars = false }) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);
  const [table, setTable] = useState(false);
  const inner = width - PAD.left - PAD.right;
  const [low, high] = domain;
  const step = inner / (bars ? points.length : Math.max(1, points.length - 1));
  const x = (i) => PAD.left + i * step + (bars ? step / 2 : 0);
  const y = (v) =>
    PAD.top +
    (1 - (v - low) / (high - low || 1)) * (HEIGHT - PAD.top - PAD.bottom);
  const ticks = bars ? [high, 0, low] : [high, (high + low) / 2, low];

  const pick = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const at = event.clientX - box.left - PAD.left;
    const index = bars ? Math.floor(at / step) : Math.round(at / step);
    setActive(Math.min(points.length - 1, Math.max(0, index)));
  };
  const keys = (event) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setActive((i) =>
      Math.min(points.length - 1, Math.max(0, (i ?? points.length - 1) + move)),
    );
  };
  const barWidth = Math.max(2, Math.min(22, step - 2));
  const bar = (value, i) => {
    const zero = y(0);
    const end = y(value);
    const left = x(i) - barWidth / 2;
    const r = Math.min(4, barWidth / 2, Math.abs(end - zero));
    const s = value >= 0 ? 1 : -1;
    // Rounded at the data end, square on the zero line.
    return `M${left},${zero}V${end + s * r}Q${left},${end} ${left + r},${end}H${left + barWidth - r}Q${left + barWidth},${end} ${left + barWidth},${end + s * r}V${zero}Z`;
  };
  const point = points[active];

  return (
    <div>
      <div ref={ref} className="relative">
        {table ? (
          <div className="max-h-[200px] overflow-y-auto">
            <table className="w-full text-left text-14 tabular-nums">
              <thead className="text-muted/60">
                <tr>
                  <th className="py-1 font-medium">Day</th>
                  <th className="py-1 text-right font-medium">{label}</th>
                </tr>
              </thead>
              <tbody>
                {points.map((item) => (
                  <tr key={item.label} className="border-t border-white/5">
                    <td className="py-1.5 text-muted">{item.label}</td>
                    <td className="py-1.5 text-right text-white">
                      {format(item.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`${label}. Use left and right arrows to read each day.`}
            tabIndex={0}
            onPointerMove={pick}
            onPointerDown={pick}
            onPointerLeave={() => setActive(null)}
            onKeyDown={keys}
            onBlur={() => setActive(null)}
            className="block max-w-full touch-pan-y outline-none focus-visible:ring-1 focus-visible:ring-primary"
          >
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke="rgba(255,255,255,0.08)"
                />
                <text
                  x={PAD.left - 8}
                  y={y(tick) + 4}
                  textAnchor="end"
                  fontSize="12"
                  fill="#8b93a3"
                >
                  {formatTick(tick)}
                </text>
              </g>
            ))}
            {[0, points.length - 1].map((i, n) => (
              <text
                key={n}
                x={x(i)}
                y={HEIGHT - 6}
                textAnchor={n ? "end" : "start"}
                fontSize="12"
                fill="#8b93a3"
              >
                {points[i]?.label}
              </text>
            ))}
            {bars ? (
              points.map((item, i) => (
                <path
                  key={item.label}
                  d={bar(item.value, i)}
                  fill={item.value >= 0 ? UP : DOWN}
                  opacity={active === null || active === i ? 1 : 0.5}
                />
              ))
            ) : (
              <>
                <path
                  d={`M${points.map((p, i) => `${x(i)},${y(p.value)}`).join("L")}`}
                  fill="none"
                  stroke={UP}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle
                  cx={x(active ?? points.length - 1)}
                  cy={y(points[active ?? points.length - 1].value)}
                  r="5"
                  fill={UP}
                  stroke="#121722"
                  strokeWidth="2"
                />
              </>
            )}
            {point && !bars && (
              <line
                x1={x(active)}
                x2={x(active)}
                y1={PAD.top}
                y2={HEIGHT - PAD.bottom}
                stroke="rgba(255,255,255,0.35)"
              />
            )}
          </svg>
        )}
        {point && !table && (
          <div
            className="pointer-events-none absolute top-0 whitespace-nowrap rounded-lg border border-white/15 bg-[#0b0f19] px-3 py-1.5 text-14"
            style={{
              left: Math.min(Math.max(x(active), 80), width - 70),
              transform: "translateX(-50%)",
            }}
          >
            <strong className="text-white">{format(point.value)}</strong>{" "}
            <span className="text-muted/60">{point.label}</span>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => setTable((v) => !v)}
        className="mt-2 text-14 text-muted/70 underline underline-offset-4 hover:text-primary"
      >
        {table ? "Show chart" : "Show as table"}
      </button>
    </div>
  );
}

export function ValueChart({ values }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const room = (max - min) * 0.15 || 1;
  return (
    <Frame
      label="Value in plans and bot"
      points={values.map((value, i) => ({ label: `Day ${i}`, value }))}
      format={cash}
      formatTick={(v) => money(v)}
      domain={[min - room, max + room]}
    />
  );
}

export function DailyChart({ results }) {
  const limit = Math.max(0.5, ...results.map(Math.abs)) * 1.15;
  const signed = (v) => `${v > 0 ? "+" : ""}${v.toFixed(2)}%`;
  return (
    <Frame
      bars
      label="Daily result"
      points={results.map((value, i) => ({ label: `Day ${i + 1}`, value }))}
      format={signed}
      formatTick={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`}
      domain={[-limit, limit]}
    />
  );
}

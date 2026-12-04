import { useCallback, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { clamp, smooth, view, visibility } from "./director";
import { MINT, RED, box, circle, symbol, text, useCanvasTexture } from "./draw";
import UiPlane, { setOpacity } from "./UiPlane";

// [open, close, low, high] in $k
const CANDLES = [
  [31.6, 34.1, 30.9, 34.5],
  [34.3, 35.9, 33.5, 36.4],
  [34.6, 37.1, 34.2, 37.6],
  [36.0, 33.6, 32.9, 36.4],
  [33.5, 32.2, 31.4, 34.2],
  [34.1, 31.3, 30.6, 34.8],
  [34.5, 36.4, 33.0, 37.2],
  [35.4, 33.9, 33.4, 36.1],
  [33.6, 36.9, 33.1, 37.6],
  [34.9, 32.9, 32.4, 35.5],
  [32.1, 35.7, 31.7, 36.0],
  [33.8, 36.2, 32.8, 36.6],
  [35.1, 37.2, 34.8, 37.8],
  [37.0, 38.6, 36.4, 38.9],
  [37.4, 35.0, 34.5, 37.8],
  [35.2, 33.3, 32.8, 35.9],
];
const priceY = (price) => (price - 34) * 0.028 - 0.02;

export default function UpgradeCharts() {
  const root = useRef();
  const main = useRef();
  const gaugeGroup = useRef();
  const salesGroup = useRef();
  const candles = useRef([]);

  const paintMain = useCallback((c, w, h) => {
    box(
      c,
      2,
      2,
      w - 4,
      h - 4,
      34,
      "rgba(34,37,43,0.9)",
      "rgba(255,255,255,0.14)",
    );
    circle(c, 70, 72, 28, "#f2a93b");
    symbol(c, "btc", 70, 72, 32, "#fff");
    text(c, "USD/BTC", 112, 72, 36, "#fff", { weight: 600 });
    text(c, "Illustration", w - 50, 72, 24, "#9aa2b1", {
      align: "right",
    });
    c.strokeStyle = "rgba(255,255,255,0.09)";
    c.setLineDash([8, 8]);
    [150, 230, 310, 390, 470].forEach((y, i) => {
      c.beginPath();
      c.moveTo(45, y);
      c.lineTo(w - 120, y);
      c.stroke();
      text(c, `$${38 - i * 2}k`, w - 50, y, 22, "#7e8695", { align: "right" });
    });
    c.setLineDash([]);
    ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].forEach((m, i) =>
      text(c, m, 100 + i * 150, h - 48, 22, "#7e8695", { align: "center" }),
    );
  }, []);
  const mainTexture = useCanvasTexture(1000, 600, paintMain);
  const gauge = useCanvasTexture(400, 540);
  const sales = useCanvasTexture(440, 440);

  useFrame(() => {
    const slot = view.slot[5];
    const show = visibility(5);
    root.current.visible = show > 0.01;
    if (!root.current.visible) return;

    const enter = smooth(clamp((view.t - 4.2) / 0.8));
    const p = clamp(view.local[5] * 1.12);
    const build = clamp(0.12 * enter + 0.88 * p);
    const u = Math.min(slot.w, slot.h * 1.08);

    root.current.position.set(
      slot.x - u * 0.01,
      slot.y - (1 - enter) * 1.5,
      -(1 - enter) * 3,
    );
    root.current.scale.setScalar(u);
    root.current.rotation.set(
      0.1 - build * 0.1 - view.mouse.y * 0.2,
      -0.5 + build * 0.5 + view.mouse.x * 0.35,
      0,
    );
    setOpacity(main.current, show);

    candles.current.forEach((candle, i) => {
      const grow = smooth(build * (CANDLES.length + 2) - i);
      candle.scale.set(1, Math.max(0.001, grow), Math.max(0.001, grow));
      candle.visible = grow > 0.001 && show > 0.5;
    });

    // The two small cards separate from the chart as it builds.
    const lift = 0.12 + build * 0.12;
    gaugeGroup.current.position.set(
      0.31 + (1 - enter) * 0.6,
      0.24 + view.mouse.y * 0.02,
      lift,
    );
    salesGroup.current.position.set(
      -0.32 - (1 - enter) * 0.6,
      -0.22 - view.mouse.y * 0.02,
      lift + 0.06,
    );
    setOpacity(gaugeGroup.current, show);
    setOpacity(salesGroup.current, show);

    const key = Math.round(build * 150);
    gauge.redraw(key, (c, w, h) => {
      box(
        c,
        2,
        2,
        w - 4,
        h - 4,
        46,
        "rgba(27,31,39,0.96)",
        "rgba(255,255,255,0.14)",
      );
      symbol(c, "btc", 55, 58, 38, MINT);
      const start = Math.PI * 0.78;
      const sweep = Math.PI * 1.44;
      c.lineWidth = 48;
      c.strokeStyle = "#f2f4f3";
      c.beginPath();
      c.arc(200, 220, 112, start, start + sweep);
      c.stroke();
      c.strokeStyle = MINT;
      c.beginPath();
      c.arc(200, 220, 112, start, start + sweep * 0.6 * build + 0.01);
      c.stroke();
      text(c, `${Math.round(60 * build)}%`, 200, 222, 52, "#fff", {
        align: "center",
        weight: 700,
      });
      text(c, "Plan progress", 200, 360, 30, "#8d95a4", { align: "center" });
      text(c, `${Math.round(18 * build)}`, 90, 438, 34);
      text(c, "Day", 90, 482, 30, "#e0e4ea");
      text(c, "30", 250, 438, 34);
      text(c, "Days", 250, 482, 30, "#e0e4ea");
    });
    sales.redraw(key, (c, w, h) => {
      box(
        c,
        2,
        2,
        w - 4,
        h - 4,
        40,
        "rgba(74,80,90,0.95)",
        "rgba(255,255,255,0.25)",
      );
      text(c, "Daily results", 34, 48, 30);
      text(c, "Sample data", 34, 96, 24, "#c3cad6");
      circle(c, 46, 150, 10, MINT);
      text(c, "Up day", 66, 150, 22, "#e0e4ea");
      circle(c, 196, 150, 10, RED);
      text(c, "Down day", 216, 150, 22, "#e0e4ea");
      c.fillStyle = "rgba(255,255,255,0.35)";
      c.fillRect(34, 300, w - 68, 2);
      [0.5, 0.8, -0.45, 0.35, -0.25, 0.9, 0.6].forEach((value, i) => {
        const height = Math.max(
          8,
          Math.abs(value) * 110 * smooth(build * 9 - i),
        );
        box(
          c,
          40 + i * 57,
          value > 0 ? 298 - height : 304,
          22,
          height,
          6,
          value > 0 ? MINT : RED,
        );
      });
    });
  });

  return (
    <group ref={root}>
      <group ref={main} position={[-0.01, -0.02, 0]}>
        <UiPlane texture={mainTexture.texture} width={0.84} height={0.504} />
      </group>
      {CANDLES.map(([open, close, low, high], i) => {
        const color = close > open ? MINT : RED;
        const middle = priceY((open + close) / 2);
        return (
          <group
            key={i}
            ref={(g) => (candles.current[i] = g)}
            position={[-0.35 + i * 0.039, middle, 0.045]}
          >
            <mesh>
              <boxGeometry
                args={[0.019, Math.abs(priceY(close) - priceY(open)), 0.045]}
              />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={0.35}
                roughness={0.35}
              />
            </mesh>
            <mesh position-y={priceY((low + high) / 2) - middle}>
              <boxGeometry args={[0.004, priceY(high) - priceY(low), 0.008]} />
              <meshBasicMaterial color={color} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      <group ref={gaugeGroup}>
        <UiPlane
          texture={gauge.texture}
          width={0.27}
          height={(0.27 * 540) / 400}
        />
      </group>
      <group ref={salesGroup}>
        <UiPlane texture={sales.texture} width={0.31} height={0.31} />
      </group>
    </group>
  );
}

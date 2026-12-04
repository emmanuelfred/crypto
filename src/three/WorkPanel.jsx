import { useCallback, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import { clamp, smooth, view, visibility } from "./director";
import { MINT, box, circle, symbol, text, useCanvasTexture } from "./draw";
import { priceLine } from "./shapes";
import UiPlane, { setOpacity } from "./UiPlane";

const ASPECT = 700 / 824;
const LINE_COLORS = ["#e59a3a", "#3f7fe0", "#e0357f", "#35c6c0"];
const ROWS = [
  ["btc", "#f7931a", "Bitcoin", "Crypto", "Analysing"],
  ["€", "#e8ebf2", "EUR/USD", "Forex", "Trade open"],
  ["eth", "#e8ebf2", "Ethereum", "Crypto", "Watching"],
  ["↗", "#ffb02e", "Tech shares", "Stocks", "Analysing"],
];

function Row({ data: [kind, color, name, pair, status], innerRef }) {
  const paint = useCallback(
    (c) => {
      circle(c, 78, 70, 52, "rgba(255,255,255,0.08)");
      symbol(c, kind, 78, 70, 54, color);
      text(c, name, 160, 50, 34);
      text(c, pair, 160, 94, 25, "#9aa2b1");
      text(c, status, 610, 70, 30, MINT, { align: "right" });
    },
    [kind, color, name, pair, status],
  );
  const { texture } = useCanvasTexture(640, 140, paint);
  return (
    <group ref={innerRef}>
      <UiPlane
        texture={texture}
        width={ASPECT * 0.92}
        height={(ASPECT * 0.92 * 140) / 640}
      />
    </group>
  );
}

export default function WorkPanel() {
  const root = useRef();
  const panel = useRef();
  const lines = useRef([]);
  const dots = useRef([]);
  const rows = useRef([]);

  const paintPanel = useCallback((c, w, h) => {
    box(
      c,
      2,
      2,
      w - 4,
      h - 4,
      26,
      "rgba(30,35,45,0.96)",
      "rgba(255,255,255,0.16)",
    );
  }, []);
  const paintTitle = useCallback((c, w) => {
    text(c, "AI bot at work", w / 2, 50, 42, "#fff", {
      align: "center",
    });
  }, []);
  const panelTexture = useCanvasTexture(700, 824, paintPanel);
  const title = useCanvasTexture(640, 100, paintTitle);

  // Lines are built one unit wide and tall, then stretched to the slot.
  const curves = useMemo(
    () =>
      LINE_COLORS.map((_, line) => {
        const points = Array.from({ length: 60 }, (_, i) => {
          const u = i / 59;
          return new Vector3(u - 0.5, priceLine(line, u), 0);
        });
        const curve = new CatmullRomCurve3(points);
        return { curve, geometry: new TubeGeometry(curve, 200, 0.0035, 6) };
      }),
    [],
  );
  useEffect(() => () => curves.forEach((c) => c.geometry.dispose()), [curves]);

  useFrame(() => {
    const slot = view.slot[1];
    const show = visibility(1);
    root.current.visible = show > 0.01;
    if (!root.current.visible) return;

    const enter = clamp((view.t - 0.2) / 0.8);
    const exit = clamp((view.t - 1) / 0.8);
    const height = Math.min(slot.h * 0.94, (slot.w * 0.68) / ASPECT);

    lines.current.forEach((mesh, i) => {
      const drawn = clamp(
        enter * 0.75 + (view.local[1] - 0.5) * 0.9 - i * 0.04 + 0.12,
      );
      const total = mesh.geometry.index.count;
      mesh.geometry.setDrawRange(0, Math.floor((total * drawn) / 36) * 36);
      mesh.position.set(slot.x, slot.y, -0.55);
      mesh.scale.set(slot.w * 1.1, slot.h, 1);
      mesh.material.opacity = show * 0.85;
      const point = curves[i].curve.getPointAt(drawn);
      const dot = dots.current[i];
      dot.position.set(
        slot.x + point.x * slot.w * 1.1,
        slot.y + point.y * slot.h,
        -0.5,
      );
      dot.scale.setScalar(slot.h * 0.014 * show);
    });

    const body = panel.current;
    body.position.set(slot.x - slot.w * 0.04, slot.y - exit * 1.5, -exit * 3);
    body.scale.setScalar(height * (0.6 + 0.4 * smooth(enter)));
    body.rotation.set(
      -view.mouse.y * 0.18 + exit * 0.8,
      (1 - smooth(enter)) * -1.8 + view.mouse.x * 0.28 - exit,
      0,
    );
    setOpacity(body, show);

    rows.current.forEach((row, i) => {
      const e = smooth(enter * 1.9 - 0.25 - i * 0.18);
      row.position.set((1 - e) * 1.3, 0.2 - i * 0.185, 0.07 + (1 - e) * 1.6);
      row.rotation.y = (1 - e) * -1.1;
      setOpacity(row, show * e);
    });
  });

  return (
    <group ref={root}>
      {curves.map(({ geometry }, i) => (
        <group key={i}>
          <mesh ref={(m) => (lines.current[i] = m)} geometry={geometry}>
            <meshBasicMaterial
              color={LINE_COLORS[i]}
              transparent
              toneMapped={false}
            />
          </mesh>
          <mesh ref={(m) => (dots.current[i] = m)}>
            <sphereGeometry args={[1, 20, 20]} />
            <meshBasicMaterial color={LINE_COLORS[i]} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <group ref={panel}>
        <UiPlane texture={panelTexture.texture} width={ASPECT} height={1} />
        <UiPlane
          texture={title.texture}
          width={ASPECT * 0.92}
          height={(ASPECT * 0.92 * 100) / 640}
          position={[0, 0.38, 0.05]}
        />
        {ROWS.map((data, i) => (
          <Row
            key={data[2]}
            data={data}
            innerRef={(g) => (rows.current[i] = g)}
          />
        ))}
      </group>
    </group>
  );
}

import { useCallback, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { clamp, smooth, view, visibility } from "./director";
import { MINT, box, circle, symbol, text, useCanvasTexture } from "./draw";
import UiPlane, { setOpacity } from "./UiPlane";

function marketCard(name, pair) {
  return (c, w, h) => {
    box(
      c,
      2,
      2,
      w - 4,
      h - 4,
      30,
      "rgba(30,35,45,0.9)",
      "rgba(255,255,255,0.15)",
    );
    text(c, name, w / 2, 122, 38, "#fff", { align: "center", weight: 600 });
    text(c, pair, w / 2, 172, 28, "#cbd1dc", { align: "center" });
    text(c, "AI bot", w / 2, 268, 62, "#fff", { align: "center", weight: 600 });
    text(c, "Trades for you", w / 2, 338, 27, MINT, { align: "center" });
    circle(c, w / 2, h - 50, 34, "#fff");
    c.strokeStyle = "#10151e";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(w / 2 - 14, h - 50);
    c.lineTo(w / 2 + 14, h - 50);
    c.moveTo(w / 2 + 3, h - 61);
    c.lineTo(w / 2 + 14, h - 50);
    c.lineTo(w / 2 + 3, h - 39);
    c.stroke();
  };
}

function badge(kind, color) {
  return (c) => {
    circle(c, 80, 80, 78, `${color}55`);
    circle(c, 80, 80, 56, color);
    symbol(c, kind, 80, 80, 60, "#fff");
  };
}

function tile(kind, background, color) {
  return (c, w, h) => {
    box(c, 0, 0, w, h, 34, background);
    symbol(c, kind, w / 2, h / 2, w * 0.5, color);
  };
}

// x, y, size in slot units; depth sets how strongly each reacts to the mouse.
const PIECES = [
  {
    size: [0.38, 0.44],
    at: [-0.2, 0.02, 0],
    canvas: [380, 440],
    paint: marketCard("Forex", "EUR / USD"),
  },
  {
    size: [0.15, 0.15],
    at: [-0.2, 0.24, 0.45],
    canvas: [160, 160],
    paint: badge("€", "#27b556"),
  },
  {
    size: [0.38, 0.44],
    at: [0.22, -0.13, 0.35],
    canvas: [380, 440],
    paint: marketCard("Crypto", "BTC / USDT"),
  },
  {
    size: [0.15, 0.15],
    at: [0.22, 0.09, 0.85],
    canvas: [160, 160],
    paint: badge("btc", "#fbbf47"),
  },
  {
    size: [0.2, 0.2],
    at: [0.14, 0.33, -0.5],
    canvas: [256, 256],
    paint: tile("eth", "rgba(130,110,108,0.82)", "#ff8a50"),
  },
  {
    size: [0.2, 0.2],
    at: [-0.12, -0.35, 0.6],
    canvas: [256, 256],
    paint: tile("btc", "rgba(66,98,72,0.88)", MINT),
  },
];

function Piece({ piece, innerRef }) {
  const paint = useCallback((...args) => piece.paint(...args), [piece]);
  const { texture } = useCanvasTexture(...piece.canvas, paint);
  return (
    <group ref={innerRef}>
      <UiPlane texture={texture} width={piece.size[0]} height={piece.size[1]} />
    </group>
  );
}

export default function PortfolioCards() {
  const root = useRef();
  const pieces = useRef([]);

  useFrame(() => {
    const slot = view.slot[4];
    const show = visibility(4);
    root.current.visible = show > 0.01;
    if (!root.current.visible) return;

    const u = Math.min(slot.w, slot.h) * 1.04;
    const enter = clamp((view.t - 3.15) / 0.85);
    const exit = smooth(clamp((view.t - 4.1) / 0.75));
    // Keeps assembling slightly as you pass.
    const drift = view.local[4] - 0.5;

    pieces.current.forEach((object, i) => {
      const [x, y, z] = PIECES[i].at;
      const e = smooth(enter * 1.6 - i * 0.11);
      const away = 1 - e + exit;
      const side = i % 2 ? 1 : -1;
      object.position.set(
        slot.x +
          u * (x + side * away * 0.7 + view.mouse.x * (0.025 + z * 0.045)),
        slot.y +
          u *
            (y +
              away * (i - 2.5) * 0.18 +
              view.mouse.y * (0.02 + z * 0.035) +
              drift * z * 0.12),
        z - (1 - e) * 5 + exit * 2.5,
      );
      object.rotation.set(
        away * side * 1.3 - view.mouse.y * 0.2,
        away * 2.4 * side + view.mouse.x * 0.3 + drift * 0.35,
        away * side * 0.5,
      );
      object.scale.setScalar(u);
      setOpacity(object, clamp(e * show * 1.3));
    });
  });

  return (
    <group ref={root}>
      {PIECES.map((piece, i) => (
        <Piece
          key={i}
          piece={piece}
          innerRef={(g) => (pieces.current[i] = g)}
        />
      ))}
    </group>
  );
}

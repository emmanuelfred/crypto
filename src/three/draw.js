// All interface artwork is painted on canvases, so it stays sharp and can be
// redrawn as the visitor scrolls.
import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

export const MINT = "#99E39E";
export const RED = "#E8714F";

export function useCanvasTexture(width, height, paint) {
  const surface = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    let last;
    // Repaints only when "key" changes.
    const redraw = (key, painter) => {
      if (key === last) return;
      last = key;
      context.clearRect(0, 0, width, height);
      painter(context, width, height);
      texture.needsUpdate = true;
    };
    return { texture, redraw };
  }, [width, height]);

  useEffect(() => {
    if (paint) surface.redraw("static", paint);
    return () => surface.texture.dispose();
  }, [surface, paint]);

  return surface;
}

export function box(c, x, y, w, h, r, fill, stroke) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 2;
    c.stroke();
  }
}

export function text(c, value, x, y, size, color = "#fff", options = {}) {
  const { weight = 500, align = "left" } = options;
  c.font = `${weight} ${size}px "DM Sans Variable", sans-serif`;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(value, x, y);
}

export function circle(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

// The four-point star used in the text logo.
export function star(c, x, y, r, color) {
  const k = r * 0.14;
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x + k, y - k, x + r, y);
  c.quadraticCurveTo(x + k, y + k, x, y + r);
  c.quadraticCurveTo(x - k, y + k, x - r, y);
  c.quadraticCurveTo(x - k, y - k, x, y - r);
  c.fillStyle = color;
  c.fill();
}

// Currency marks are drawn as shapes or common letters so they never depend on
// the visitor having a particular font.
export function symbol(c, kind, x, y, size, color) {
  c.save();
  c.translate(x, y);
  c.fillStyle = color;
  c.strokeStyle = color;
  if (kind === "eth") {
    const s = size / 2;
    [
      [0, -s, s * 0.62, 0.02 * s, 0, s * 0.34, -s * 0.62, 0.02 * s],
      [0, s * 0.5, s * 0.62, s * 0.18, 0, s, -s * 0.62, s * 0.18],
    ].forEach((p) => {
      c.beginPath();
      c.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.fill();
    });
  } else if (kind === "sol") {
    const s = size / 2;
    [-0.55, 0, 0.55].forEach((row, i) => {
      const skew = i === 1 ? -0.22 : 0.22;
      c.beginPath();
      c.moveTo(-s * 0.7 + skew * s, row * s - s * 0.17);
      c.lineTo(s * 0.7 + skew * s, row * s - s * 0.17);
      c.lineTo(s * 0.7 - skew * s, row * s + s * 0.17);
      c.lineTo(-s * 0.7 - skew * s, row * s + s * 0.17);
      c.fill();
    });
  } else {
    const letter = { btc: "B", ltc: "Ł", doge: "Ð" }[kind] ?? kind;
    text(c, letter, 0, size * 0.04, size, color, {
      weight: 800,
      align: "center",
    });
    if (kind === "btc") {
      [-0.17, 0.05].forEach((dx) => {
        c.fillRect(dx * size, -size * 0.5, size * 0.09, size * 0.16);
        c.fillRect(dx * size, size * 0.36, size * 0.09, size * 0.16);
      });
    }
  }
  c.restore();
}

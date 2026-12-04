import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  CanvasTexture,
  CylinderGeometry,
  SRGBColorSpace,
  Vector3,
} from "three";
import { clamp, damp, lerp, smooth, view } from "./director";
import { circle, symbol } from "./draw";
import { TERRAIN_HEIGHT, priceLine, terrain, terrainScale } from "./shapes";

const KINDS = [
  ["btc", "#f7a51c", "#a85f08"],
  ["eth", "#9aa8e8", "#3d4a82"],
  ["ltc", "#cfd5dc", "#6a737e"],
  ["doge", "#f0cc62", "#97761c"],
  ["sol", "#3fd9d0", "#0f6f74"],
  ["btc", "#99e39e", "#35794c"],
];

const TAU = Math.PI * 2;
// Repeatable "random" numbers so every visit looks the same.
const noise = (i, k) => {
  const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5453;
  return v - Math.floor(v);
};

function face([kind, light, dark]) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d");
  const gradient = c.createLinearGradient(20, 20, 236, 236);
  gradient.addColorStop(0, light);
  gradient.addColorStop(1, dark);
  circle(c, 128, 128, 128, light);
  circle(c, 128, 128, 108, gradient);
  c.strokeStyle = "rgba(255,255,255,0.55)";
  c.lineWidth = 4;
  c.setLineDash([5, 9]);
  c.beginPath();
  c.arc(128, 128, 92, 0, TAU);
  c.stroke();
  symbol(c, kind, 128, 128, 116, "#fff");
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  // Cylinder caps are mapped a quarter turn round.
  texture.center.set(0.5, 0.5);
  texture.rotation = Math.PI / 2;
  return texture;
}

// One formation per chapter. Each returns [x, y, z, size, rx, ry, rz].
const formations = [
  // hero: a tilted orbit that passes behind the top and in front of the base
  (i, n, slot, p, u) => {
    const angle = (i / n) * TAU + p * 3.2 + view.intro * 2;
    return [
      slot.x + Math.cos(angle) * u * 0.54,
      slot.y - Math.sin(angle) * u * 0.34 + ((i % 3) - 1) * u * 0.07,
      Math.sin(angle) * 1.5,
      u * (0.032 + noise(i, 1) * 0.028) * view.intro,
      angle * 0.8 + i,
      angle + i * 0.7,
      0.3,
    ];
  },
  // work: riding the price lines
  (i, n, slot, p) => {
    const line = i % 4;
    const u =
      (Math.floor(i / 4) / Math.ceil(n / 4) + p * 0.9 + line * 0.07) % 1;
    const edge = Math.min(1, Math.sin(u * Math.PI) * 3);
    return [
      slot.x + (u - 0.5) * slot.w * 1.1,
      slot.y + priceLine(line, u) * slot.h,
      -0.35,
      slot.h * 0.032 * edge,
      0.25,
      u * 14 + i,
      0,
    ];
  },
  // timeline: concentric orbits
  (i, n, slot, p, u) => {
    const ring = i % 3;
    const radius = u * (0.37 + ring * 0.095);
    const angle =
      i * 2.4 + p * Math.PI * (ring === 1 ? -2.2 : 1.6 + ring * 0.3);
    return [
      slot.x + Math.cos(angle) * radius,
      slot.y + Math.sin(angle) * radius,
      -0.7,
      u * (0.027 + noise(i, 2) * 0.017),
      Math.sin(angle) * 0.6,
      angle * 2,
      0,
    ];
  },
  // platform: a ring circling the banner
  (i, n, slot, p) => {
    const angle = (i / n) * TAU + p * 4;
    return [
      slot.x + Math.cos(angle) * slot.w * 0.52,
      slot.y + Math.sin(angle) * slot.h * 0.82,
      Math.sin(angle) * 1.2 - 0.4,
      Math.min(slot.h, slot.w * 0.3) * (0.09 + noise(i, 3) * 0.05),
      angle,
      angle * 1.5,
      0.2,
    ];
  },
  // portfolio: a loose cloud behind the cards
  (i, n, slot, p, u) => {
    const angle = noise(i, 4) * TAU + p * 1.4;
    const radius = u * (0.32 + noise(i, 5) * 0.3);
    return [
      slot.x + Math.cos(angle) * radius,
      slot.y + Math.sin(angle) * radius * 0.95,
      -1.8 + noise(i, 6) * 1.2,
      u * (0.03 + noise(i, 7) * 0.035),
      angle * 2,
      angle * 3 + i,
      angle,
    ];
  },
  // upgrade: a climbing trail
  (i, n, slot, p, u) => {
    const k = i / (n - 1);
    const grow = smooth(p * 1.3);
    return [
      slot.x + (k - 0.5) * slot.w * 1.12,
      slot.y - slot.h * 0.47 + Math.pow(k, 3) * slot.h * (0.1 + 0.88 * grow),
      -0.5 + k * 0.8,
      u * (0.022 + k * 0.035),
      0.2,
      p * 9 + i * 0.5,
      0,
    ];
  },
  // perks: beads resting on the market line
  (i, n, slot, p) => {
    const k = (i + 0.5) / n;
    const fall = 1 - smooth(clamp(view.t - 5) * 1.8 - k * 0.8);
    return [
      slot.x + (k - 0.5) * slot.w * 0.96,
      slot.y -
        slot.h * 0.5 +
        terrain(k) * terrainScale(slot) * TERRAIN_HEIGHT +
        terrainScale(slot) * 0.04 +
        fall * 5,
      0.1,
      terrainScale(slot) * 0.032,
      fall * 6,
      fall * 9 + k * 2 + p * 3,
      0,
    ];
  },
];

export default function Coins() {
  const { camera, size } = useThree();
  const count = size.width < 768 ? 12 : 20;
  const meshes = useRef([]);
  const physics = useRef([]);
  const clicks = useRef(view.clicks);
  const projected = useMemo(() => new Vector3(), []);

  const { geometry, materials, textures } = useMemo(() => {
    const geometry = new CylinderGeometry(1, 1, 0.2, 48);
    geometry.rotateX(Math.PI / 2); // faces look at the camera
    const textures = KINDS.map(face);
    const materials = KINDS.map(([, light], i) => [
      { color: light, metalness: 0.95, roughness: 0.25 },
      { map: textures[i], metalness: 0.55, roughness: 0.34 },
      { map: textures[i], metalness: 0.55, roughness: 0.34 },
    ]);
    return { geometry, materials, textures };
  }, []);

  useEffect(
    () => () => {
      geometry.dispose();
      textures.forEach((texture) => texture.dispose());
    },
    [geometry, textures],
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const from = Math.min(5, Math.floor(view.t));
    const mix = smooth(view.t - from);
    const clicked = clicks.current !== view.clicks;
    clicks.current = view.clicks;

    for (let i = 0; i < count; i++) {
      const mesh = meshes.current[i];
      if (!mesh) continue;
      // Coins leave one after another, so formations pour into each other.
      const m = smooth(clamp(mix * 1.5 - (i / count) * 0.5));
      const read = (chapter) => {
        const slot = view.slot[chapter];
        return formations[chapter](
          i,
          count,
          slot,
          view.local[chapter],
          Math.min(slot.w, slot.h),
        );
      };
      const a = read(from);
      const b = read(from + 1);
      const target = a.map((value, k) => lerp(value, b[k], m));
      const arc = Math.sin(m * Math.PI);
      target[0] += arc * (noise(i, 8) - 0.5) * 2.4;
      target[2] += arc * (0.2 + noise(i, 9) * 1.5);
      target[5] += m * TAU;

      const body = (physics.current[i] ??= {
        pose: [...target],
        push: [0, 0],
        spin: 0,
        turn: 0,
      });
      target.forEach((value, k) => {
        body.pose[k] = view.calm
          ? value
          : damp(body.pose[k], value, 6 + noise(i, 10) * 4, dt);
      });
      const [x, y, z, s, rx, ry, rz] = body.pose;

      // The mouse shoves nearby coins aside; a click sends them spinning.
      projected.set(x, y, z).project(camera);
      const dx = ((projected.x + 1) / 2) * size.width - view.pointer.px;
      const dy = ((1 - projected.y) / 2) * size.height - view.pointer.py;
      const distance = Math.hypot(dx, dy);
      const near = view.calm ? 0 : clamp(1 - distance / 170);
      body.push[0] = damp(
        body.push[0],
        (dx / (distance || 1)) * near * 0.65,
        5,
        dt,
      );
      body.push[1] = damp(
        body.push[1],
        (-dy / (distance || 1)) * near * 0.65,
        5,
        dt,
      );
      body.spin += near * dt * 14;
      if (clicked && distance < 110) body.spin += 18;
      body.turn += body.spin * dt;
      body.spin = damp(body.spin, 0, 2, dt);
      if (body.spin < 0.4) {
        // settle with a face toward the viewer
        body.turn = damp(body.turn, Math.round(body.turn / TAU) * TAU, 3, dt);
      }

      const float = view.calm
        ? 0
        : Math.sin(clock.elapsedTime * 0.8 + i * 1.7) * 0.03;
      mesh.position.set(
        x + body.push[0],
        y + body.push[1] + float,
        z + near * 0.4,
      );
      mesh.scale.setScalar(Math.max(0.0001, s * (1 + near * 0.25)));
      mesh.rotation.set(
        rx + view.mouse.y * 0.3,
        ry + body.turn + view.mouse.x * 0.5,
        rz,
      );
    }
  });

  return Array.from({ length: count }, (_, i) => (
    <mesh
      key={i}
      ref={(mesh) => (meshes.current[i] = mesh)}
      geometry={geometry}
    >
      {materials[i % KINDS.length].map((props, k) => (
        <meshStandardMaterial key={k} attach={`material-${k}`} {...props} />
      ))}
    </mesh>
  ));
}

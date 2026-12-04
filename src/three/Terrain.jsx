import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  TubeGeometry,
  Vector3,
} from "three";
import { clamp, view, visibility } from "./director";
import { TERRAIN_HEIGHT, terrain, terrainScale } from "./shapes";

const STEPS = 160;

// The market line along the bottom of the last card, drawn by scrolling.
export default function Terrain() {
  const root = useRef();
  const fill = useRef();
  const line = useRef();

  const geometry = useMemo(() => {
    const points = [];
    const positions = [];
    const colors = [];
    const indices = [];
    for (let i = 0; i <= STEPS; i++) {
      const u = i / STEPS;
      const x = u - 0.5;
      const y = terrain(u) * TERRAIN_HEIGHT;
      points.push(new Vector3(x, y, 0));
      positions.push(x, y, 0, x, 0, 0);
      colors.push(0.32, 0.77, 0.34, 0.34, 0.32, 0.77, 0.34, 0);
      if (i < STEPS) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const area = new BufferGeometry();
    area.setAttribute("position", new Float32BufferAttribute(positions, 3));
    area.setAttribute("color", new Float32BufferAttribute(colors, 4));
    area.setIndex(indices);
    const edge = new TubeGeometry(
      new CatmullRomCurve3(points, false, "catmullrom", 0.05),
      320,
      0.0022,
      6,
    );
    return { area, edge };
  }, []);

  useEffect(
    () => () => {
      geometry.area.dispose();
      geometry.edge.dispose();
    },
    [geometry],
  );

  useFrame(() => {
    const slot = view.slot[6];
    const show = visibility(6);
    root.current.visible = show > 0.01;
    if (!root.current.visible) return;

    const drawn = clamp((view.t - 5.15) / 0.85);
    root.current.position.set(slot.x, slot.y - slot.h / 2, -0.2);
    root.current.scale.set(slot.w * 0.995, terrainScale(slot), 1);
    geometry.area.setDrawRange(0, Math.floor(STEPS * drawn) * 6);
    geometry.edge.setDrawRange(0, Math.floor(320 * drawn) * 36);
    fill.current.opacity = show;
    line.current.opacity = show;
  });

  return (
    <group ref={root}>
      <mesh geometry={geometry.area}>
        <meshBasicMaterial
          ref={fill}
          vertexColors
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={geometry.edge}>
        <meshBasicMaterial
          ref={line}
          color="#99E39E"
          transparent
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

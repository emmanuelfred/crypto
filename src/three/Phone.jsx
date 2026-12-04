import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ExtrudeGeometry, Shape, ShapeGeometry } from "three";
import { clamp, damp, lerp, smooth, view } from "./director";
import { useCanvasTexture } from "./draw";
import { SCREEN, paintScreen } from "./screens";

const WIDTH = 1;
const HEIGHT = 2.08;

function roundedRect(w, h, r) {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// Where the phone should be while each chapter is on screen.
function pose(chapter) {
  const slot = view.slot[chapter];
  const fit = Math.min((slot.h * 0.86) / HEIGHT, slot.w * 0.6);
  if (chapter === 0) {
    const p = view.local[0];
    return [slot.x, slot.y, 0, fit, 0.04, -0.42 + p * 0.5, 0.09 - p * 0.09];
  }
  if (chapter === 1) {
    return [
      slot.x + slot.w * 0.37,
      slot.y,
      -1.9,
      fit * 0.9,
      0.02,
      -0.65,
      -0.08,
    ];
  }
  if (chapter === 2) {
    const p = view.local[2];
    const sway = Math.sin(p * Math.PI * 4) * 0.42;
    // The extra full turn happens on the way in.
    return [slot.x, slot.y, 0, fit * 1.06, 0.03, Math.PI * 2 + sway, 0];
  }
  const target = view.slot[3];
  return [target.x, target.y, -3, 0.001, 0.5, Math.PI * 4, 0.6];
}

export default function Phone() {
  const group = useRef();
  const state = useRef(null);
  const screen = useCanvasTexture(SCREEN.width, SCREEN.height);

  const geometry = useMemo(() => {
    const body = new ExtrudeGeometry(roundedRect(WIDTH, HEIGHT, 0.17), {
      depth: 0.08,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 4,
      curveSegments: 16,
    });
    body.translate(0, 0, -0.04);
    const glass = new ShapeGeometry(roundedRect(0.985, 2.065, 0.165), 16);
    const bump = new ExtrudeGeometry(roundedRect(0.4, 0.4, 0.1), {
      depth: 0.025,
      bevelThickness: 0.008,
      bevelSize: 0.008,
    });
    // The four-point star used in the text logo.
    const mark = new Shape();
    mark.moveTo(0, 0.15);
    mark.quadraticCurveTo(0.02, 0.02, 0.15, 0);
    mark.quadraticCurveTo(0.02, -0.02, 0, -0.15);
    mark.quadraticCurveTo(-0.02, -0.02, -0.15, 0);
    mark.quadraticCurveTo(-0.02, 0.02, 0, 0.15);
    const star = new ShapeGeometry(mark, 12);
    return { body, glass, bump, star };
  }, []);

  useFrame(({ clock }, delta) => {
    const t = Math.min(view.t, 3);
    const from = Math.min(2, Math.floor(t));
    const mix = smooth(t - from);
    const a = pose(from);
    const b = pose(from + 1);
    const target = a.map((value, i) => lerp(value, b[i], mix));
    // Shrinks a little mid-flight so the text stays readable.
    target[3] *= 1 - Math.sin(mix * Math.PI) * 0.22;
    // Gone before the plan cards arrive.
    if (t > 2) target[3] *= Math.max(0.001, 1 - smooth((t - 2) / 0.22));

    const dt = Math.min(delta, 0.1);
    const current = (state.current ??= [...target]);
    target.forEach((value, i) => {
      current[i] = view.calm ? value : damp(current[i], value, 9, dt);
    });

    const intro = 1 - Math.pow(1 - view.intro, 3);
    const float = view.calm ? 0 : Math.sin(clock.elapsedTime * 0.9) * 0.025;
    const [x, y, z, s, rx, ry, rz] = current;
    const object = group.current;
    object.visible = s > 0.02;
    object.position.set(x, y + float - (1 - intro) * 3, z);
    object.scale.setScalar(s * (0.7 + 0.3 * intro));
    object.rotation.set(
      rx - view.mouse.y * 0.22 + view.drag.y,
      ry + view.mouse.x * 0.38 + view.drag.x - (1 - intro) * 2.4,
      rz,
    );

    const data = {
      t: view.t,
      hero: clamp(view.local[0] * 0.8 + view.intro * 0.2),
      timeline: view.local[2],
    };
    screen.redraw(
      [data.t, data.hero, data.timeline].map((v) => Math.round(v * 120)).join(),
      (c) => paintScreen(c, data),
    );
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry.body}>
        <meshStandardMaterial color="#6b7482" metalness={1} roughness={0.28} />
      </mesh>
      <mesh geometry={geometry.glass} position-z={0.067}>
        <meshStandardMaterial
          color="#030406"
          metalness={0.4}
          roughness={0.15}
        />
      </mesh>
      <mesh position-z={0.069}>
        <planeGeometry args={[0.93, (0.93 * SCREEN.height) / SCREEN.width]} />
        <meshBasicMaterial
          map={screen.texture}
          transparent
          alphaTest={0.5}
          toneMapped={false}
        />
      </mesh>
      {/* back */}
      <mesh geometry={geometry.glass} position-z={-0.067} rotation-y={Math.PI}>
        <meshStandardMaterial
          color="#121a24"
          metalness={0.7}
          roughness={0.35}
        />
      </mesh>
      <group position={[0.22, 0.7, -0.07]} rotation-y={Math.PI}>
        <mesh geometry={geometry.bump}>
          <meshStandardMaterial
            color="#1c2530"
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>
        {[
          [-0.08, 0.08],
          [0.08, -0.08],
          [-0.08, -0.08],
        ].map(([x, y]) => (
          <mesh
            key={`${x}${y}`}
            position={[x, y, 0.045]}
            rotation-x={Math.PI / 2}
          >
            <cylinderGeometry args={[0.062, 0.062, 0.03, 32]} />
            <meshStandardMaterial
              color="#05070a"
              metalness={1}
              roughness={0.1}
            />
          </mesh>
        ))}
      </group>
      <mesh
        geometry={geometry.star}
        position={[0, -0.1, -0.07]}
        rotation-y={Math.PI}
      >
        <meshStandardMaterial color="#99E39E" metalness={0.6} roughness={0.3} />
      </mesh>
      {[
        [-0.53, 0.45, 0.2],
        [-0.53, 0.18, 0.2],
        [0.53, 0.35, 0.32],
      ].map(([x, y, h]) => (
        <mesh key={`${x}${y}`} position={[x, y, 0]}>
          <boxGeometry args={[0.025, h, 0.05]} />
          <meshStandardMaterial color="#6b7482" metalness={1} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

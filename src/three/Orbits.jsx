import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { damp, smooth, view, visibility } from "./director";

// Directions of the four step labels around the phone.
const ANGLES = [Math.PI * 0.84, Math.PI * 0.16, Math.PI * 1.16, Math.PI * 1.84];

export default function Orbits() {
  const root = useRef();
  const rings = useRef([]);
  const marker = useRef();
  const angle = useRef(ANGLES[0]);

  useFrame((_, delta) => {
    const slot = view.slot[2];
    const show = visibility(2);
    const group = root.current;
    group.visible = show > 0.01;
    if (!group.visible) return;

    const u = Math.min(slot.w, slot.h);
    group.position.set(slot.x, slot.y, -0.8);
    group.scale.setScalar(u);
    group.rotation.set(-view.mouse.y * 0.2, view.mouse.x * 0.25, 0);

    rings.current.forEach((ring, i) => {
      const grow = smooth(show * 1.6 - i * 0.25);
      ring.scale.setScalar(0.4 + 0.6 * grow);
      ring.material.opacity = grow * (0.4 - i * 0.09);
      ring.rotation.x = Math.sin(view.local[2] * Math.PI * 2 + i) * 0.22;
    });

    const step = Math.min(3, Math.floor(view.local[2] * 4));
    angle.current = damp(angle.current, ANGLES[step], 5, Math.min(delta, 0.1));
    marker.current.position.set(
      Math.cos(angle.current) * 0.39,
      Math.sin(angle.current) * 0.39,
      0.05,
    );
    marker.current.scale.setScalar(show);
  });

  return (
    <group ref={root}>
      {[0.39, 0.48, 0.57].map((radius, i) => (
        <mesh key={radius} ref={(m) => (rings.current[i] = m)}>
          <torusGeometry args={[radius, 0.0025, 8, 160]} />
          <meshBasicMaterial color="#99E39E" transparent toneMapped={false} />
        </mesh>
      ))}
      <group ref={marker}>
        <mesh>
          <sphereGeometry args={[0.017, 24, 24]} />
          <meshBasicMaterial color="#dfffe1" toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.04, 24, 24]} />
          <meshBasicMaterial
            color="#99E39E"
            transparent
            opacity={0.25}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

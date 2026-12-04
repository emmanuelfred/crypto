import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CAMERA_DISTANCE, FOV, listen, update, view } from "./director";
import Phone from "./Phone";
import Coins from "./Coins";
import HeroCards from "./HeroCards";
import WorkPanel from "./WorkPanel";
import Orbits from "./Orbits";
import PortfolioCards from "./PortfolioCards";
import UpgradeCharts from "./UpgradeCharts";
import Terrain from "./Terrain";

// Reads the page before anything else moves (negative priority runs first).
function Director() {
  useEffect(() => listen(), []);
  useFrame((_, delta) => update(delta), -1);
  return null;
}

function Lighting() {
  const { gl, scene } = useThree();
  const glow = useRef();

  // Soft studio reflections, generated locally so nothing is downloaded.
  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.55;
    return () => {
      scene.environment = null;
      target.dispose();
      generator.dispose();
    };
  }, [gl, scene]);

  // A light that follows the mouse across the metal.
  useFrame(({ viewport }) => {
    glow.current.position.set(
      (view.mouse.x * viewport.width) / 2,
      (view.mouse.y * viewport.height) / 2,
      2.5,
    );
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 5, 6]} intensity={1.6} />
      <directionalLight
        position={[-6, -1, 2]}
        intensity={1.4}
        color="#1DC8CD"
      />
      <pointLight ref={glow} intensity={9} distance={9} color="#99E39E" />
    </>
  );
}

export default function Stage() {
  const [ready, setReady] = useState(false);

  // Canvas text needs the web font before the first paint.
  useEffect(() => {
    Promise.all(
      [400, 500, 600, 700, 800].map((weight) =>
        document.fonts.load(`${weight} 32px "DM Sans Variable"`, "ABŁÐ$"),
      ),
    ).finally(() => setReady(true));
  }, []);

  if (!ready) return null;

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, CAMERA_DISTANCE], fov: FOV }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      <Director />
      <Lighting />
      <Phone />
      <Coins />
      <HeroCards />
      <WorkPanel />
      <Orbits />
      <PortfolioCards />
      <UpgradeCharts />
      <Terrain />
    </Canvas>
  );
}

import { useCallback, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { clamp, smooth, view } from "./director";
import { MINT, box, circle, star, text, useCanvasTexture } from "./draw";
import { SITE } from "@/config/site";
import UiPlane, { setOpacity } from "./UiPlane";

const plan = SITE.plans.find((item) => item.featured) ?? SITE.plans[0];

export default function HeroCards() {
  const card = useRef();
  const ring = useRef();

  const paintCard = useCallback((c, w, h) => {
    box(
      c,
      2,
      2,
      w - 4,
      h - 4,
      30,
      "rgba(120,128,138,0.55)",
      "rgba(255,255,255,0.35)",
    );
    c.fillStyle = "rgba(190,170,120,0.75)";
    c.fillRect(4, 42, w - 8, 56);
    circle(c, 66, 148, 28, MINT);
    star(c, 66, 148, 20, "#000510");
    text(c, SITE.name, w - 38, 148, 30, "#fff", {
      align: "right",
      weight: 700,
    });
    text(c, `${plan.name} plan`, 38, 222, 38, "#fff", { weight: 400 });
    text(c, `${plan.days} days`, 38, 285, 24, "#e6e9ee");
    text(c, `Cap ${plan.profitCapPercent}%`, w - 38, 285, 24, "#fff", {
      align: "right",
    });
  }, []);
  const cardTexture = useCanvasTexture(520, 320, paintCard);
  const gauge = useCanvasTexture(260, 280);

  useFrame(({ clock }) => {
    const slot = view.slot[0];
    const u = Math.min(slot.w, slot.h);
    const leave = smooth(clamp(view.t * 1.6));
    const intro = smooth(clamp(view.intro * 1.6 - 0.6));
    const float = view.calm ? 0 : Math.sin(clock.elapsedTime) * 0.03;
    const opacity = intro * (1 - leave);

    card.current.position.set(
      slot.x - u * (0.31 + leave * 0.5) + view.mouse.x * 0.28,
      slot.y - u * 0.2 + float + view.mouse.y * 0.18 + leave * u * 0.2,
      1.1 + leave * 2 - (1 - intro) * 2,
    );
    card.current.rotation.set(
      -view.mouse.y * 0.3,
      0.3 + view.mouse.x * 0.3 - leave * 2,
      0.06,
    );
    card.current.scale.setScalar(u * 0.38);
    setOpacity(card.current, opacity);

    ring.current.position.set(
      slot.x + u * (0.27 + leave * 0.5) + view.mouse.x * 0.4,
      slot.y + u * 0.27 - float + view.mouse.y * 0.25,
      0.9 + leave * 2,
    );
    ring.current.rotation.set(
      -view.mouse.y * 0.2,
      -0.25 + view.mouse.x * 0.35 + leave * 2,
      -0.04,
    );
    ring.current.scale.setScalar(u * 0.17);
    setOpacity(ring.current, opacity);

    const p = clamp(view.intro * 0.45 + view.local[0] * 0.55);
    gauge.redraw(Math.round(p * 100), (c, w, h) => {
      box(
        c,
        2,
        2,
        w - 4,
        h - 4,
        26,
        "rgba(60,68,80,0.72)",
        "rgba(255,255,255,0.22)",
      );
      c.lineWidth = 24;
      c.lineCap = "round";
      c.strokeStyle = "rgba(255,255,255,0.16)";
      c.beginPath();
      c.arc(130, 140, 76, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = MINT;
      c.beginPath();
      c.arc(130, 140, 76, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p + 0.01);
      c.stroke();
      text(c, "AI", 130, 128, 44, "#fff", {
        align: "center",
        weight: 700,
      });
      text(c, "Auto trade", 130, 166, 20, "#c3cad6", { align: "center" });
    });
  });

  return (
    <>
      <group ref={card}>
        <UiPlane texture={cardTexture.texture} width={1} height={320 / 520} />
      </group>
      <group ref={ring}>
        <UiPlane texture={gauge.texture} width={1} height={280 / 260} />
      </group>
    </>
  );
}

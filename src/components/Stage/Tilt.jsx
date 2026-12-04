import { motion, useMotionValue, useSpring } from "framer-motion";

// Tilts its content toward the mouse.
export default function Tilt({ children, className, strength = 14 }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 200, damping: 18 });
  const rotateY = useSpring(y, { stiffness: 200, damping: 18 });

  const move = (event) => {
    if (event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set(((event.clientY - box.top) / box.height - 0.5) * -strength);
    y.set(((event.clientX - box.left) / box.width - 0.5) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 700 }}
      onPointerMove={move}
      onPointerLeave={reset}
    >
      {children}
    </motion.div>
  );
}

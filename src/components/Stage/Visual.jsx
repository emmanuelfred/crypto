import { asset } from "@/utils/asset";
import { slotRef } from "./registry";
import { useWebGL } from "./webgl";

// Reserves room in the layout for a 3D visual. Browsers without WebGL get the
// still image instead.
export default function Visual({ name, fallback, label, className = "" }) {
  const webgl = useWebGL();

  return (
    <div
      ref={slotRef(name)}
      data-slot={name}
      role="img"
      aria-label={label}
      className={`touch-pan-y select-none ${className}`}
    >
      {!webgl && fallback && (
        <img
          src={asset(fallback)}
          alt=""
          className="h-full w-full object-contain"
        />
      )}
    </div>
  );
}

import { forwardRef } from "react";
import { DoubleSide } from "three";

// A flat piece of interface floating in 3D.
const UiPlane = forwardRef(function UiPlane(
  { texture, width, height, ...props },
  ref,
) {
  return (
    <mesh ref={ref} {...props}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        toneMapped={false}
        side={DoubleSide}
      />
    </mesh>
  );
});

export default UiPlane;

export function setOpacity(object, opacity) {
  object.visible = opacity > 0.01;
  object.traverse((child) => {
    if (child.material) child.material.opacity = opacity;
  });
}

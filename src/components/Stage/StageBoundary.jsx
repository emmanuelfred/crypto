import { Component, lazy, Suspense } from "react";
import { disableWebGL, useWebGL } from "./webgl";

// Loaded on demand so the text appears before the 3D library has downloaded.
const Stage = lazy(() => import("@/three/Stage"));

class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error("3D stage failed, showing still images instead.", error);
    disableWebGL();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function StageBoundary() {
  const webgl = useWebGL();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 bg-darkmode"
    >
      {webgl && (
        <ErrorBoundary>
          <Suspense fallback={null}>
            <Stage />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}

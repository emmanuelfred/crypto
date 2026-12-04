import { useSyncExternalStore } from "react";

function detect() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

let supported = detect();
const listeners = new Set();

export function disableWebGL() {
  supported = false;
  listeners.forEach((listener) => listener());
}

export const useWebGL = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => supported,
  );

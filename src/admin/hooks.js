import { useEffect, useState } from "react";
import { api } from "@/services/api";

// Loads one admin endpoint. Pass a new `path` to load again.
export function useAdminData(path) {
  const [state, setState] = useState({ data: null, error: "", loading: true });
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: "" }));
    api(path)
      .then((data) => live && setState({ data, error: "", loading: false }))
      .catch(
        (error) =>
          live &&
          setState({ data: null, error: error.message, loading: false }),
      );
    return () => {
      live = false;
    };
  }, [path]);
  return state;
}

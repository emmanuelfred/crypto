import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { api } from "@/services/api";

const Wallet = createContext(null);

// Balance, plans, activity and withdrawals, all from the server.
export function WalletProvider({ children }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const refresh = useCallback(
    () =>
      api("/wallet")
        .then((d) => {
          // How far this device's clock is from the server's, so live profit is right.
          setData({ ...d, clockOffset: d.serverNow - Date.now() });
          setError("");
          return d;
        })
        .catch((e) => setError(e.message)),
    [],
  );
  useEffect(() => {
    refresh();
  }, [refresh]);

  // While a bot runs, ask the server for its new moves every few seconds.
  const botRunning = Boolean(
    data?.runs.some((r) => r.kind === "bot" && r.status === "active"),
  );
  useEffect(() => {
    if (!botRunning) return undefined;
    const id = setInterval(refresh, 8000);
    return () => clearInterval(id);
  }, [botRunning, refresh]);

  const value = useMemo(
    () => ({ data, error, refresh }),
    [data, error, refresh],
  );
  return <Wallet.Provider value={value}>{children}</Wallet.Provider>;
}

export const useWallet = () => useContext(Wallet);

// The current server time, updated every second (for live profit counters).
export function useNow() {
  const { data } = useWallet();
  const offset = data?.clockOffset ?? 0;
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);
  void tick;
  return Date.now() + offset;
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { SITE } from "@/config/site";
import { publicCall } from "@/services/api";

const Plans = createContext({ plans: SITE.plans, reload: () => {} });

// The plans come from the server (set in the admin portal). If the server
// cannot be reached, the examples in config/site.js are shown instead.
export function PlansProvider({ children }) {
  const [plans, setPlans] = useState(SITE.plans);
  const reload = useCallback(
    () =>
      publicCall("/plans", undefined, "GET")
        .then((r) => r.plans?.length && setPlans(r.plans))
        .catch(() => {}),
    [],
  );
  useEffect(() => {
    reload();
  }, [reload]);
  return <Plans.Provider value={{ plans, reload }}>{children}</Plans.Provider>;
}

export const usePlans = () => useContext(Plans);

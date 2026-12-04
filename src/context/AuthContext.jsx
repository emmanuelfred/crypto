import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  authCall,
  publicCall,
  refreshSession,
  setAccessToken,
} from "@/services/api";

const Auth = createContext(null);

// status: "loading" while we check for a saved session, then "in" or "out".
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const signedInHere = useRef(false); // a sign in happened after the page opened

  const set = useCallback((next) => {
    setUser(next);
    setStatus(next ? "in" : "out");
  }, []);

  // Pick up the session when the site opens.
  useEffect(() => {
    let live = true;
    refreshSession()
      .then((u) => live && !signedInHere.current && set(u))
      .catch(() => live && !signedInHere.current && set(null));
    return () => {
      live = false;
    };
  }, [set]);

  // Renew the 15-minute access token while the site stays open.
  useEffect(() => {
    if (status !== "in") return undefined;
    const timer = setInterval(
      () => {
        refreshSession()
          .then((u) => !u && set(null))
          .catch(() => {});
      },
      12 * 60 * 1000,
    );
    return () => clearInterval(timer);
  }, [status, set]);

  const value = useMemo(() => {
    const finish = async (promise) => {
      const { user: next } = await promise;
      signedInHere.current = true;
      set(next);
      return next;
    };
    return {
      user,
      status,
      login: (email, password) =>
        finish(authCall("/auth/login", { email, password })),
      // Sign up does not sign in: the email has to be confirmed first.
      register: (data) => authCall("/auth/register", data),
      verifyEmail: (token) => finish(authCall("/auth/verify-email", { token })),
      google: (credential, referral) =>
        finish(authCall("/auth/google", { credential, referral })),
      logout: async () => {
        await publicCall("/auth/logout", {}).catch(() => {});
        setAccessToken(null);
        set(null);
      },
    };
  }, [user, status, set]);

  return <Auth.Provider value={value}>{children}</Auth.Provider>;
}

export const useAuth = () => useContext(Auth);

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
let scriptPromise;

// Loads Google's sign-in script once.
function loadGoogle() {
  scriptPromise ??= new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve(window.google);
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Could not load Google sign in."));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

// "Continue with Google". Google draws the button and gives us an ID token,
// which the server checks. Pass `referral` on the sign-up form.
export default function GoogleButton({ referral, onCredential, text }) {
  const { google } = useAuth();
  const navigate = useNavigate();
  const holder = useRef(null);
  const [problem, setProblem] = useState("");
  const latest = useRef({});
  latest.current = { referral, google, navigate, onCredential };

  useEffect(() => {
    if (!CLIENT_ID) return undefined;
    let live = true;
    loadGoogle()
      .then((g) => {
        if (!live || !holder.current) return;
        g.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: async ({ credential }) => {
            if (latest.current.onCredential) {
              latest.current.onCredential(credential);
              return;
            }
            try {
              await latest.current.google(
                credential,
                latest.current.referral || undefined,
              );
              toast.success("Signed in");
              latest.current.navigate("/dashboard");
            } catch (error) {
              toast.error(error.message);
            }
          },
        });
        const width = Math.min(
          400,
          Math.max(200, holder.current.clientWidth || 320),
        );
        g.accounts.id.renderButton(holder.current, {
          theme: "filled_black",
          size: "large",
          text: text || "continue_with",
          shape: "rectangular",
          width,
        });
      })
      .catch((error) => live && setProblem(error.message));
    return () => {
      live = false;
    };
  }, []);

  if (!CLIENT_ID) {
    return (
      <div>
        <button
          type="button"
          disabled
          className="w-full rounded-lg bg-deepSlate p-3.5 text-white opacity-50"
        >
          Continue with Google
        </button>
        <p className="mt-2 text-14 text-muted/60">
          Google sign in is not set up yet (add VITE_GOOGLE_CLIENT_ID).
        </p>
      </div>
    );
  }
  return (
    <div>
      <div ref={holder} className="flex min-h-[44px] w-full justify-center" />
      {problem && <p className="mt-2 text-14 text-[#f3b49c]">{problem}</p>}
    </div>
  );
}

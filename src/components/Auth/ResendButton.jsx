import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { publicCall } from "@/services/api";

// "Send the confirmation email again", with a 60 second wait between sends.
export default function ResendButton({ email }) {
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const timer = setTimeout(() => setWait((n) => n - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const send = async () => {
    setBusy(true);
    try {
      await publicCall("/auth/resend-verification", { email });
      toast.success("Sent. Check your inbox.");
      setWait(60);
    } catch (error) {
      toast.error(error.message);
    }
    setBusy(false);
  };

  return (
    <button
      type="button"
      onClick={send}
      disabled={busy || wait > 0}
      className="text-primary hover:underline disabled:text-muted/60 disabled:no-underline"
    >
      {wait > 0 ? `Send again in ${wait}s` : "Send the email again"}
    </button>
  );
}

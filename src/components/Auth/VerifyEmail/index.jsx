import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

// The link is single use. React may run the effect twice in development, so
// remember the attempt per token instead of sending it twice.
const attempts = new Map();

const VerifyEmail = () => {
  const token = useSearchParams()[0].get("token");
  const { verifyEmail } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState(token ? "" : "This link is not valid.");

  useEffect(() => {
    if (!token) return undefined;
    let live = true;
    if (!attempts.has(token)) attempts.set(token, verifyEmail(token));
    attempts
      .get(token)
      .then(() => {
        if (!live) return;
        toast.success("Email confirmed. Welcome!");
        navigate("/dashboard", { replace: true });
      })
      .catch((err) => live && setError(err.message));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (error) {
    return (
      <>
        <h2 className="mb-4 text-24 font-medium text-white">
          We could not confirm your email
        </h2>
        <p role="alert" className="mb-6 text-base text-[#f3b49c]">
          {error}
        </p>
        <p className="text-base text-muted">
          If you already confirmed it, you can{" "}
          <Link to="/signin" className="text-primary hover:underline">
            sign in
          </Link>
          . If not, sign in and we will offer to send a new link.
        </p>
      </>
    );
  }
  return <p className="text-base text-muted">Confirming your email…</p>;
};

export default VerifyEmail;

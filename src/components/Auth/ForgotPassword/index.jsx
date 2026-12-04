import { useState } from "react";
import { Link } from "react-router-dom";
import { publicCall } from "@/services/api";
import { Field, SubmitButton } from "../fields";

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    setLoading(true);
    setError("");
    try {
      const r = await publicCall("/auth/forgot-password", { email });
      setSent(r.message);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  if (sent) {
    return (
      <>
        <h2 className="mb-4 text-24 font-medium text-white">
          Check your email
        </h2>
        <p className="mb-6 text-base text-muted">
          {sent} The link works for 1 hour. Check your spam folder too.
        </p>
        <Link to="/signin" className="text-primary hover:underline">
          Back to sign in
        </Link>
      </>
    );
  }
  return (
    <>
      <h2 className="mb-3 text-24 font-medium text-white">
        Forgot your password?
      </h2>
      <p className="mb-8 text-base text-muted">
        Enter your email and we will send you a link to choose a new one.
      </p>
      <form onSubmit={submit} noValidate>
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          error={error}
        />
        <div className="mb-6">
          <SubmitButton loading={loading}>Send reset link</SubmitButton>
        </div>
      </form>
      <Link to="/signin" className="text-primary hover:underline">
        Back to sign in
      </Link>
    </>
  );
};

export default ForgotPassword;

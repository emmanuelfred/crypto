import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import GoogleButton from "../GoogleButton";
import { Divider, Field, SubmitButton } from "../fields";
import ResendButton from "../ResendButton";

const Signin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unconfirmed, setUnconfirmed] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError("");
    setUnconfirmed("");
    try {
      await login(form.get("email"), form.get("password"));
      toast.success("Signed in");
      navigate(from || "/dashboard");
    } catch (err) {
      setError(err.message);
      if (err.code === "EMAIL_NOT_VERIFIED")
        setUnconfirmed(String(form.get("email")).trim());
      setLoading(false);
    }
  };

  return (
    <>
      <h2 className="mb-8 text-24 font-medium text-white">Sign in</h2>
      <GoogleButton />
      <Divider />
      <form onSubmit={submit} noValidate>
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        {error && (
          <p role="alert" className="mb-4 text-left text-14 text-[#f3b49c]">
            {error}
          </p>
        )}
        {unconfirmed && (
          <p className="mb-4 text-left text-14">
            <ResendButton email={unconfirmed} />
          </p>
        )}
        <div className="mb-6">
          <SubmitButton loading={loading}>Sign In</SubmitButton>
        </div>
      </form>
      <Link
        to="/forgot-password"
        className="mb-3 block text-base text-primary hover:underline"
      >
        Forgot password?
      </Link>
      <p className="text-base text-white">
        Not a member yet?{" "}
        <Link to="/signup" className="text-primary hover:underline">
          Sign Up
        </Link>
      </p>
    </>
  );
};

export default Signin;

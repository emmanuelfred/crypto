import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { publicCall } from "@/services/api";
import GoogleButton from "../GoogleButton";
import { Divider, Field, SubmitButton } from "../fields";
import ResendButton from "../ResendButton";

const SignUp = () => {
  const { register } = useAuth();
  const [params] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [referral, setReferral] = useState(params.get("ref") ?? "");
  const [codeState, setCodeState] = useState(""); // "", "ok", "bad"
  const [sentTo, setSentTo] = useState("");

  // Tells the person whether the referral code exists, as they type.
  useEffect(() => {
    const code = referral.trim();
    if (code.length < 6) {
      setCodeState("");
      return undefined;
    }
    let live = true;
    const timer = setTimeout(() => {
      publicCall(
        `/referrals/check/${encodeURIComponent(code)}`,
        undefined,
        "GET",
      )
        .then((r) => live && setCodeState(r.valid ? "ok" : "bad"))
        .catch(() => live && setCodeState(""));
    }, 400);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [referral]);

  const submit = async (event) => {
    event.preventDefault();
    const form = Object.fromEntries(
      new FormData(event.currentTarget).entries(),
    );
    setLoading(true);
    setErrors({});
    try {
      const r = await register({
        ...form,
        referral: referral.trim() || undefined,
      });
      setSentTo(r.email);
      setLoading(false);
    } catch (err) {
      setErrors({
        ...err.fields,
        form: err.fields?.[Object.keys(err.fields)[0]] ? "" : err.message,
      });
      setLoading(false);
    }
  };

  if (sentTo) {
    return (
      <>
        <h2 className="mb-4 text-24 font-medium text-white">
          Check your email
        </h2>
        <p className="mb-2 text-base text-muted">
          We sent a confirmation link to{" "}
          <span className="text-white">{sentTo}</span>. Open it to finish
          creating your account. The link works for 24 hours.
        </p>
        <p className="mb-6 text-base text-muted">
          Not there? Check your spam folder.
        </p>
        <ResendButton email={sentTo} />
      </>
    );
  }

  return (
    <>
      <h2 className="mb-8 text-24 font-medium text-white">
        Create your free account
      </h2>
      <GoogleButton referral={referral.trim()} />
      <Divider />
      <form onSubmit={submit} noValidate>
        <Field
          label="Name"
          name="name"
          autoComplete="name"
          required
          error={errors.name}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          error={errors.email}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          error={errors.password}
          hint="At least 8 characters."
        />
        <Field
          label="Referral code (optional)"
          name="referral"
          value={referral}
          onChange={(e) => setReferral(e.target.value.toUpperCase())}
          autoComplete="off"
          maxLength={12}
          error={
            errors.referral ||
            (codeState === "bad" ? "That code was not found." : "")
          }
          hint={codeState === "ok" ? "Code found." : ""}
        />
        {errors.form && (
          <p role="alert" className="mb-4 text-left text-14 text-[#f3b49c]">
            {errors.form}
          </p>
        )}
        <div className="mb-6">
          <SubmitButton loading={loading}>Sign Up</SubmitButton>
        </div>
      </form>

      <p className="mb-4 text-base text-white">
        Opening an account is free. By creating one you accept the{" "}
        <Link to="/docs#risk" className="text-primary hover:underline">
          risk notice
        </Link>
        .
      </p>
      <p className="text-base text-white">
        Already have an account?
        <Link to="/signin" className="pl-2 text-primary hover:underline">
          Sign In
        </Link>
      </p>
    </>
  );
};

export default SignUp;

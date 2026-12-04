import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { publicCall } from "@/services/api";
import { Field, SubmitButton } from "../fields";

const ResetPassword = () => {
  const token = useSearchParams()[0].get("token");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  if (!token) {
    return (
      <>
        <h2 className="mb-4 text-24 font-medium text-white">
          This link is not valid
        </h2>
        <p className="mb-6 text-base text-muted">
          Open the link from your email again, or ask for a new one.
        </p>
        <Link to="/forgot-password" className="text-primary hover:underline">
          Send a new link
        </Link>
      </>
    );
  }

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("confirm")) {
      setErrors({ confirm: "The passwords do not match." });
      return;
    }
    setLoading(true);
    setErrors({});
    try {
      await publicCall("/auth/reset-password", {
        token,
        password: form.get("password"),
      });
      toast.success("Password changed. Sign in with the new one.");
      navigate("/signin", { replace: true });
    } catch (err) {
      setErrors(err.fields?.password ? err.fields : { form: err.message });
      setLoading(false);
    }
  };

  return (
    <>
      <h2 className="mb-8 text-24 font-medium text-white">
        Choose a new password
      </h2>
      <form onSubmit={submit} noValidate>
        <Field
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          error={errors.password}
          hint="At least 8 characters."
        />
        <Field
          label="Repeat new password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          error={errors.confirm}
        />
        {errors.form && (
          <p role="alert" className="mb-4 text-left text-14 text-[#f3b49c]">
            {errors.form}{" "}
            <Link to="/forgot-password" className="text-primary underline">
              Get a new link
            </Link>
          </p>
        )}
        <div className="mb-6">
          <SubmitButton loading={loading}>Change password</SubmitButton>
        </div>
      </form>
    </>
  );
};

export default ResetPassword;

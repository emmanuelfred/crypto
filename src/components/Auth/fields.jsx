import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Loader from "@/components/Common/Loader";

const box =
  "w-full rounded-md border border-solid bg-transparent px-5 py-3 text-base text-white outline-none transition placeholder:text-grey focus:border-primary";

export function Field({ label, error, hint, type = "text", ...props }) {
  const [shown, setShown] = useState(false);
  const password = type === "password";
  return (
    <div className="mb-[22px] text-left">
      <div className="relative">
        <input
          {...props}
          type={password && shown ? "text" : type}
          aria-label={label}
          placeholder={label}
          aria-invalid={Boolean(error)}
          className={`${box} ${password ? "pr-12" : ""} ${error ? "border-[#f08a63]" : "border-dark_border border-opacity-60"}`}
        />
        {password && (
          <button
            type="button"
            onClick={() => setShown((v) => !v)}
            aria-label={shown ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-primary"
          >
            {shown ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </button>
        )}
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 text-14 text-[#f3b49c]">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-14 text-muted/60">{hint}</p>
      )}
    </div>
  );
}

export function SubmitButton({ loading, children }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex w-full items-center justify-center gap-2 rounded-md border border-primary bg-primary px-5 py-3 text-18 font-medium text-darkmode transition duration-300 hover:bg-transparent hover:text-primary disabled:opacity-60"
    >
      {children}
      {loading && <Loader />}
    </button>
  );
}

export const Divider = () => (
  <span className="z-1 relative my-8 block text-center before:content-[''] before:absolute before:h-px before:w-40% before:bg-dark_border before:bg-opacity-60 before:left-0 before:top-3 after:content-[''] after:absolute after:h-px after:w-40% after:bg-dark_border after:bg-opacity-60 after:top-3 after:right-0">
    <span className="relative z-10 inline-block px-3 text-base text-white">
      OR
    </span>
  </span>
);

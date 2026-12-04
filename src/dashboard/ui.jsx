// Small building blocks shared by the dashboard screens.
export const inputClass =
  "w-full rounded-xl border border-white/15 bg-[#0b0f19] px-4 py-3 text-16 text-white outline-none placeholder:text-muted/40 focus:border-primary";

export function Card({ title, action, className = "", children }) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-white/[0.08] bg-[#121722] p-5 ${className}`}
    >
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-18 font-medium text-white">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Button({ variant = "solid", className = "", ...props }) {
  const look = {
    solid: "bg-primary border-primary text-darkmode hover:bg-primary/85",
    outline: "border-primary/60 text-primary hover:bg-primary/10",
    quiet: "border-white/15 text-white hover:bg-white/5",
  }[variant];
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-14 font-medium disabled:cursor-not-allowed disabled:opacity-40 ${look} ${className}`}
      {...props}
    />
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-14 text-muted/80">{label}</span>
      {children}
      {hint && (
        <span className="mt-1.5 block text-14 text-muted/60">{hint}</span>
      )}
    </label>
  );
}

export function Chip({ active, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`rounded-full border px-4 py-2 text-14 ${
        active
          ? "border-primary bg-primary text-darkmode"
          : "border-white/15 text-white hover:border-primary/60"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}

export const Empty = ({ children }) => (
  <p className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-center text-14 text-muted/70">
    {children}
  </p>
);

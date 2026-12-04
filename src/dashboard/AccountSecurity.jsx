import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/services/api";
import GoogleButton from "@/components/Auth/GoogleButton";
import { Button, Card, Empty, Field, inputClass } from "./ui";

const when = (value) => (value ? new Date(value).toLocaleString() : "Not yet");

const Badge = ({ ok, children }) => (
  <span
    className={`rounded-full px-2.5 py-0.5 text-14 ${ok ? "bg-primary/15 text-primary" : "bg-[#2b2413] text-[#f6d68a]"}`}
  >
    {children}
  </span>
);

const Err = ({ children }) =>
  children ? (
    <span className="mt-1 block text-14 text-[#f3b49c]">{children}</span>
  ) : null;

// Run an account call, show a toast, reload the security data.
function useAction(reload) {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const run = async (path, options, done) => {
    setBusy(true);
    setErrors({});
    try {
      const r = await api(path, options);
      if (r?.message) toast.success(r.message);
      await reload();
      done?.(r);
      return true;
    } catch (err) {
      setErrors(
        err.fields && Object.keys(err.fields).length
          ? err.fields
          : { form: err.message },
      );
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, errors, run };
}

function Password({ s, reload }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const { busy, errors, run } = useAction(reload);
  const [mismatch, setMismatch] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (next !== again) {
      setMismatch("The two passwords are not the same.");
      return;
    }
    setMismatch("");
    await run(
      "/auth/account/password",
      {
        method: "POST",
        body: { currentPassword: current || undefined, newPassword: next },
      },
      () => {
        setCurrent("");
        setNext("");
        setAgain("");
      },
    );
  };

  return (
    <Card title={s.hasPassword ? "Change password" : "Set a password"}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {s.hasPassword ? (
          <Field label="Current password">
            <input
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              className={inputClass}
            />
            <Err>{errors.currentPassword}</Err>
          </Field>
        ) : (
          <p className="text-14 text-muted/70">
            You signed up with Google. A password lets you sign in without it.
          </p>
        )}
        <Field
          label="New password"
          hint="At least 8 characters. Other devices are signed out when you change it."
        >
          <input
            type="password"
            autoComplete="new-password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            className={inputClass}
          />
          <Err>{errors.newPassword}</Err>
        </Field>
        <Field label="New password again">
          <input
            type="password"
            autoComplete="new-password"
            value={again}
            onChange={(e) => setAgain(e.target.value)}
            className={inputClass}
          />
          <Err>{mismatch}</Err>
        </Field>
        <Err>{errors.form}</Err>
        <Button type="submit" disabled={busy || !next}>
          {busy ? "Saving…" : "Save password"}
        </Button>
      </form>
    </Card>
  );
}

function EmailCard({ s, reload }) {
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const { busy, errors, run } = useAction(reload);

  return (
    <Card title="Email and activation">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 break-all text-16 text-white">{s.email}</p>
        <Badge ok={s.emailVerified}>
          {s.emailVerified
            ? "Account active, email confirmed"
            : "Email not confirmed"}
        </Badge>
      </div>
      {s.pendingEmail && (
        <p className="mt-2 text-14 text-[#f6d68a]">
          Waiting for you to confirm {s.pendingEmail}. Open the link we emailed
          there.
        </p>
      )}
      {s.hasPassword ? (
        <form
          noValidate
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(
              "/auth/account/email",
              { method: "POST", body: { newEmail, password } },
              () => {
                setNewEmail("");
                setPassword("");
              },
            );
          }}
        >
          <Field
            label="New email"
            hint="Your email changes only after you confirm the new address."
          >
            <input
              type="email"
              autoComplete="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className={inputClass}
            />
            <Err>{errors.newEmail}</Err>
          </Field>
          <Field label="Your password">
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
            <Err>{errors.password}</Err>
          </Field>
          <Err>{errors.form}</Err>
          <Button
            type="submit"
            variant="outline"
            disabled={busy || !newEmail || !password}
          >
            {busy ? "Sending…" : "Change email"}
          </Button>
        </form>
      ) : (
        <p className="mt-3 text-14 text-muted/70">
          Set a password first to change your email.
        </p>
      )}
    </Card>
  );
}

function SignInMethods({ s, reload }) {
  const { busy, errors, run } = useAction(reload);
  return (
    <Card title="Sign-in methods">
      <ul className="divide-y divide-white/[0.06]">
        <li className="flex items-center justify-between gap-3 py-3">
          <span className="text-16 text-white">Email and password</span>
          <Badge ok={s.hasPassword}>{s.hasPassword ? "On" : "Not set"}</Badge>
        </li>
        <li className="flex items-center justify-between gap-3 py-3">
          <span className="text-16 text-white">Google</span>
          <Badge ok={s.googleLinked}>
            {s.googleLinked ? "Linked" : "Not linked"}
          </Badge>
        </li>
      </ul>
      {s.googleLinked ? (
        <Button
          className="mt-2"
          variant="quiet"
          disabled={busy}
          onClick={() =>
            run(
              "/auth/account/google/unlink",
              { method: "POST", body: {} },
              () => toast.success("Google unlinked"),
            )
          }
        >
          Unlink Google
        </Button>
      ) : (
        <div className="mt-3">
          <GoogleButton
            text="signin_with"
            onCredential={(credential) =>
              run(
                "/auth/account/google/link",
                { method: "POST", body: { credential } },
                () => toast.success("Google linked"),
              )
            }
          />
        </div>
      )}
      <Err>{errors.form}</Err>
    </Card>
  );
}

function Devices({ s, reload }) {
  const { busy, errors, run } = useAction(reload);
  const others = s.sessions.filter((x) => !x.current).length;
  return (
    <Card title="Devices and last sign-in">
      <p className="text-14 text-muted/70">
        Last sign in: <span className="text-white">{when(s.lastLoginAt)}</span>
        {s.lastLoginDevice ? ` on ${s.lastLoginDevice}` : ""}
        {s.passwordChangedAt
          ? `. Password changed ${when(s.passwordChangedAt)}.`
          : "."}
      </p>
      <ul className="mt-3 divide-y divide-white/[0.06]">
        {s.sessions.map((x) => (
          <li
            key={x.id}
            className="flex items-center justify-between gap-3 py-3"
          >
            <div className="min-w-0">
              <p className="truncate text-16 text-white">
                {x.device} {x.current && <Badge ok>This device</Badge>}
              </p>
              <p className="text-14 text-muted/60">
                Last active {when(x.lastActive)}
              </p>
            </div>
            {!x.current && (
              <Button
                variant="quiet"
                disabled={busy}
                onClick={() =>
                  run(
                    `/auth/account/sessions/${x.id}`,
                    { method: "DELETE" },
                    () => toast.success("Device signed out"),
                  )
                }
              >
                Sign out
              </Button>
            )}
          </li>
        ))}
      </ul>
      {others > 0 && (
        <Button
          className="mt-2"
          variant="outline"
          disabled={busy}
          onClick={() =>
            run(
              "/auth/account/sessions/sign-out-others",
              { method: "POST", body: {} },
              () => toast.success("Other devices signed out"),
            )
          }
        >
          Sign out all other devices
        </Button>
      )}
      <Err>{errors.form}</Err>
    </Card>
  );
}

export default function AccountSecurity() {
  const [s, setS] = useState(null);
  const [error, setError] = useState("");
  const reload = useCallback(
    () =>
      api("/auth/account/security")
        .then((d) => {
          setS(d);
          setError("");
        })
        .catch((e) => setError(e.message)),
    [],
  );
  useEffect(() => {
    reload();
  }, [reload]);

  if (error) return <Empty>{error}</Empty>;
  if (!s) return <p className="text-muted/60">Loading security settings…</p>;
  return (
    <>
      <EmailCard s={s} reload={reload} />
      <Password s={s} reload={reload} />
      <SignInMethods s={s} reload={reload} />
      <Devices s={s} reload={reload} />
    </>
  );
}

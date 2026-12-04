import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/services/api";
import { Button, Card, Chip, Empty, Field, inputClass } from "@/dashboard/ui";
import { useAdminData } from "../hooks";
import { dollars } from "../format";
import Pager from "../Pager";

function Settings() {
  const { data, error, loading } = useAdminData("/admin/payments");
  const [form, setForm] = useState(null);
  const [apiKey, setApiKey] = useState("");
  const [ipnSecret, setIpnSecret] = useState("");
  const [meta, setMeta] = useState(null);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [problem, setProblem] = useState("");
  const [test, setTest] = useState(null);

  const load = (d) => {
    setMeta(d);
    setForm({
      sandbox: d.sandbox,
      enabledCoins: d.enabledCoins,
      minDeposit: String(d.minDeposit),
      creditOn: d.creditOn,
    });
  };
  useEffect(() => {
    if (data) load(data);
  }, [data]);

  if (error) return <Empty>{error}</Empty>;
  if (loading || !form) return <p className="text-muted/60">Loading…</p>;

  const toggle = (code) =>
    setForm({
      ...form,
      enabledCoins: form.enabledCoins.includes(code)
        ? form.enabledCoins.filter((c) => c !== code)
        : [...form.enabledCoins, code],
    });

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setProblem("");
    setTest(null);
    try {
      const d = await api("/admin/payments", {
        method: "PUT",
        body: {
          ...form,
          minDeposit:
            form.minDeposit.trim() === "" ? NaN : Number(form.minDeposit),
          apiKey: apiKey.trim() || undefined,
          ipnSecret: ipnSecret.trim() || undefined,
        },
      });
      load(d);
      setApiKey("");
      setIpnSecret("");
      toast.success("Payment settings saved");
    } catch (err) {
      setProblem(err.fields?.apiKey || err.fields?.ipnSecret || err.message);
    }
    setSaving(false);
  };

  const runTest = async () => {
    setTesting(true);
    setTest(null);
    try {
      setTest(await api("/admin/payments/test", { method: "POST", body: {} }));
    } catch (err) {
      setTest({ message: err.message });
    }
    setTesting(false);
  };

  return (
    <Card title="Crypto payment settings (NOWPayments)">
      <form onSubmit={save} noValidate className="max-w-2xl space-y-5">
        {!meta.canStoreKeys && (
          <p className="rounded-xl bg-[#2b2413] px-4 py-3 text-14 text-[#f6d68a]">
            To save keys, set SETTINGS_ENCRYPTION_KEY (or JWT_ACCESS_SECRET) in
            server/.env and restart the server.
          </p>
        )}
        <div>
          <p className="mb-1.5 text-14 text-muted/80">Mode</p>
          <div className="flex gap-2">
            <Chip
              active={form.sandbox}
              onClick={() => setForm({ ...form, sandbox: true })}
            >
              Sandbox (test)
            </Chip>
            <Chip
              active={!form.sandbox}
              onClick={() => setForm({ ...form, sandbox: false })}
            >
              Live
            </Chip>
          </div>
          <p className="mt-1.5 text-14 text-muted/60">
            {form.sandbox
              ? "Test mode: no real money. Use the keys from the NOWPayments sandbox."
              : "Live mode: real money. Use keys from your live NOWPayments account. Sandbox keys will not work."}
          </p>
        </div>

        <Field
          label="API key"
          hint={
            meta.hasApiKey
              ? `Saved (ends with ${meta.apiKeyHint}). Type a new one to replace it.`
              : "Not saved yet."
          }
        >
          <input
            type="password"
            autoComplete="off"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={meta.hasApiKey ? "••••••••••••" : "Paste your API key"}
            className={inputClass}
          />
        </Field>
        <Field
          label="IPN secret key"
          hint={
            meta.hasIpnSecret
              ? "Saved. Type a new one to replace it."
              : "Not saved yet. Needed to accept payment updates."
          }
        >
          <input
            type="password"
            autoComplete="off"
            value={ipnSecret}
            onChange={(e) => setIpnSecret(e.target.value)}
            placeholder={
              meta.hasIpnSecret ? "••••••••••••" : "Paste your IPN secret"
            }
            className={inputClass}
          />
        </Field>

        <div>
          <p className="mb-1.5 text-14 text-muted/80">
            Coins customers can pay with
          </p>
          <div className="flex flex-wrap gap-2">
            {meta.catalog.map((c) => (
              <Chip
                key={c.code}
                active={form.enabledCoins.includes(c.code)}
                onClick={() => toggle(c.code)}
              >
                {c.label}
              </Chip>
            ))}
          </div>
          <p className="mt-1.5 text-14 text-muted/60">
            A coin must also be switched on in NOWPayments (Dashboard, Specify
            currencies list).
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Minimum deposit (USD)">
            <input
              type="number"
              inputMode="decimal"
              min="1"
              step="0.01"
              value={form.minDeposit}
              onChange={(e) => setForm({ ...form, minDeposit: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field
            label="Add money to the balance when the payment is"
            hint="Finished is the safest."
          >
            <select
              value={form.creditOn}
              onChange={(e) => setForm({ ...form, creditOn: e.target.value })}
              className={inputClass}
            >
              <option value="finished">Finished</option>
              <option value="confirmed">Confirmed (faster)</option>
            </select>
          </Field>
        </div>

        <div className="rounded-xl bg-[#0b0f19] p-4 text-14 text-muted/80">
          <p className="mb-1 text-white">Payment updates address (IPN URL)</p>
          {meta.ipnUrl ? (
            <p className="break-all">
              Put this in NOWPayments, Settings, Payments, Instant payment
              notifications: <span className="text-white">{meta.ipnUrl}</span>
            </p>
          ) : (
            <p>
              Not set. The website checks each payment itself every few seconds,
              which is fine for a demo. To receive updates instantly, set
              API_PUBLIC_URL in server/.env (a tunnel address while testing) and
              restart.
            </p>
          )}
        </div>

        {problem && (
          <p role="alert" className="text-14 text-[#f3b49c]">
            {problem}
          </p>
        )}
        {test && (
          <p
            role="status"
            className="rounded-xl bg-white/5 px-4 py-3 text-14 text-white"
          >
            {test.authenticated
              ? `Connected (${test.sandbox ? "sandbox" : "live"}). The key works.${
                  test.selectedCurrencies?.length
                    ? ` Coins switched on at NOWPayments: ${test.selectedCurrencies.join(", ")}.`
                    : ""
                }`
              : test.reachable
                ? `Reached NOWPayments, but the key was not accepted. ${test.message ?? ""}`
                : `Could not reach NOWPayments. ${test.message ?? ""}`}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save settings"}
          </Button>
          <Button
            variant="outline"
            disabled={testing || !meta.hasApiKey}
            onClick={runTest}
          >
            {testing ? "Testing…" : "Test connection"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function Deposits() {
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0);
  const { data, error, loading } = useAdminData(
    `/admin/deposits?page=${page}&t=${tick}`,
  );
  if (error) return <Empty>{error}</Empty>;
  if (!data)
    return <p className="text-muted/60">{loading ? "Loading…" : ""}</p>;

  const simulate = async (id) => {
    try {
      await api(`/admin/deposits/${id}/simulate`, { method: "POST", body: {} });
      toast.success("Marked as paid and credited");
      setTick((n) => n + 1);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Card title="Deposits">
      <p className="mb-4 text-14 text-muted/70">
        {data.total} deposits. {data.creditedCount} credited,{" "}
        {dollars(data.creditedTotal)} in total.
      </p>
      {data.deposits.length ? (
        <>
          <div className={`overflow-x-auto ${loading ? "opacity-60" : ""}`}>
            <table className="w-full min-w-[760px] text-left text-14">
              <thead className="text-muted/60">
                <tr>
                  <th className="pb-2 pr-3 font-normal">User</th>
                  <th className="pb-2 pr-3 text-right font-normal">Amount</th>
                  <th className="pb-2 pr-3 font-normal">Coin</th>
                  <th className="pb-2 pr-3 font-normal">Status</th>
                  <th className="pb-2 pr-3 font-normal">Date</th>
                  <th className="pb-2 font-normal" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {data.deposits.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 pr-3">
                      <p className="text-white">
                        {d.user?.name ?? "Deleted user"}
                      </p>
                      <p className="text-muted/60">{d.user?.email}</p>
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums">
                      {dollars(d.amount)}
                    </td>
                    <td className="py-3 pr-3 text-muted">
                      {d.coin.toUpperCase()}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="text-white">
                        {d.credited ? "Credited" : d.status}
                      </p>
                      <p className="text-muted/60">
                        {d.sandbox ? "Test" : "Live"}
                        {d.manual ? ", marked by admin" : ""}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-muted">
                      {new Date(d.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 text-right">
                      {d.sandbox && !d.credited && (
                        <Button variant="quiet" onClick={() => simulate(d.id)}>
                          Mark paid (test)
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pager
            page={data.page}
            perPage={data.perPage}
            total={data.total}
            onPage={setPage}
          />
        </>
      ) : (
        <Empty>No deposits yet.</Empty>
      )}
    </Card>
  );
}

export default function Payments() {
  return (
    <div className="space-y-4">
      <Settings />
      <Deposits />
    </div>
  );
}

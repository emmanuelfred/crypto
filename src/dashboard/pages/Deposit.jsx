import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Copy } from "lucide-react";
import { api } from "@/services/api";
import { useWallet } from "@/context/WalletContext";
import { cash } from "../format";
import { Button, Card, Chip, Empty, Field, inputClass } from "../ui";

const FINAL = ["finished", "failed", "refunded", "expired"];

const STATUS = {
  waiting: "Waiting for your payment",
  confirming: "Payment seen. Waiting for network confirmations",
  confirmed: "Confirmed. Finishing up",
  sending: "Almost done",
  finished: "Payment complete",
  partially_paid: "Part of the payment arrived. Contact support",
  failed: "Payment failed",
  refunded: "Refunded",
  expired: "Expired. Start a new deposit",
};
const label = (d) =>
  d.credited ? "Added to your balance" : (STATUS[d.status] ?? d.status);

function copy(text, done) {
  navigator.clipboard
    .writeText(String(text))
    .then(() => toast.success(done))
    .catch(() => toast.error("Copy failed. Select the text and copy it."));
}

function Qr({ text }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let live = true;
    import("qrcode")
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(text, { margin: 1, width: 220 }),
      )
      .then((url) => live && setSrc(url))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [text]);
  return src ? (
    <img
      src={src}
      alt="QR code of the payment address"
      className="mx-auto h-[180px] w-[180px] rounded-xl bg-white p-2"
    />
  ) : (
    <div className="mx-auto h-[180px] w-[180px] rounded-xl bg-white/5" />
  );
}

const Row = ({ title, value, copyLabel }) => (
  <div>
    <p className="text-14 text-muted/70">{title}</p>
    <div className="mt-1 flex items-start justify-between gap-3 rounded-xl bg-[#0b0f19] p-3">
      <p className="min-w-0 break-all text-16 text-white">{value}</p>
      <button
        type="button"
        aria-label={`Copy ${title.toLowerCase()}`}
        onClick={() => copy(value, copyLabel)}
        className="shrink-0 rounded-lg p-1.5 text-primary hover:bg-white/5"
      >
        <Copy className="h-4 w-4" />
      </button>
    </div>
  </div>
);

function Payment({ deposit, onClose }) {
  const done = deposit.credited || FINAL.includes(deposit.status);
  return (
    <Card title={`Pay with ${deposit.coinLabel}`}>
      {deposit.sandbox && (
        <p className="mb-4 rounded-xl bg-[#2b2413] px-4 py-2 text-14 text-[#f6d68a]">
          Test mode: no real money. Do not send real coins to this address.
        </p>
      )}
      <p
        role="status"
        className={`mb-4 rounded-xl px-4 py-3 text-16 ${
          deposit.credited
            ? "bg-primary/15 text-primary"
            : "bg-white/5 text-white"
        }`}
      >
        {label(deposit)}
      </p>
      {!done && (
        <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
          <Qr text={deposit.address} />
          <div className="space-y-4">
            <Row
              title={`Send exactly (${deposit.coin.toUpperCase()})`}
              value={deposit.payAmount}
              copyLabel="Amount copied"
            />
            <Row
              title="To this address"
              value={deposit.address}
              copyLabel="Address copied"
            />
            {deposit.extraId && (
              <Row
                title="Memo or tag (required)"
                value={deposit.extraId}
                copyLabel="Memo copied"
              />
            )}
            <p className="text-14 text-muted/70">
              Worth {cash(deposit.amount)}. Send only {deposit.coinLabel}
              {deposit.network
                ? ` on the ${deposit.network.toUpperCase()} network`
                : ""}
              . Coins sent on another network or to the wrong address are lost.
              This page updates by itself.
            </p>
          </div>
        </div>
      )}
      {done && (
        <Button className="mt-2" onClick={onClose}>
          Make another deposit
        </Button>
      )}
    </Card>
  );
}

export default function Deposit() {
  const wallet = useWallet();
  const [options, setOptions] = useState(null);
  const [list, setList] = useState(null);
  const [active, setActive] = useState(null);
  const [error, setError] = useState("");
  const [amount, setAmount] = useState("");
  const [coin, setCoin] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const reload = useCallback(
    () =>
      api("/deposits")
        .then(setList)
        .catch((e) => setError(e.message)),
    [],
  );

  useEffect(() => {
    api("/deposits/options")
      .then((o) => {
        setOptions(o);
        setCoin(o.coins[0]?.code ?? "");
      })
      .catch((e) => setError(e.message));
    reload();
  }, [reload]);

  // Keep the open payment up to date until it finishes.
  useEffect(() => {
    if (!active || active.credited || FINAL.includes(active.status))
      return undefined;
    const timer = setInterval(() => {
      api(`/deposits/${active.id}`)
        .then(({ deposit }) => {
          setActive(deposit);
          if (deposit.credited) {
            toast.success("Deposit added to your balance");
            reload();
            wallet.refresh();
          }
        })
        .catch(() => {});
    }, 6000);
    return () => clearInterval(timer);
  }, [active, reload]);

  const submit = async (event) => {
    event.preventDefault();
    const value = Number(amount);
    if (amount.trim() === "" || !Number.isFinite(value)) {
      setProblem("Enter an amount.");
      return;
    }
    setBusy(true);
    setProblem("");
    try {
      const { deposit } = await api("/deposits", {
        method: "POST",
        body: { amount: value, coin },
      });
      setActive(deposit);
      reload();
    } catch (err) {
      setProblem(err.fields?.amount || err.message);
    }
    setBusy(false);
  };

  if (error) return <Empty>{error}</Empty>;
  if (!options || !list) return <p className="text-muted/60">Loading…</p>;

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-primary p-5 text-darkmode">
        <h2 className="text-14 font-medium">Deposited balance</h2>
        <p className="mt-1 text-40 font-bold tabular-nums">
          {cash(list.balance)}
        </p>
        <p className="text-14">Added when your crypto payment is complete.</p>
      </section>

      {active ? (
        <Payment
          deposit={active}
          onClose={() => {
            setActive(null);
            setAmount("");
          }}
        />
      ) : !options.configured || !options.coins.length ? (
        <Empty>Deposits are not available yet. Please check back soon.</Empty>
      ) : (
        <Card title="Add money with crypto">
          {options.sandbox && (
            <p className="mb-4 rounded-xl bg-[#2b2413] px-4 py-2 text-14 text-[#f6d68a]">
              Test mode: nothing here uses real money.
            </p>
          )}
          <form onSubmit={submit} noValidate className="max-w-lg space-y-4">
            <Field
              label="Amount (USD)"
              hint={`Minimum ${cash(options.minDeposit)}`}
            >
              <input
                type="number"
                inputMode="decimal"
                min={options.minDeposit}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={inputClass}
              />
            </Field>
            <div>
              <p className="mb-1.5 text-14 text-muted/80">Pay with</p>
              <div className="flex flex-wrap gap-2">
                {options.coins.map((c) => (
                  <Chip
                    key={c.code}
                    active={coin === c.code}
                    onClick={() => setCoin(c.code)}
                  >
                    {c.label}
                  </Chip>
                ))}
              </div>
            </div>
            {problem && (
              <p role="alert" className="text-14 text-[#f3b49c]">
                {problem}
              </p>
            )}
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? "Creating payment…" : "Continue"}
            </Button>
          </form>
        </Card>
      )}

      <Card title="Your deposits">
        {list.deposits.length ? (
          <ul className="divide-y divide-white/[0.06]">
            {list.deposits.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div className="min-w-0">
                  <p className="text-16 text-white">
                    {cash(d.amount)}{" "}
                    <span className="text-muted/70">
                      in {d.coin.toUpperCase()}
                    </span>
                  </p>
                  <p className="text-14 text-muted/60">
                    {new Date(d.createdAt).toLocaleString()}
                    {d.sandbox ? " (test)" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-14 text-muted">{label(d)}</span>
                  {!d.credited && !FINAL.includes(d.status) && (
                    <Button variant="quiet" onClick={() => setActive(d)}>
                      Open
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No deposits yet.</Empty>
        )}
      </Card>
    </div>
  );
}

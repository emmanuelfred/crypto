import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { api } from "@/services/api";
import { useWallet } from "@/context/WalletContext";
import { cash, day } from "../format";
import { Button, Card, Chip, Empty, Field, inputClass } from "../ui";

const STATUS = {
  pending: "Waiting for approval",
  paid: "Paid",
  rejected: "Rejected, money returned to your wallet",
};

function WithdrawForm({ data, refresh }) {
  const [method, setMethod] = useState(data.coins.length ? "crypto" : "bank");
  const [amount, setAmount] = useState("");
  const [coin, setCoin] = useState(data.coins[0]?.code ?? "");
  const [address, setAddress] = useState("");
  const [bank, setBank] = useState({
    bankName: "",
    accountName: "",
    accountNumber: "",
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!coin && data.coins[0]) setCoin(data.coins[0].code);
  }, [coin, data.coins]);

  const isBank = method === "bank";
  const fee =
    Number(amount) > 0
      ? Math.round(Number(amount) * data.withdrawalFeePercent) / 100
      : 0;
  const net = Math.max(0, Number(amount) - fee);
  const naira = net * data.ngnRate;

  const submit = async (event) => {
    event.preventDefault();
    const value = Number(amount);
    if (amount.trim() === "" || !Number.isFinite(value)) {
      setErrors({ amount: "Enter an amount." });
      return;
    }
    if (value > data.balance) {
      setErrors({
        amount: `You only have ${cash(data.balance)} in your wallet.`,
      });
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      await api("/wallet/withdrawals", {
        method: "POST",
        body: isBank
          ? { method: "bank", amount: value, ...bank }
          : { method: "crypto", amount: value, coin, address },
      });
      toast.success("Withdrawal requested");
      setAmount("");
      setAddress("");
      setBank({ bankName: "", accountName: "", accountNumber: "" });
      await refresh();
    } catch (err) {
      setErrors(
        err.fields && Object.keys(err.fields).length
          ? err.fields
          : { form: err.message },
      );
    }
    setBusy(false);
  };

  const err = (key) =>
    errors[key] && (
      <span className="mt-1 block text-14 text-[#f3b49c]">{errors[key]}</span>
    );
  const setB = (key) => (e) => setBank({ ...bank, [key]: e.target.value });

  return (
    <Card title="Withdraw" className="scroll-mt-24" id="withdraw">
      <form onSubmit={submit} noValidate className="space-y-4">
        <p className="text-14 text-muted/70">
          Minimum {cash(data.minWithdrawal)}. A {data.withdrawalFeePercent}% fee
          is taken. Requests are checked and paid by our team. The money leaves
          your balance now and comes back if a request is not approved.
        </p>
        <div className="flex flex-wrap gap-2">
          {data.coins.length > 0 && (
            <Chip active={!isBank} onClick={() => setMethod("crypto")}>
              Crypto wallet
            </Chip>
          )}
          <Chip active={isBank} onClick={() => setMethod("bank")}>
            Nigerian bank account
          </Chip>
        </div>
        <Field
          label="Amount (USD)"
          hint={`You can withdraw up to ${cash(data.balance)}.`}
        >
          <input
            type="number"
            inputMode="decimal"
            min={data.minWithdrawal}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={inputClass}
          />
          {err("amount")}
          {fee > 0 && (
            <span className="mt-1 block text-14 text-muted">
              Fee {data.withdrawalFeePercent}% ({cash(fee)}). You receive{" "}
              {cash(net)}.
            </span>
          )}
          {isBank && naira > 0 && (
            <span className="mt-1 block text-14 text-muted">
              About ₦
              {naira.toLocaleString("en-NG", { maximumFractionDigits: 0 })} (₦
              {data.ngnRate.toLocaleString("en-NG")} per $1).
            </span>
          )}
        </Field>
        {isBank ? (
          <>
            <Field label="Bank name">
              <input
                value={bank.bankName}
                onChange={setB("bankName")}
                autoComplete="off"
                className={inputClass}
              />
              {err("bankName")}
            </Field>
            <Field label="Account number" hint="10 digits">
              <input
                value={bank.accountNumber}
                onChange={setB("accountNumber")}
                inputMode="numeric"
                maxLength={10}
                autoComplete="off"
                className={inputClass}
              />
              {err("accountNumber")}
            </Field>
            <Field
              label="Account name"
              hint="Must match the name on your Crypgo account."
            >
              <input
                value={bank.accountName}
                onChange={setB("accountName")}
                autoComplete="off"
                className={inputClass}
              />
              {err("accountName")}
            </Field>
          </>
        ) : (
          <>
            <div>
              <p className="mb-1.5 text-14 text-muted/80">Receive in</p>
              <div className="flex flex-wrap gap-2">
                {data.coins.map((c) => (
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
            <Field
              label="Your wallet address"
              hint="Check it carefully. A wrong address means lost money."
            >
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                autoComplete="off"
                spellCheck="false"
                className={inputClass}
              />
              {err("address")}
              {err("coin")}
            </Field>
          </>
        )}
        {errors.form && (
          <p role="alert" className="text-14 text-[#f3b49c]">
            {errors.form}
          </p>
        )}
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Sending…" : "Request withdrawal"}
        </Button>
      </form>
    </Card>
  );
}

export default function Withdraw() {
  const { data, error, refresh } = useWallet();
  useEffect(() => {
    refresh();
  }, [refresh]);
  if (error) return <Empty>{error}</Empty>;
  if (!data) return <p className="text-muted/60">Loading…</p>;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-3">
        <Card title="Available to withdraw">
          <p className="text-32 font-bold tabular-nums text-white">
            {cash(data.balance)}
          </p>
          <p className="mt-1 text-14 text-muted/70">
            Money and profit in a plan or the bot must be moved to your wallet
            first.{" "}
            <Link to="/dashboard/deposit" className="text-primary">
              Add money
            </Link>
          </p>
        </Card>
        <WithdrawForm data={data} refresh={refresh} />
      </div>
      <Card title="Your withdrawals" className="lg:col-span-2">
        {data.withdrawals.length ? (
          <ul className="divide-y divide-white/[0.06]">
            {data.withdrawals.map((w) => (
              <li key={w.id} className="py-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-16 tabular-nums text-white">
                    {cash(w.amount)}
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-14 ${
                      w.status === "pending"
                        ? "bg-[#2b2413] text-[#f6d68a]"
                        : w.status === "paid"
                          ? "bg-primary/15 text-primary"
                          : "bg-white/10 text-muted"
                    }`}
                  >
                    {w.status === "pending"
                      ? "Pending"
                      : w.status === "paid"
                        ? "Paid"
                        : "Rejected"}
                  </span>
                </div>
                <p className="truncate text-14 text-muted/60">
                  {w.bank
                    ? `${w.bank.bankName}, ₦${w.bank.ngnAmount.toLocaleString("en-NG")}`
                    : w.coinLabel}
                  , {day(w.createdAt)}
                </p>
                <p className="text-14 text-muted/60">
                  {STATUS[w.status]}
                  {w.note ? `: ${w.note}` : ""}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No withdrawals yet.</Empty>
        )}
      </Card>
    </div>
  );
}

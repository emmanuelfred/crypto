import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { Bot as BotIcon } from "lucide-react";
import { api } from "@/services/api";
import { RISK_NOTICE } from "@/config/site";
import { useNow, useWallet } from "@/context/WalletContext";
import BotChart from "../BotChart";
import RunCard from "../RunCard";
import { cash, duration, everyText, signedExact } from "../format";
import { Button, Card, Empty, Field, inputClass } from "../ui";

function Live({ run, data, refresh }) {
  const now = useNow();
  const [busy, setBusy] = useState(false);
  const tickMs = run.tickSeconds * 1000;
  const start = new Date(run.startedAt).getTime();
  const total = run.series.at(-1);
  const last =
    run.series.length > 1
      ? Math.round((total - run.series.at(-2)) * 100) / 100
      : null;
  const nextIn = Math.ceil((tickMs - ((now - start) % tickMs)) / 1000);
  const fee = Math.round(Math.max(0, total) * data.feePercent) / 100;

  // A new move is due: ask the server for it.
  const due = Math.floor((now - start) / tickMs);
  const asked = useRef(0);
  useEffect(() => {
    if (due > asked.current) {
      asked.current = due;
      refresh();
    }
  }, [due, refresh]);

  const stop = async () => {
    setBusy(true);
    try {
      await api(`/wallet/runs/${run.id}/claim`, { method: "POST", body: {} });
      toast.success("Bot stopped. Money moved to your wallet.");
      await refresh();
    } catch (err) {
      toast.error(err.message);
    }
    setBusy(false);
  };

  return (
    <Card className="lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-14 text-primary">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
            </span>
            Bot is trading
          </div>
          <p className="mt-3 text-14 text-muted/70">Profit so far</p>
          <p
            className={`text-40 font-bold tabular-nums ${total < 0 ? "text-[#f08a63]" : "text-[#4fc78f]"}`}
          >
            {signedExact(total)}
          </p>
          {last !== null && (
            <p
              className={`text-14 ${last >= 0 ? "text-[#4fc78f]" : "text-[#f08a63]"}`}
            >
              Last move {last >= 0 ? "▲" : "▼"} {last < 0 ? "−" : "+"}$
              {Math.abs(last).toFixed(2)}
            </p>
          )}
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[28rem]">
          {[
            ["Put in", cash(run.amount)],
            ["Moves", `up to ±${cash(run.maxMove)}`],
            ["Next move in", `${nextIn}s`],
            ["Running for", duration(now - start)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/[0.04] p-3">
              <dt className="text-14 text-muted/60">{k}</dt>
              <dd className="mt-0.5 text-16 tabular-nums text-white">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-5">
        <BotChart
          series={run.series}
          tickSeconds={run.tickSeconds}
          startedAt={run.startedAt}
        />
      </div>

      <div className="mt-5 border-t border-white/[0.08] pt-4">
        <p className="text-14 text-muted/70">
          Stopping moves {cash(run.amount)}{" "}
          {total < 0 ? "minus the loss" : "plus the profit"} to your wallet. A{" "}
          {data.feePercent}% fee is taken from profit only
          {total > 0 ? ` (about ${cash(fee)} now)` : ""}.
        </p>
        <Button
          className="mt-3 w-full sm:w-auto"
          disabled={busy}
          onClick={stop}
        >
          {busy ? "Stopping…" : "Stop bot and move to wallet"}
        </Button>
      </div>
    </Card>
  );
}

function Start({ data, refresh }) {
  const [amount, setAmount] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const { minAmount, maxMove, tickSeconds } = data.bot;

  const start = async (e) => {
    e.preventDefault();
    const value = Number(amount);
    if (amount.trim() === "" || !Number.isFinite(value)) {
      setProblem("Enter an amount.");
      return;
    }
    setBusy(true);
    setProblem("");
    try {
      await api("/wallet/bot/start", {
        method: "POST",
        body: { amount: value },
      });
      toast.success("Bot started");
      setAmount("");
      await refresh();
    } catch (err) {
      setProblem(err.fields?.amount || err.message);
    }
    setBusy(false);
  };

  return (
    <Card title="Start the trading bot">
      <form onSubmit={start} noValidate className="space-y-4">
        <Field
          label="Amount to put in (USD)"
          hint={`Smallest amount ${cash(minAmount)}. Your wallet has ${cash(data.balance)}.`}
        >
          <input
            type="number"
            inputMode="decimal"
            min={minAmount}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={inputClass}
          />
        </Field>
        <p className="text-14 text-muted/70">
          {everyText(tickSeconds)[0].toUpperCase() +
            everyText(tickSeconds).slice(1)}
          , the bot makes one move: a gain or a loss of up to{" "}
          <span className="text-white">{cash(maxMove)}</span>. Watch your profit
          rise and fall on the chart. Stop it any time to move the money to your
          wallet. A {data.feePercent}% fee is taken from profit only.
        </p>
        {problem && (
          <p role="alert" className="text-14 text-[#f3b49c]">
            {problem}{" "}
            {data.balance < minAmount && (
              <Link to="/dashboard/deposit" className="underline">
                Add money
              </Link>
            )}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Starting…" : "Start bot"}
        </Button>
        <p className="text-14 text-muted/50">{RISK_NOTICE}</p>
      </form>
    </Card>
  );
}

function HowItWorks({ data }) {
  return (
    <Card title="How it works">
      <ol className="space-y-3 text-16 text-muted">
        {[
          "Put an amount from your wallet into the bot.",
          `${everyText(data.bot.tickSeconds)[0].toUpperCase() + everyText(data.bot.tickSeconds).slice(1)} the bot makes a move. Some moves win and some lose, up to ${cash(data.bot.maxMove)} each.`,
          "The chart shows your profit and each move as it happens.",
          "Stop the bot any time. Your money and profit move to your wallet, minus the fee on profit.",
        ].map((t, i) => (
          <li key={t} className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/15 text-14 text-primary">
              {i + 1}
            </span>
            {t}
          </li>
        ))}
      </ol>
    </Card>
  );
}

export default function Bot() {
  const { data, error, refresh } = useWallet();
  if (error) return <Empty>{error}</Empty>;
  if (!data) return <p className="text-muted/60">Loading…</p>;
  const bots = data.runs.filter((r) => r.kind === "bot");
  const running = bots.find((r) => r.status === "active");
  const past = bots.filter((r) => r.status !== "active");

  return (
    <div className="space-y-4">
      {data.sandbox && (
        <p className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-14 text-muted">
          <BotIcon className="h-4 w-4 shrink-0 text-primary" />
          Demo: this shows how the trading bot will work. It is not connected to
          a live market yet.
        </p>
      )}
      {running ? (
        <Live run={running} data={data} refresh={refresh} />
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Start data={data} refresh={refresh} />
          <HowItWorks data={data} />
        </div>
      )}
      {past.length > 0 && (
        <Card title="Earlier bot runs">
          <div className="grid gap-3 lg:grid-cols-2">
            {past.map((r) => (
              <RunCard key={r.id} run={r} />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

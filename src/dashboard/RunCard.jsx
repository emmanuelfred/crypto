import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/services/api";
import { useNow, useWallet } from "@/context/WalletContext";
import {
  accruedAt,
  cash,
  day,
  duration,
  everyText,
  isMatured,
  r2,
  signedExact,
} from "./format";
import { Button } from "./ui";

const DAY = 24 * 60 * 60 * 1000;

// One plan or bot run. Profit grows live. It only moves to the wallet when the
// person asks (after a plan ends, or whenever they stop the bot), for a fee.
export default function RunCard({ run }) {
  const { data, refresh } = useWallet();
  const now = useNow();
  const [busy, setBusy] = useState(false);
  const bot = run.kind === "bot";
  const active = run.status === "active";
  const earned = active ? accruedAt(run, now) : run.profit;
  const matured = active && isMatured(run, now);
  const feePercent = data.feePercent;
  const fee = r2((Math.max(0, earned) * feePercent) / 100);
  const youGet = r2(run.amount + earned - fee);

  const total = bot
    ? 0
    : Math.max(1, new Date(run.endsAt) - new Date(run.startedAt));
  const passed = bot
    ? 0
    : Math.min(total, Math.max(0, now - new Date(run.startedAt)));
  const left = bot ? 0 : Math.max(0, new Date(run.endsAt) - now);
  const perDay = bot
    ? 0
    : (run.amount * (run.targetPercent ?? run.capPercent)) /
      100 /
      Math.max(1, total / DAY);

  const move = async () => {
    setBusy(true);
    try {
      await api(`/wallet/runs/${run.id}/claim`, { method: "POST", body: {} });
      toast.success("Moved to your wallet");
      await refresh();
    } catch (err) {
      toast.error(err.message);
    }
    setBusy(false);
  };

  return (
    <article className="rounded-2xl border border-white/[0.08] bg-[#0e131d] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-16 font-medium text-white">
            {run.name}
          </h3>
          <p className="text-14 text-muted/60">
            {cash(run.amount)} put in
            {!bot &&
              `, pays ${run.targetPercent ?? run.capPercent}% over ${run.days} days`}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-14 ${active ? "bg-primary/15 text-primary" : "bg-white/10 text-muted"}`}
        >
          {active
            ? bot
              ? "Running"
              : matured
                ? "Ended"
                : "Active"
            : "Moved to wallet"}
        </span>
      </div>

      <div className="mt-4">
        <p className="text-14 text-muted/70">
          {active ? "Profit so far" : "Profit"}
        </p>
        <p
          className={`text-24 font-medium tabular-nums ${earned < 0 ? "text-[#f08a63]" : "text-[#4fc78f]"}`}
        >
          {active
            ? signedExact(earned)
            : `${earned < 0 ? "−" : "+"}${cash(Math.abs(earned))}`}
        </p>
        {active && (
          <p className="text-14 text-muted/60">
            {bot
              ? `Moves up or down by up to ${cash(run.maxMove)} ${everyText(run.tickSeconds)}`
              : `About ${cash(perDay)} a day`}
          </p>
        )}
      </div>

      {active && !bot && (
        <>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(passed / total) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-14 text-muted/70">
            {matured
              ? "The plan has ended."
              : `${duration(left)} left, ends ${day(run.endsAt)}.`}
          </p>
        </>
      )}
      {active && bot && (
        <p className="mt-2 text-14 text-muted/70">
          Running for {duration(now - new Date(run.startedAt))}.
        </p>
      )}

      {active ? (
        <div className="mt-4 border-t border-white/[0.08] pt-3">
          {matured ? (
            <>
              <p className="mb-2 text-14 text-muted">
                You get <span className="text-white">{cash(youGet)}</span> in
                your wallet: {cash(run.amount)} put in{" "}
                {earned < 0 ? "minus" : "plus"} {cash(Math.abs(earned))}{" "}
                {earned < 0 ? "loss" : "profit"}, minus a {feePercent}% fee on
                profit ({cash(fee)}).
              </p>
              <Button className="w-full" disabled={busy} onClick={move}>
                {busy
                  ? "Moving…"
                  : bot
                    ? "Stop bot and move to wallet"
                    : "Move to wallet"}
              </Button>
            </>
          ) : (
            <p className="text-14 text-muted/70">
              Profit can be moved to your wallet when the plan ends. A{" "}
              {feePercent}% fee is taken from the profit.
            </p>
          )}
        </div>
      ) : (
        <p className="mt-3 border-t border-white/[0.08] pt-3 text-14 text-muted">
          Moved {day(run.settledAt)}:{" "}
          <span className="text-white">{cash(run.payout)}</span> reached your
          wallet
          {run.fee > 0 && ` after a ${cash(run.fee)} fee`}.
        </p>
      )}
    </article>
  );
}

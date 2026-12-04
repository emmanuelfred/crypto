import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Modal from "@/components/Common/Modal";
import { RISK_NOTICE, SITE } from "@/config/site";
import { usePlans } from "@/context/PlansContext";
import RunCard from "../RunCard";
import { api } from "@/services/api";
import { useWallet } from "@/context/WalletContext";
import { cash } from "../format";
import { Button, Card, Empty } from "../ui";

function Confirm({ plan, onClose }) {
  const { data, refresh } = useWallet();
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const navigate = useNavigate();
  const short = plan.price > data.balance;

  const start = async () => {
    setBusy(true);
    setProblem("");
    try {
      await api("/wallet/plans/start", {
        method: "POST",
        body: { planId: plan.id },
      });
      toast.success(`${plan.name} plan started`);
      await refresh();
      onClose();
      navigate("/dashboard");
    } catch (err) {
      setProblem(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={`Start ${plan.name} plan`} onClose={onClose}>
      <p className="text-16 text-muted">
        {cash(plan.price)} for {plan.days} days, profit cap{" "}
        {plan.profitCapPercent}%. Wallet balance: {cash(data.balance)}.
      </p>
      <p className="mt-3 text-14 text-muted/70">
        Your profit grows every day and you can move it to your wallet when the
        plan ends. A {data.feePercent}% fee is taken from the profit when you
        move it.
      </p>
      <p className="mt-3 text-14 text-muted/70">{RISK_NOTICE}</p>
      {short ? (
        <>
          <p className="my-4 text-14 text-[#f3b49c]">
            You need {cash(plan.price - data.balance)} more in your wallet.
          </p>
          <Button
            className="w-full"
            onClick={() => navigate("/dashboard/deposit")}
          >
            Add money
          </Button>
        </>
      ) : (
        <>
          <label className="my-4 flex gap-3 text-14 text-white">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#99E39E]"
            />
            I understand I can lose some or all of this money.
          </label>
          {problem && (
            <p role="alert" className="mb-3 text-14 text-[#f3b49c]">
              {problem}
            </p>
          )}
          <Button className="w-full" disabled={!agreed || busy} onClick={start}>
            {busy ? "Starting…" : "Start plan"}
          </Button>
        </>
      )}
    </Modal>
  );
}

export default function Plans() {
  const { data, error } = useWallet();
  const { plans } = usePlans();
  const [selected, setSelected] = useState(null);
  if (error) return <Empty>{error}</Empty>;
  if (!data) return <p className="text-muted/60">Loading…</p>;
  const active = data.runs.filter((r) => r.kind !== "bot");

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={plan.featured ? "!border-primary/70" : ""}
          >
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-21 font-medium text-white">{plan.name}</h2>
              <p className="text-24 font-bold text-white">
                {cash(plan.price).replace(".00", "")}
              </p>
            </div>
            <p className="mt-1 text-14 text-muted/60">{plan.summary}</p>
            <p className="my-4 flex justify-between border-y border-white/[0.08] py-3 text-16 text-white">
              <span>{plan.days} days</span>
              <span>Earns {plan.profitCapPercent}%</span>
            </p>
            <Button
              className="w-full"
              variant={plan.featured ? "solid" : "outline"}
              onClick={() => setSelected(plan)}
            >
              Choose {plan.name}
            </Button>
          </Card>
        ))}
      </div>
      <p className="text-14 text-muted/60">
        {SITE.showExampleNote && "Plan figures are examples. "}Your profit grows
        a little every day and is not a promise. You can move it to your wallet
        when the plan ends. A {data.feePercent}% fee is taken from the profit.
      </p>
      <Card title="Your plans">
        {active.length ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {active.map((run) => (
              <RunCard key={run.id} run={run} />
            ))}
          </div>
        ) : (
          <Empty>You have no active plan. Choose one above.</Empty>
        )}
      </Card>
      {selected && (
        <Confirm plan={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

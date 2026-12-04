import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/services/api";
import { Button, Card, Empty, inputClass } from "@/dashboard/ui";
import { useAdminData } from "../hooks";
import { dollars, day } from "../format";
import Pager from "../Pager";

function LowerResult({ run, onDone }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const save = async () => {
    const n = Number(value);
    if (value.trim() === "" || !Number.isFinite(n)) {
      setProblem("Enter a percent, e.g. 8.");
      return;
    }
    setBusy(true);
    setProblem("");
    try {
      await api(`/admin/runs/${run.id}/result`, {
        method: "PUT",
        body: { resultPercent: n },
      });
      toast.success("Saved. The user's profit now grows toward this percent.");
      setValue("");
      onDone();
    } catch (err) {
      setProblem(err.fields?.resultPercent || err.message);
    }
    setBusy(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="number"
        step="0.01"
        placeholder={`Pay % (max ${run.capPercent})`}
        aria-label={`Percent for ${run.name}`}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className={`${inputClass} !w-44`}
      />
      <Button variant="outline" onClick={save} disabled={busy}>
        {busy ? "Saving…" : "Change percent"}
      </Button>
      {problem && (
        <span role="alert" className="text-14 text-[#f3b49c]">
          {problem}
        </span>
      )}
    </div>
  );
}

export default function Runs() {
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0);
  const { data, error, loading } = useAdminData(
    `/admin/runs?page=${page}&t=${tick}`,
  );
  if (error) return <Empty>{error}</Empty>;
  if (!data)
    return <p className="text-muted/60">{loading ? "Loading…" : ""}</p>;

  return (
    <Card title="Plans and bots">
      <p className="mb-4 text-14 text-muted/70">
        Users watch their profit grow every day. They move it to their wallet
        themselves when the plan ends (the bot can be stopped any time). The fee
        on profit is set in Settings. If real trading does worse than a plan
        promised, lower the percent here and the user's profit follows.
      </p>
      {data.runs.length ? (
        <>
          <ul className="divide-y divide-white/[0.06]">
            {data.runs.map((run) => (
              <li key={run.id} className="space-y-2 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-16 text-white">
                    {run.name}{" "}
                    <span className="text-muted">{dollars(run.amount)}</span>
                  </p>
                  <p className="text-14 text-muted/70">
                    {run.user?.email ?? "Deleted user"}
                    {run.endsAt ? `, ends ${day(run.endsAt)}` : ""}
                  </p>
                </div>
                {run.status === "active" ? (
                  <>
                    <p className="text-14 text-muted">
                      Profit so far {dollars(run.accrued)}
                      {run.kind === "bot"
                        ? `, moves up or down by up to $${run.maxMove} every ${run.tickSeconds}s`
                        : `, pays ${run.targetPercent}% (max ${run.capPercent}%)${run.matured ? ", ended" : ""}`}
                    </p>
                    {run.kind !== "bot" && (
                      <LowerResult
                        run={run}
                        onDone={() => setTick((t) => t + 1)}
                      />
                    )}
                  </>
                ) : (
                  <p className="text-14 text-muted">
                    Moved to wallet {day(run.settledAt)}: profit{" "}
                    {dollars(run.profit)}, fee {dollars(run.fee)}, user received{" "}
                    {dollars(run.payout)}.
                  </p>
                )}
              </li>
            ))}
          </ul>
          <Pager
            page={data.page}
            perPage={data.perPage}
            total={data.total}
            onPage={setPage}
          />
        </>
      ) : (
        <Empty>No plans started yet.</Empty>
      )}
    </Card>
  );
}

import { Link } from "react-router-dom";
import { useWallet } from "@/context/WalletContext";
import BalanceCard from "../BalanceCard";
import RunCard from "../RunCard";
import Transactions from "../Transactions";
import { useNow } from "@/context/WalletContext";
import { accruedAt, cash, signedExact } from "../format";
import { Card, Empty } from "../ui";

export default function Overview() {
  const { data, error } = useWallet();
  const now = useNow();
  if (error) return <Empty>{error}</Empty>;
  if (!data) return <p className="text-muted/60">Loading…</p>;

  const active = data.runs.filter((r) => r.status === "active");
  const closed = data.runs.filter((r) => r.status === "settled");
  const growing = active.reduce((sum, r) => sum + accruedAt(r, now), 0);

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <div className="space-y-4 xl:order-2">
        <BalanceCard />
        <Card
          title="Recent activity"
          className="hidden xl:block"
          action={
            <Link to="/dashboard/wallet" className="text-14 text-primary">
              See all
            </Link>
          }
        >
          <Transactions limit={4} />
        </Card>
      </div>

      <div className="min-w-0 space-y-4 xl:order-1 xl:col-span-2">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            ["In active plans", cash(data.invested)],
            ["Profit so far", signedExact(growing)],
            ["Plans closed", closed.length],
          ].map(([label, number], i) => (
            <div
              key={label}
              className={`rounded-2xl border border-white/[0.08] bg-[#121722] p-4 ${i === 0 ? "col-span-2 sm:col-span-1" : ""}`}
            >
              <dt className="text-14 text-muted/60">{label}</dt>
              <dd className="mt-1 text-24 font-medium text-white">{number}</dd>
            </div>
          ))}
        </dl>

        <Card
          title="Your plans and bot"
          action={
            <Link to="/dashboard/plans" className="text-14 text-primary">
              Choose a plan
            </Link>
          }
        >
          {active.length ? (
            <div className="grid gap-3 lg:grid-cols-2">
              {active.map((run) => (
                <RunCard key={run.id} run={run} />
              ))}
            </div>
          ) : (
            <Empty>
              {data.balance > 0
                ? "No active plan yet. Choose one to put your balance to work."
                : "Add money to your wallet, then choose a plan."}
            </Empty>
          )}
        </Card>

        <Card title="Recent activity" className="xl:hidden">
          <Transactions limit={5} />
        </Card>
      </div>
    </div>
  );
}

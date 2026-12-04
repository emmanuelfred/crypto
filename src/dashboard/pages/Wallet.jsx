import { useEffect } from "react";
import { useWallet } from "@/context/WalletContext";
import BalanceCard from "../BalanceCard";
import Transactions from "../Transactions";
import { Card, Empty } from "../ui";

export default function Wallet() {
  const { data, error, refresh } = useWallet();
  useEffect(() => {
    refresh();
  }, [refresh]);
  if (error) return <Empty>{error}</Empty>;
  if (!data) return <p className="text-muted/60">Loading…</p>;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <BalanceCard />
      </div>
      <Card title="Activity" className="lg:col-span-3">
        <Transactions />
      </Card>
    </div>
  );
}

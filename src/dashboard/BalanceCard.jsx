import { Link } from "react-router-dom";
import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { cash } from "./format";

export default function BalanceCard({ className = "" }) {
  const { data } = useWallet();
  const action =
    "flex flex-col items-center gap-1.5 rounded-xl bg-darkmode px-2 py-3 text-14 text-white hover:bg-darkmode/85";
  return (
    <section
      className={`rounded-2xl bg-primary p-5 text-darkmode ${className}`}
    >
      <h2 className="text-14 font-medium">Wallet balance</h2>
      <p className="mt-1 text-40 font-bold tabular-nums">
        {data ? cash(data.balance) : "…"}
      </p>
      <p className="text-14">Available to start a plan or withdraw</p>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Link to="/dashboard/deposit" className={action}>
          <ArrowDownToLine className="h-5 w-5 text-primary" />
          Add money
        </Link>
        <Link to="/dashboard/withdraw" className={action}>
          <ArrowUpFromLine className="h-5 w-5 text-primary" />
          Withdraw
        </Link>
      </div>
    </section>
  );
}

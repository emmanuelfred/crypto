import { useWallet } from "@/context/WalletContext";
import { cash } from "./format";
import { Empty } from "./ui";

export default function Transactions({ limit }) {
  const { data } = useWallet();
  const items = (data?.transactions ?? []).slice(0, limit);
  if (!items.length) return <Empty>Your activity will show here.</Empty>;

  return (
    <ul className="divide-y divide-white/[0.06]">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex items-center justify-between gap-3 py-3"
        >
          <div className="min-w-0">
            <p className="text-16 text-white">{item.label}</p>
            <p className="truncate text-14 text-muted/60">
              {item.detail ? `${item.detail}, ` : ""}
              {new Date(item.createdAt).toLocaleDateString()}
            </p>
          </div>
          <p className="whitespace-nowrap text-16 tabular-nums text-white">
            {item.amount >= 0 ? "+" : "−"}
            {cash(Math.abs(item.amount))}
          </p>
        </li>
      ))}
    </ul>
  );
}

import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/services/api";
import { Button, Card, Empty, inputClass } from "@/dashboard/ui";
import { useAdminData } from "../hooks";
import { dollars, day } from "../format";
import Pager from "../Pager";

function Pending({ w, onDone }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const act = async (kind) => {
    setBusy(true);
    try {
      await api(`/admin/withdrawals/${w.id}/${kind}`, {
        method: "POST",
        body: kind === "approve" ? { txHash: text } : { note: text },
      });
      toast.success(
        kind === "approve" ? "Marked as paid" : "Returned to the user's wallet",
      );
      onDone();
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  };
  return (
    <div className="mt-2 space-y-2">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Reference or hash (when paying) or reason (when rejecting)"
        aria-label="Transaction hash or reason"
        className={inputClass}
      />
      <div className="flex gap-2">
        <Button onClick={() => act("approve")} disabled={busy}>
          Mark as paid
        </Button>
        <Button variant="outline" onClick={() => act("reject")} disabled={busy}>
          Reject and refund
        </Button>
      </div>
    </div>
  );
}

export default function Withdrawals() {
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0);
  const { data, error, loading } = useAdminData(
    `/admin/withdrawals?page=${page}&t=${tick}`,
  );
  if (error) return <Empty>{error}</Empty>;
  if (!data)
    return <p className="text-muted/60">{loading ? "Loading…" : ""}</p>;

  return (
    <Card
      title={`Withdrawals${data.pending ? ` (${data.pending} waiting)` : ""}`}
    >
      <p className="mb-4 text-14 text-muted/70">
        Send the money from your own wallet to the address shown, then paste the
        transaction hash and mark it paid. Rejecting puts the money back in the
        user's balance.
      </p>
      {data.withdrawals.length ? (
        <>
          <ul className="divide-y divide-white/[0.06]">
            {data.withdrawals.map((w) => (
              <li key={w.id} className="py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-16 text-white">
                    {dollars(w.amount)}{" "}
                    <span className="text-muted">in {w.coinLabel}</span>
                    {w.fee > 0 && (
                      <span className="text-muted/70">
                        {" "}
                        (pay {dollars(w.net)} after {dollars(w.fee)} fee)
                      </span>
                    )}
                  </p>
                  <p className="text-14 text-muted/70">
                    {w.user?.email ?? "Deleted user"}, {day(w.createdAt)}
                  </p>
                </div>
                {w.bank ? (
                  <p className="mt-1 text-14 text-muted">
                    Pay{" "}
                    <span className="text-white">
                      ₦{w.bank.ngnAmount.toLocaleString("en-NG")}
                    </span>{" "}
                    to {w.bank.accountName}, {w.bank.bankName},{" "}
                    {w.bank.accountNumber}
                  </p>
                ) : (
                  <p className="mt-1 break-all text-14 text-muted">
                    {w.address}
                  </p>
                )}
                {w.status === "pending" ? (
                  <Pending w={w} onDone={() => setTick((t) => t + 1)} />
                ) : (
                  <p className="mt-1 text-14 text-muted/70">
                    {w.status === "paid"
                      ? `Paid${w.txHash ? `, hash ${w.txHash}` : ""}`
                      : `Rejected${w.note ? `: ${w.note}` : ""}`}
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
        <Empty>No withdrawal requests yet.</Empty>
      )}
    </Card>
  );
}

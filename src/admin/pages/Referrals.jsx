import { useState } from "react";
import { Card, Empty } from "@/dashboard/ui";
import { useAdminData } from "../hooks";
import { day, dollars } from "../format";
import Pager from "../Pager";

export default function Referrals() {
  const [page, setPage] = useState(1);
  const { data, error, loading } = useAdminData(
    `/admin/referrals?page=${page}`,
  );
  if (error) return <Empty>{error}</Empty>;
  if (!data)
    return <p className="text-muted/60">{loading ? "Loading…" : ""}</p>;
  return (
    <Card title="Bonuses recorded">
      <p className="mb-4 text-14 text-muted/70">
        {data.total} {data.total === 1 ? "bonus" : "bonuses"},{" "}
        {dollars(data.totalAmount)} in total. Each row keeps the amount that was
        set on the day it was earned.
      </p>
      {data.referrals.length ? (
        <>
          <div className={`overflow-x-auto ${loading ? "opacity-60" : ""}`}>
            <table className="w-full min-w-[640px] text-left text-14">
              <thead className="text-muted/60">
                <tr>
                  <th className="pb-2 pr-3 font-normal">Invited by</th>
                  <th className="pb-2 pr-3 font-normal">New user</th>
                  <th className="pb-2 pr-3 text-right font-normal">Bonus</th>
                  <th className="pb-2 font-normal">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {data.referrals.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-3">
                      <p className="text-white">
                        {r.referrer?.name ?? "Deleted user"}
                      </p>
                      <p className="text-muted/60">{r.referrer?.email}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="text-white">
                        {r.referred?.name ?? "Deleted user"}
                      </p>
                      <p className="text-muted/60">{r.referred?.email}</p>
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums">
                      {dollars(r.amount)}
                    </td>
                    <td className="py-3 text-muted">{day(r.at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pager
            page={data.page}
            perPage={data.perPage}
            total={data.total}
            onPage={setPage}
          />
        </>
      ) : (
        <Empty>No referral bonuses yet.</Empty>
      )}
    </Card>
  );
}

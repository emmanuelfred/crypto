import { useEffect, useState } from "react";
import { Card, Empty, inputClass } from "@/dashboard/ui";
import { useAdminData } from "../hooks";
import { day, dollars } from "../format";
import Pager from "../Pager";

const Tag = ({ children, tone = "plain" }) => (
  <span
    className={`rounded-full px-2.5 py-0.5 text-[0.75rem] ${
      tone === "good"
        ? "bg-primary/15 text-primary"
        : tone === "warn"
          ? "bg-[#2b2413] text-[#f6d68a]"
          : "bg-white/10 text-muted"
    }`}
  >
    {children}
  </span>
);

export default function Users() {
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Wait until typing pauses before asking the server.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(typed.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [typed]);

  const { data, error, loading } = useAdminData(
    `/admin/users?page=${page}&search=${encodeURIComponent(search)}`,
  );

  return (
    <Card>
      <input
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        placeholder="Search by name or email"
        aria-label="Search users"
        maxLength={60}
        className={`${inputClass} mb-4 max-w-md`}
      />
      {error ? (
        <Empty>{error}</Empty>
      ) : !data ? (
        <p className="text-muted/60">{loading ? "Loading…" : ""}</p>
      ) : data.users.length ? (
        <>
          <p className="mb-3 text-14 text-muted/60">{data.total} users</p>
          <div className={`overflow-x-auto ${loading ? "opacity-60" : ""}`}>
            <table className="w-full min-w-[720px] text-left text-14">
              <thead className="text-muted/60">
                <tr>
                  <th className="pb-2 pr-3 font-normal">User</th>
                  <th className="pb-2 pr-3 font-normal">Status</th>
                  <th className="pb-2 pr-3 font-normal">Referred by</th>
                  <th className="pb-2 pr-3 text-right font-normal">Friends</th>
                  <th className="pb-2 pr-3 text-right font-normal">Earned</th>
                  <th className="pb-2 font-normal">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {data.users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-3">
                      <p className="text-white">{u.name}</p>
                      <p className="text-muted/60">{u.email}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-wrap gap-1">
                        {u.emailVerified ? (
                          <Tag tone="good">Confirmed</Tag>
                        ) : (
                          <Tag tone="warn">Not confirmed</Tag>
                        )}
                        {u.google && <Tag>Google</Tag>}
                        {u.role === "admin" && <Tag tone="good">Admin</Tag>}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-muted">
                      {u.referredBy ? u.referredBy.name : "-"}
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums">
                      {u.referrals}
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums">
                      {dollars(u.earned)}
                    </td>
                    <td className="py-3 text-muted">{day(u.joinedAt)}</td>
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
        <Empty>No users match.</Empty>
      )}
    </Card>
  );
}

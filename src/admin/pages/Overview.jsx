import { Link } from "react-router-dom";
import { Card, Empty } from "@/dashboard/ui";
import { useAdminData } from "../hooks";
import { dollars } from "../format";

const Stat = ({ label, value, note }) => (
  <Card>
    <p className="text-14 text-muted/70">{label}</p>
    <p className="mt-1 text-24 font-medium tabular-nums text-white">{value}</p>
    {note && <p className="mt-1 text-14 text-muted/50">{note}</p>}
  </Card>
);

export default function Overview() {
  const { data, error, loading } = useAdminData("/admin/overview");
  if (loading) return <p className="text-muted/60">Loading…</p>;
  if (error) return <Empty>{error}</Empty>;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Stat
          label="Users"
          value={data.users}
          note={`${data.confirmedUsers} confirmed their email`}
        />
        <Stat label="New this week" value={data.newUsersThisWeek} />
        <Stat
          label="Referral bonus per friend"
          value={dollars(data.referralBonus)}
          note="Change it in Settings"
        />
        <Stat label="Referral bonuses recorded" value={data.referralsPaid} />
        <Stat label="Total bonuses" value={dollars(data.referralTotal)} />
      </div>
      <Card
        title="Top referrers"
        action={
          <Link
            to="/admin/referrals"
            className="text-14 text-primary hover:underline"
          >
            See all referrals
          </Link>
        }
      >
        {data.topReferrers.length ? (
          <ul className="divide-y divide-white/[0.06]">
            {data.topReferrers.map((row) => (
              <li
                key={row.email}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-16 text-white">{row.name}</p>
                  <p className="truncate text-14 text-muted/60">{row.email}</p>
                </div>
                <p className="text-right text-14 tabular-nums text-muted">
                  {row.count} {row.count === 1 ? "friend" : "friends"}
                  <br />
                  <span className="text-white">{dollars(row.earned)}</span>
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No referrals yet.</Empty>
        )}
      </Card>
    </div>
  );
}

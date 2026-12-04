import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { api } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { cash } from "../format";
import { Button, Card } from "../ui";
import AccountSecurity from "../AccountSecurity";
import InstallApp from "../InstallApp";

export default function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [referrals, setReferrals] = useState(null);
  const [failed, setFailed] = useState(false);

  // Real data from the server.
  useEffect(() => {
    api("/referrals/me")
      .then(setReferrals)
      .catch(() => setFailed(true));
  }, []);

  const signOut = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="space-y-4">
        <Card title="Profile">
          <p className="text-18 text-white">{user.name}</p>
          <p className="text-14 text-muted/60">{user.email}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {user.role === "admin" && (
              <Link
                to="/admin"
                className="inline-flex rounded-xl border border-primary/60 px-4 py-2.5 text-14 font-medium text-primary hover:bg-primary/10"
              >
                Admin portal
              </Link>
            )}
            <Button variant="quiet" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </Card>
        <Card title="Money">
          <div className="flex flex-wrap gap-2">
            {[
              ["/dashboard/deposit", "Add money"],
              ["/dashboard/withdraw", "Withdraw"],
              ["/dashboard/referrals", "Referrals"],
            ].map(([to, label]) => (
              <Link
                key={to}
                to={to}
                className="rounded-xl border border-primary/60 px-4 py-2.5 text-14 font-medium text-primary hover:bg-primary/10"
              >
                {label}
              </Link>
            ))}
          </div>
          <p className="mt-3 text-14 text-muted/70">
            {referrals
              ? `${referrals.invitedCount} friends invited, ${cash(referrals.earned)} earned in bonuses.`
              : failed
                ? "Could not load your referrals."
                : "Loading…"}
          </p>
        </Card>
      </div>
      <div className="space-y-4">
        <InstallApp />
        <AccountSecurity />
        <Card title="Help">
          <div className="flex flex-wrap gap-2">
            <Link
              to="/docs"
              className="rounded-xl border border-white/15 px-4 py-2.5 text-14 text-white hover:bg-white/5"
            >
              Help centre
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-white/15 px-4 py-2.5 text-14 text-white hover:bg-white/5"
            >
              Back to website
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

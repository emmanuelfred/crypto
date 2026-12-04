import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Coins,
  Gift,
  Layers,
  LineChart,
  Banknote,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import Logo from "@/components/Layout/Header/Logo";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import { useAuth } from "@/context/AuthContext";

const NAV = [
  { to: "/admin", label: "Overview", Icon: LayoutDashboard },
  { to: "/admin/users", label: "Users", Icon: Users },
  { to: "/admin/plans", label: "Plans", Icon: Layers },
  { to: "/admin/runs", label: "Results", Icon: LineChart },
  { to: "/admin/withdrawals", label: "Withdrawals", Icon: Banknote },
  { to: "/admin/referrals", label: "Referrals", Icon: Gift },
  { to: "/admin/payments", label: "Payments", Icon: Coins },
  { to: "/admin/settings", label: "Settings", Icon: Settings },
];

export default function AdminLayout() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const page =
    NAV.find((item) => item.to === pathname.replace(/\/$/, "")) ?? NAV[0];
  useDocumentTitle(`Admin: ${page.label}`);
  const signOut = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-white lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-white/[0.08] bg-[#0b0f19] p-5 lg:flex">
        <Logo />
        <p className="mt-6 px-4 text-14 text-muted/60">Admin portal</p>
        <nav aria-label="Admin" className="mt-2 flex flex-col gap-1">
          {NAV.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-16 ${
                  isActive
                    ? "bg-primary text-darkmode"
                    : "text-muted hover:bg-white/5"
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 px-4 text-14 text-muted/70">
          <p className="truncate">{user.email}</p>
          <Link to="/dashboard" className="hover:text-primary">
            My dashboard
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="text-left hover:text-primary"
          >
            Sign out
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#070b14]/95 px-4 py-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur lg:px-8">
        <div className="lg:hidden">
          <Logo compact />
        </div>
        <h1 className="text-24 font-medium">{page.label}</h1>
        <Link
          to="/dashboard"
          className="text-14 text-muted hover:text-primary lg:hidden"
        >
          My dashboard
        </Link>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 pt-5 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:px-8 lg:pb-10">
        <Outlet />
      </main>

      <nav
        aria-label="Admin"
        className="fixed inset-x-0 bottom-0 z-40 flex overflow-x-auto border-t border-white/10 bg-[#0b0f19]/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {NAV.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `flex min-h-[64px] min-w-[76px] flex-1 flex-col items-center justify-center gap-1 text-[0.75rem] ${
                isActive ? "text-primary" : "text-muted/60"
              }`
            }
          >
            <Icon className="h-6 w-6" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Bot,
  Gift,
  Home,
  Layers,
  ShieldCheck,
  User,
  Wallet,
} from "lucide-react";
import Logo from "@/components/Layout/Header/Logo";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import { useAuth } from "@/context/AuthContext";
import { WalletProvider, useWallet } from "@/context/WalletContext";
import { cash } from "./format";

// Order matters: the bot sits in the middle of the phone's bottom bar.
const NAV = [
  { to: "/dashboard", label: "Home", title: "Overview", Icon: Home },
  { to: "/dashboard/plans", label: "Plans", title: "Plans", Icon: Layers },
  { to: "/dashboard/bot", label: "Bot", title: "Trading bot", Icon: Bot },
  { to: "/dashboard/wallet", label: "Wallet", title: "Wallet", Icon: Wallet },
  { to: "/dashboard/account", label: "Account", title: "Account", Icon: User },
  // Reached from "Add money" and the Account page.
  {
    to: "/dashboard/deposit",
    label: "Deposit",
    title: "Add money",
    Icon: ArrowDownToLine,
    desktopOnly: true,
  },
  {
    to: "/dashboard/withdraw",
    label: "Withdraw",
    title: "Withdraw",
    Icon: ArrowUpFromLine,
    desktopOnly: true,
  },
  // Reached from the Account page on phones.
  {
    to: "/dashboard/referrals",
    label: "Referrals",
    title: "Referrals",
    Icon: Gift,
    desktopOnly: true,
  },
];
const BOTTOM = NAV.filter((item) => !item.desktopOnly);

function Shell() {
  const { pathname } = useLocation();
  const { data } = useWallet();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => {
    await logout();
    navigate("/");
  };
  const page =
    NAV.find((item) => item.to === pathname.replace(/\/$/, "")) ?? NAV[0];
  useDocumentTitle(page.title);

  return (
    <div className="min-h-screen bg-[#070b14] text-white lg:pl-64">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-white/[0.08] bg-[#0b0f19] p-5 lg:flex">
        <Logo />
        <nav aria-label="Dashboard" className="mt-10 flex flex-col gap-1">
          {NAV.map(({ to, title, Icon }) => (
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
              {title}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 px-4 text-14 text-muted/70">
          {user.role === "admin" && (
            <Link
              to="/admin"
              className="flex items-center gap-2 text-primary hover:underline"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin portal
            </Link>
          )}
          <Link to="/" className="hover:text-primary">
            Back to website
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

      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#070b14]/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        {data?.sandbox && (
          <p className="bg-[#2b2413] px-4 py-1.5 text-center text-14 text-[#f6d68a]">
            Test mode: deposits use the payment sandbox. No real money.
          </p>
        )}
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <div className="min-w-0 lg:hidden">
            <Logo compact />
          </div>
          <h1 className="hidden text-24 font-medium lg:block">{page.title}</h1>
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard/wallet"
              className="rounded-full border border-white/15 px-4 py-1.5 text-14 tabular-nums hover:border-primary"
            >
              {data ? cash(data.balance) : "…"}
            </Link>
            <Link
              to="/dashboard/account"
              aria-label="Account"
              className="grid h-9 w-9 place-items-center rounded-full bg-primary text-14 font-bold text-darkmode"
            >
              {user.name.charAt(0)}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 pt-5 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:px-8 lg:pb-10">
        <h1 className="mb-4 text-24 font-medium lg:hidden">{page.title}</h1>
        <Outlet />
      </main>

      {/* Phone and tablet bottom bar */}
      <nav
        aria-label="Dashboard"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-white/10 bg-[#0b0f19]/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {BOTTOM.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `flex min-h-[64px] flex-col items-center justify-end gap-1 pb-2 text-[0.75rem] ${
                isActive ? "text-primary" : "text-muted/60"
              }`
            }
          >
            {label === "Bot" ? (
              <span className="-mt-6 grid h-14 w-14 place-items-center rounded-full border-4 border-[#070b14] bg-primary text-darkmode">
                <Icon className="h-6 w-6" />
              </span>
            ) : (
              <Icon className="h-6 w-6" />
            )}
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default function DashboardLayout() {
  return (
    <WalletProvider>
      <Shell />
    </WalletProvider>
  );
}

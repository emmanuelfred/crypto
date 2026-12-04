import { Navigate, Route, Routes } from "react-router-dom";
import DashboardLayout from "./DashboardLayout";
import Overview from "./pages/Overview";
import Plans from "./pages/Plans";
import Bot from "./pages/Bot";
import Wallet from "./pages/Wallet";
import Account from "./pages/Account";
import Referrals from "./pages/Referrals";
import Withdraw from "./pages/Withdraw";
import Deposit from "./pages/Deposit";

// Needs a signed-in user (see ProtectedRoute in App.jsx). Money is sample data.
export default function Dashboard() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index element={<Overview />} />
        <Route path="plans" element={<Plans />} />
        <Route path="bot" element={<Bot />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="account" element={<Account />} />
        <Route path="referrals" element={<Referrals />} />
        <Route path="withdraw" element={<Withdraw />} />
        <Route path="deposit" element={<Deposit />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}

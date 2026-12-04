import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "./AdminLayout";
import Overview from "./pages/Overview";
import Users from "./pages/Users";
import Referrals from "./pages/Referrals";
import Plans from "./pages/Plans";
import Runs from "./pages/Runs";
import Withdrawals from "./pages/Withdrawals";
import Payments from "./pages/Payments";
import Settings from "./pages/Settings";

export default function Admin() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Overview />} />
        <Route path="users" element={<Users />} />
        <Route path="plans" element={<Plans />} />
        <Route path="runs" element={<Runs />} />
        <Route path="withdrawals" element={<Withdrawals />} />
        <Route path="payments" element={<Payments />} />
        <Route path="referrals" element={<Referrals />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}

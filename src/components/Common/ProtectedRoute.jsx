import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

// Pages inside need a signed-in user; others go to the sign-in page.
export default function ProtectedRoute({ children, admin = false }) {
  const { status, user } = useAuth();
  const location = useLocation();
  if (status === "loading") {
    return (
      <div className="grid min-h-screen place-items-center bg-darkmode text-muted/60">
        Loading…
      </div>
    );
  }
  if (status === "out") {
    return (
      <Navigate to="/signin" replace state={{ from: location.pathname }} />
    );
  }
  // Only the server really protects admin data; this just hides the pages.
  if (admin && user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }
  return children ?? <Outlet />;
}

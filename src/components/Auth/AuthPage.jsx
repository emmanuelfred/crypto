import { Navigate } from "react-router-dom";
import Breadcrumb from "@/components/Common/Breadcrumb";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import { useAuth } from "@/context/AuthContext";

// Shared frame for sign in, sign up, and the password pages.
export default function AuthPage({
  title,
  children,
  redirectIfSignedIn = true,
}) {
  const { user } = useAuth();
  useDocumentTitle(title);
  if (user && redirectIfSignedIn) return <Navigate to="/dashboard" replace />;
  return (
    <>
      <Breadcrumb pageName={title} />
      <div className="mx-auto max-w-md px-5 pb-20 text-center">{children}</div>
    </>
  );
}

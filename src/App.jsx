import { Suspense, lazy } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Header from "@/components/Layout/Header";
import Footer from "@/components/Layout/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import ScrollManager from "@/components/ScrollManager";
import Aoscompo from "@/utils/aos";
import Home from "@/pages/Home";
import SignInPage from "@/pages/SignInPage";
import SignUpPage from "@/pages/SignUpPage";
import DocumentationPage from "@/pages/DocumentationPage";
import NotFoundPage from "@/pages/NotFoundPage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import VerifyEmailPage from "@/pages/VerifyEmailPage";
import ChatBot from "@/components/ChatBot";
import ProtectedRoute from "@/components/Common/ProtectedRoute";
import { AuthProvider } from "@/context/AuthContext";
import { PlansProvider } from "@/context/PlansContext";

const Dashboard = lazy(() => import("@/dashboard"));
const Admin = lazy(() => import("@/admin"));

// The public website: header, page, footer.
function Website() {
  return (
    <>
      <Aoscompo>
        <Header />
        <Outlet />
        <Footer />
      </Aoscompo>
      <ScrollToTop />
    </>
  );
}

// Old "/documentation" links still work.
function OldDocs() {
  const { hash } = useLocation();
  return <Navigate to={`/docs${hash}`} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <PlansProvider>
        <ScrollManager />
        <Routes>
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute admin>
                <Suspense
                  fallback={<div className="min-h-screen bg-darkmode" />}
                >
                  <Admin />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute>
                <Suspense
                  fallback={<div className="min-h-screen bg-darkmode" />}
                >
                  <Dashboard />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route element={<Website />}>
            <Route path="/" element={<Home />} />
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/docs" element={<DocumentationPage />} />
            <Route path="/documentation" element={<OldDocs />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
        <ChatBot />
        <Toaster containerStyle={{ zIndex: 99999 }} />
      </PlansProvider>
    </AuthProvider>
  );
}

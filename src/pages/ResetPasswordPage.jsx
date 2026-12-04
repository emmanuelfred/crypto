import ResetPassword from "@/components/Auth/ResetPassword";
import AuthPage from "@/components/Auth/AuthPage";

export default function ResetPasswordPage() {
  return (
    <AuthPage title="Reset Password" redirectIfSignedIn={false}>
      <ResetPassword />
    </AuthPage>
  );
}

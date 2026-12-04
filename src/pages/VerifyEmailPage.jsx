import VerifyEmail from "@/components/Auth/VerifyEmail";
import AuthPage from "@/components/Auth/AuthPage";

export default function VerifyEmailPage() {
  return (
    <AuthPage title="Confirm Email" redirectIfSignedIn={false}>
      <VerifyEmail />
    </AuthPage>
  );
}

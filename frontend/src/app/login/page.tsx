import { getTranslations } from "next-intl/server";

import { AuthCard } from "@/features/auth/components/auth-card";
import { LoginForm } from "@/features/auth/components/login-form";

export default async function LoginPage() {
  const t = await getTranslations("auth");

  return (
    <AuthCard title={t("signIn")} description={t("loginDescription")}>
      <LoginForm />
    </AuthCard>
  );
}

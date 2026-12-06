import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { PageViewTracker } from "@/modules/traffic/components/page-view-tracker";
import { RegisterForm } from "@/modules/auth/components/register-form";
import { RedirectIfAuthenticated } from "@/modules/auth/components/redirect-if-authenticated";

export default function RegisterPage() {
  const t = useTranslations("auth.register");

  return (
    <div className="flex flex-col gap-6">
      <PageViewTracker view={{ page: "REGISTER" }} />
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t("subtitle")}
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}

import Link from "next/link";
import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { PageViewTracker } from "@/modules/traffic/components/page-view-tracker";
import { LoginForm } from "@/modules/auth/components/login-form";
import { RedirectIfAuthenticated } from "@/modules/auth/components/redirect-if-authenticated";

export default function LoginPage() {
  const t = useTranslations("auth.login");

  return (
    <div className="flex flex-col gap-6">
      <PageViewTracker view={{ page: "LOGIN" }} />
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t("subtitle")}
        </p>
      </div>
      <LoginForm />
      <Link
        href="/"
        className="text-center text-sm text-zinc-600 underline dark:text-zinc-400"
      >
        {t("aboutLink")}
      </Link>
    </div>
  );
}

import { useTranslations } from "next-intl";
import { DEMO_ACCOUNT_EMAIL, DEMO_ACCOUNT_PASSWORD } from "@/lib/demo-account";

export function LandingFooter() {
  const t = useTranslations("landing.footer");

  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-6 text-sm text-zinc-600 dark:text-zinc-400 sm:px-6">
        <p>{t("demoIntro")}</p>
        <p className="font-mono text-foreground">
          {DEMO_ACCOUNT_EMAIL} / {DEMO_ACCOUNT_PASSWORD}
        </p>
      </div>
    </footer>
  );
}

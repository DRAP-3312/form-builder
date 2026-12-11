import Link from "next/link";
import { useTranslations } from "next-intl";
import { getButtonClassName } from "@/components/ui/button";
import { DEMO_FORM_PATH } from "../constants";

export function LandingHero() {
  const t = useTranslations("landing.hero");

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 pb-12 pt-10 text-center sm:px-6 sm:pt-16">
      <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-5xl">
        {t("title")}
      </h1>
      <p className="max-w-2xl text-pretty text-base text-zinc-600 dark:text-zinc-400 sm:text-lg">
        {t("subtitle")}
      </p>
      <div className="flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
        <Link href="/register" className={getButtonClassName("primary", "w-full sm:w-auto")}>
          {t("primaryAction")}
        </Link>
        <Link href={DEMO_FORM_PATH} className={getButtonClassName("ghost", "w-full sm:w-auto")}>
          {t("exampleAction")}
        </Link>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        {t("hasAccount")}{" "}
        <Link href="/login" className="font-medium text-foreground underline">
          {t("loginLink")}
        </Link>
      </p>
    </section>
  );
}

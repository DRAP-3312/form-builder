import Link from "next/link";
import { useTranslations } from "next-intl";
import { getButtonClassName } from "@/components/ui/button";
import { SettingsMenu } from "@/modules/settings/components/settings-menu";

export function LandingHeader() {
  const t = useTranslations("landing.header");
  const common = useTranslations("common");

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-background/80 backdrop-blur dark:border-zinc-800">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <span className="text-lg font-semibold tracking-tight">{common("appName")}</span>
        <nav className="flex items-center gap-2 sm:gap-3">
          <SettingsMenu />
          <Link href="/login" className={getButtonClassName("ghost", "h-9")}>
            {t("login")}
          </Link>
        </nav>
      </div>
    </header>
  );
}

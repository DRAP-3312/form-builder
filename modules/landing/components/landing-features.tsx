import { useTranslations } from "next-intl";
import { FEATURE_KEYS } from "../constants";

export function LandingFeatures() {
  const t = useTranslations("landing.features");

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-12 sm:px-6">
      <h2 className="text-2xl font-semibold tracking-tight">{t("title")}</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURE_KEYS.map((key) => (
          <li
            key={key}
            className="flex flex-col gap-1 rounded-lg border border-zinc-300 p-4 dark:border-zinc-700"
          >
            <h3 className="font-medium">{t(`items.${key}.title`)}</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t(`items.${key}.description`)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

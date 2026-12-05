import { getTranslations } from "next-intl/server";
import { LanguageSelect } from "./language-select";
import { ThemeSelect } from "./theme-select";

export async function SettingsPanel() {
  const t = await getTranslations("settings");

  return (
    <section className="flex max-w-2xl flex-col gap-8">
      <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
      <LanguageSelect />
      <ThemeSelect />
    </section>
  );
}

"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { OptionGroup } from "@/components/ui/option-group";
import { LOCALES, type AppLocale } from "@/i18n/config";
import { setLocaleAction } from "../actions";

export function LanguageSelect() {
  const t = useTranslations("settings.language");
  const locale = useLocale() as AppLocale;
  const [isPending, startTransition] = useTransition();

  return (
    <OptionGroup
      legend={t("legend")}
      name="language"
      value={locale}
      disabled={isPending}
      onChange={(next) => startTransition(() => setLocaleAction(next))}
      options={LOCALES.map((option) => ({ value: option, label: t(option) }))}
    />
  );
}

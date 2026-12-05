"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { OptionGroup } from "@/components/ui/option-group";
import { DEFAULT_THEME_PREFERENCE, THEME_OPTIONS } from "../theme";
import {
  readThemePreference,
  saveThemePreference,
  subscribeToThemePreference,
} from "../theme-store";

export function ThemeSelect() {
  const t = useTranslations("settings.theme");
  const preference = useSyncExternalStore(
    subscribeToThemePreference,
    readThemePreference,
    () => DEFAULT_THEME_PREFERENCE,
  );

  return (
    <OptionGroup
      legend={t("legend")}
      name="theme"
      value={preference}
      onChange={saveThemePreference}
      options={THEME_OPTIONS.map((option) => ({ value: option, label: t(option) }))}
    />
  );
}

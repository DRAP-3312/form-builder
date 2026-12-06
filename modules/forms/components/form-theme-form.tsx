"use client";

import { useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { ThemeScope } from "@/components/ui/theme-scope";
import { updateFormThemeAction } from "../actions";
import { FORM_THEME_MODES } from "../schemas";
import { getThemeStyle, primaryButtonStyle, THEME_PRESETS } from "../theme";
import type { FormTheme } from "../types";

type FormThemeFormProps = {
  formId: string;
  initialTheme: FormTheme;
};

export function FormThemeForm({ formId, initialTheme }: FormThemeFormProps) {
  const t = useTranslations("forms.theme");
  const [theme, setTheme] = useState<FormTheme>(initialTheme);
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const saveTheme = (next: FormTheme) => {
    setServerError(null);
    startTransition(async () => {
      const result = await updateFormThemeAction(formId, next);
      if (result.message) {
        setServerError(result.message);
        return;
      }
      setSaved(true);
    });
  };

  const changeTheme = (changes: Partial<FormTheme>, delayMs: number) => {
    const next = { ...theme, ...changes };
    setTheme(next);
    setSaved(false);
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
    }
    saveTimer.current = setTimeout(() => saveTheme(next), delayMs);
  };

  const chooseColor = (color: string, delayMs: number) =>
    changeTheme({ primaryColor: color.toLowerCase() }, delayMs);

  return (
    <div className="flex flex-col gap-5" style={getThemeStyle(theme)}>
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">{t("modeGroup")}</legend>
        <div className="flex flex-wrap gap-2">
          {FORM_THEME_MODES.map((mode) => (
            <label key={mode} className="cursor-pointer">
              <input
                type="radio"
                name="form-theme-mode"
                value={mode}
                checked={theme.mode === mode}
                onChange={() => changeTheme({ mode }, 0)}
                className="peer sr-only"
              />
              <span className="inline-flex h-9 items-center rounded-md border border-zinc-300 px-3 text-sm peer-checked:border-foreground peer-checked:bg-zinc-100 peer-checked:font-medium peer-focus-visible:ring-2 peer-focus-visible:ring-foreground/40 dark:border-zinc-700 dark:peer-checked:bg-zinc-800">
                {t(`modes.${mode}`)}
              </span>
            </label>
          ))}
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          {t(`modeHints.${theme.mode}`)}
        </p>
      </fieldset>
      <div
        role="group"
        aria-label={t("group")}
        className="flex flex-wrap items-center gap-2"
      >
        {THEME_PRESETS.map((preset) => (
          <button
            key={preset.color}
            type="button"
            aria-label={t(`presets.${preset.id}`)}
            aria-pressed={theme.primaryColor === preset.color}
            onClick={() => chooseColor(preset.color, 0)}
            style={{ backgroundColor: preset.color }}
            className={`size-8 rounded-full border-2 transition ${
              theme.primaryColor === preset.color
                ? "border-foreground ring-2 ring-foreground/30"
                : "border-transparent"
            }`}
          />
        ))}
        <label className="ml-2 flex items-center gap-2 text-sm">
          {t("custom")}
          <input
            type="color"
            name="custom-color"
            value={theme.primaryColor}
            onChange={(event) => chooseColor(event.target.value, 600)}
            className="h-8 w-10 cursor-pointer rounded border border-zinc-300 bg-transparent dark:border-zinc-700"
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <ThemeScope
          mode={theme.mode}
          className="flex items-center gap-3 rounded-md border border-zinc-200 p-3 dark:border-zinc-800"
        >
          <span className="text-sm">{t("sample")}</span>
          <span
            className="inline-flex h-10 items-center rounded-md px-4 text-sm font-medium"
            style={primaryButtonStyle}
          >
            {t("preview")}
          </span>
        </ThemeScope>
        <span
          role="status"
          className="text-sm text-green-700 dark:text-green-400"
        >
          {isPending ? t("saving") : saved ? t("saved") : ""}
        </span>
      </div>
      {serverError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {serverError}
        </p>
      ) : null}
    </div>
  );
}

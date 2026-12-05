"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { updateFormThemeAction } from "../actions";
import { getThemeStyle, primaryButtonStyle, THEME_PRESETS } from "../theme";
import type { FormTheme } from "../types";

type FormThemeFormProps = {
  formId: string;
  initialTheme: FormTheme;
};

export function FormThemeForm({ formId, initialTheme }: FormThemeFormProps) {
  const t = useTranslations("forms.theme");
  const [primaryColor, setPrimaryColor] = useState(initialTheme.primaryColor);
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const chooseColor = (color: string) => {
    setPrimaryColor(color.toLowerCase());
    setSaved(false);
  };

  const handleSave = () => {
    setServerError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await updateFormThemeAction(formId, { primaryColor });
      if (result.message) {
        setServerError(result.message);
        return;
      }
      setSaved(true);
    });
  };

  return (
    <div className="flex flex-col gap-4" style={getThemeStyle({ primaryColor })}>
      <div role="group" aria-label={t("group")} className="flex flex-wrap items-center gap-2">
        {THEME_PRESETS.map((preset) => (
          <button
            key={preset.color}
            type="button"
            aria-label={t(`presets.${preset.id}`)}
            aria-pressed={primaryColor === preset.color}
            onClick={() => chooseColor(preset.color)}
            style={{ backgroundColor: preset.color }}
            className={`size-8 rounded-full border-2 transition ${
              primaryColor === preset.color
                ? "border-foreground ring-2 ring-foreground/30"
                : "border-transparent"
            }`}
          />
        ))}
        <label className="ml-2 flex items-center gap-2 text-sm">
          {t("custom")}
          <input
            type="color"
            value={primaryColor}
            onChange={(event) => chooseColor(event.target.value)}
            className="h-8 w-10 cursor-pointer rounded border border-zinc-300 bg-transparent dark:border-zinc-700"
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span
          className="inline-flex h-10 items-center rounded-md px-4 text-sm font-medium"
          style={primaryButtonStyle}
        >
          {t("preview")}
        </span>
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? t("saving") : t("save")}
        </Button>
      </div>
      {serverError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {serverError}
        </p>
      ) : null}
      {saved ? (
        <p role="status" className="text-sm text-green-700 dark:text-green-400">
          {t("saved")}
        </p>
      ) : null}
    </div>
  );
}

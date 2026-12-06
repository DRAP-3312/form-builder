"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { updateFormLimitAction } from "../actions";

type FormLimitFormProps = {
  formId: string;
  initialValue: boolean;
};

export function FormLimitForm({ formId, initialValue }: FormLimitFormProps) {
  const t = useTranslations("forms.settings.limit");
  const [enabled, setEnabled] = useState(initialValue);
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleChange = (next: boolean) => {
    const previous = enabled;
    setEnabled(next);
    setServerError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await updateFormLimitAction(formId, { limitOneResponse: next });
      if (result.message) {
        setEnabled(previous);
        setServerError(result.message);
        return;
      }
      setSaved(true);
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={enabled}
          disabled={isPending}
          onChange={(event) => handleChange(event.target.checked)}
          className="size-4 accent-foreground"
        />
        {t("label")}
      </label>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{t("hint")}</p>
      {serverError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {serverError}
        </p>
      ) : null}
      {saved ? (
        <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
          {t("saved")}
        </p>
      ) : null}
    </div>
  );
}

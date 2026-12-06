"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ThemeScope } from "@/components/ui/theme-scope";
import { validateSubmission } from "@/modules/fields/answer-schema";
import {
  FieldRenderer,
  type FieldInputValue,
} from "@/modules/fields/components/field-renderer";
import { getThemeStyle, primaryButtonStyle } from "@/modules/forms/theme";
import type { FormTheme } from "@/modules/forms/types";
import { useBuilderStore } from "../store-context";

type FormPreviewProps = {
  title: string;
  description: string | null;
  theme: FormTheme;
};

export function FormPreview({ title, description, theme }: FormPreviewProps) {
  const t = useTranslations("builder.preview");
  const fields = useBuilderStore((state) => state.fields);
  const [values, setValues] = useState<Record<string, FieldInputValue>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isValid, setIsValid] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateSubmission(fields, values);
    setIsValid(result.success);
    setErrors(result.success ? {} : result.errors);
  };

  return (
    <ThemeScope
      mode={theme.mode}
      className="mx-auto w-full max-w-xl rounded-lg border border-zinc-200 p-6 dark:border-zinc-800"
    >
    <form
      onSubmit={handleSubmit}
      noValidate
      style={getThemeStyle(theme)}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        {description ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {description}
          </p>
        ) : null}
      </div>
      {fields.length === 0 ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{t("empty")}</p>
      ) : (
        fields.map((field) => (
          <FieldRenderer
            key={field.id}
            field={field}
            value={values[field.id]}
            error={errors[field.id]}
            onChange={(value) =>
              setValues((current) => ({ ...current, [field.id]: value }))
            }
          />
        ))
      )}
      {isValid ? (
        <p role="status" className="text-sm text-green-700 dark:text-green-400">
          {t("valid")}
        </p>
      ) : null}
      <div>
        <Button
          type="submit"
          disabled={fields.length === 0}
          style={primaryButtonStyle}
        >
          {t("submit")}
        </Button>
      </div>
    </form>
    </ThemeScope>
  );
}

"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useValidationTranslator } from "@/i18n/use-validation-translator";
import {
  FORM_ERROR_KEY,
  validateSubmission,
} from "@/modules/fields/answer-schema";
import {
  FieldRenderer,
  type FieldInputValue,
} from "@/modules/fields/components/field-renderer";
import type { FormFieldDTO } from "@/modules/fields/types";
import { getThemeStyle, primaryButtonStyle } from "@/modules/forms/theme";
import type { FormTheme } from "@/modules/forms/types";
import { submitFormAction } from "../actions";

type PublicFormProps = {
  slug: string;
  title: string;
  description: string | null;
  fields: FormFieldDTO[];
  theme: FormTheme;
  allowAnother: boolean;
};

function focusFirstInvalidField(
  fields: FormFieldDTO[],
  errors: Record<string, string>,
) {
  const firstInvalid = fields.find((field) => errors[field.id]);
  if (!firstInvalid) {
    return;
  }
  requestAnimationFrame(() =>
    document.getElementById(`field-${firstInvalid.id}`)?.focus(),
  );
}

export function PublicForm({
  slug,
  title,
  description,
  fields,
  theme,
  allowAnother,
}: PublicFormProps) {
  const t = useTranslations("submissions.public");
  const translateValidation = useValidationTranslator();
  const [values, setValues] = useState<Record<string, FieldInputValue>>({});
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormMessage(null);

    const validation = validateSubmission(fields, values);
    if (!validation.success) {
      setErrors(validation.errors);
      setFormMessage(validation.errors[FORM_ERROR_KEY] ?? null);
      focusFirstInvalidField(fields, validation.errors);
      return;
    }
    setErrors({});

    startTransition(async () => {
      const result = await submitFormAction(slug, values, honeypot);
      if (result.success) {
        setSubmitted(true);
        return;
      }
      setErrors(result.errors ?? {});
      focusFirstInvalidField(fields, result.errors ?? {});
      setFormMessage(result.message ?? result.errors?.[FORM_ERROR_KEY] ?? null);
    });
  };

  const startAnotherResponse = () => {
    setValues({});
    setErrors({});
    setFormMessage(null);
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          {t("thanksTitle")}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t("thanksBody", { title })}
        </p>
        {allowAnother ? (
          <div className="mt-2">
            <Button variant="ghost" onClick={startAnotherResponse}>
              {t("another")}
            </Button>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6"
      style={getThemeStyle(theme)}
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {description}
          </p>
        ) : null}
      </div>
      {fields.map((field) => (
        <FieldRenderer
          key={field.id}
          field={field}
          value={values[field.id]}
          error={errors[field.id]}
          disabled={isPending}
          onChange={(value) =>
            setValues((current) => ({ ...current, [field.id]: value }))
          }
        />
      ))}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label>
          {t("honeypotLabel")}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </label>
      </div>
      {formMessage ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {translateValidation(formMessage)}
        </p>
      ) : null}
      <div>
        <Button type="submit" disabled={isPending} style={primaryButtonStyle}>
          {isPending ? t("pending") : t("submit")}
        </Button>
      </div>
    </form>
  );
}

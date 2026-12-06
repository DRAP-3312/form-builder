"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useValidationTranslator } from "@/i18n/use-validation-translator";
import type { FormFieldDTO } from "@/modules/fields/types";
import { useBuilderStore } from "../store-context";
import { ConfigEditor } from "./config-editor";

export function FieldSettings({ field }: { field: FormFieldDTO }) {
  const t = useTranslations("builder.panel");
  const fieldTypes = useTranslations("fields.types");
  const translateValidation = useValidationTranslator();
  const updateField = useBuilderStore((state) => state.updateField);
  const removeField = useBuilderStore((state) => state.removeField);
  const fieldError = useBuilderStore((state) => state.fieldErrors[field.id]);
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  const labelInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    labelInputRef.current?.focus();
    labelInputRef.current?.select();
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        {t("type", { type: fieldTypes(`${field.type}.label`) })}
      </p>
      <Field label={t("question")} htmlFor={`label-${field.id}`}>
        <Input
          id={`label-${field.id}`}
          ref={labelInputRef}
          value={field.label}
          onChange={(event) =>
            updateField(field.id, { label: event.target.value })
          }
        />
      </Field>
      <Field label={t("description")} htmlFor={`description-${field.id}`}>
        <Textarea
          id={`description-${field.id}`}
          className="min-h-16"
          value={field.description ?? ""}
          onChange={(event) =>
            updateField(field.id, { description: event.target.value })
          }
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name={`required-${field.id}`}
          checked={field.required}
          onChange={(event) =>
            updateField(field.id, { required: event.target.checked })
          }
          className="size-4 accent-foreground"
        />
        {t("required")}
      </label>
      <ConfigEditor
        field={field}
        onChange={(config) => updateField(field.id, { config })}
      />
      {fieldError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {translateValidation(fieldError)}
        </p>
      ) : null}
      <div className="flex flex-col gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        {confirmingRemoval ? (
          <>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t("removeWarning")}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="danger"
                onClick={() => void removeField(field.id)}
              >
                {t("removeConfirm")}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setConfirmingRemoval(false)}
              >
                {t("cancel")}
              </Button>
            </div>
          </>
        ) : (
          <div>
            <Button variant="ghost" onClick={() => setConfirmingRemoval(true)}>
              {t("remove")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

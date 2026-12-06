"use client";

import { useTranslations } from "next-intl";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { FormFieldDTO } from "@/modules/fields/types";
import { OptionsEditor } from "./options-editor";

type FieldConfig = FormFieldDTO["config"];

type ConfigEditorProps = {
  field: FormFieldDTO;
  onChange: (config: FieldConfig) => void;
};

function compact<T extends object>(config: T): T {
  return Object.fromEntries(
    Object.entries(config).filter(([, value]) => value !== undefined),
  ) as T;
}

function PlaceholderInput({
  fieldId,
  value,
  onChange,
}: {
  fieldId: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}) {
  const t = useTranslations("builder.config");
  const id = `placeholder-${fieldId}`;
  return (
    <Field label={t("placeholder")} htmlFor={id}>
      <Input
        id={id}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value || undefined)}
      />
    </Field>
  );
}

function NumberInput({
  fieldId,
  name,
  label,
  value,
  onChange,
}: {
  fieldId: string;
  name: string;
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}) {
  const id = `${name}-${fieldId}`;
  return (
    <Field label={label} htmlFor={id}>
      <Input
        id={id}
        type="number"
        value={value ?? ""}
        onChange={(event) =>
          onChange(
            event.target.value === "" ? undefined : Number(event.target.value),
          )
        }
      />
    </Field>
  );
}

export function ConfigEditor({ field, onChange }: ConfigEditorProps) {
  const t = useTranslations("builder.config");

  switch (field.type) {
    case "SHORT_TEXT":
    case "LONG_TEXT":
      return (
        <>
          <PlaceholderInput
            fieldId={field.id}
            value={field.config.placeholder}
            onChange={(placeholder) =>
              onChange(compact({ ...field.config, placeholder }))
            }
          />
          <NumberInput
            fieldId={field.id}
            name="max-length"
            label={t("maxLength")}
            value={field.config.maxLength}
            onChange={(maxLength) =>
              onChange(compact({ ...field.config, maxLength }))
            }
          />
        </>
      );
    case "EMAIL":
      return (
        <PlaceholderInput
          fieldId={field.id}
          value={field.config.placeholder}
          onChange={(placeholder) =>
            onChange(compact({ ...field.config, placeholder }))
          }
        />
      );
    case "NUMBER":
      return (
        <>
          <PlaceholderInput
            fieldId={field.id}
            value={field.config.placeholder}
            onChange={(placeholder) =>
              onChange(compact({ ...field.config, placeholder }))
            }
          />
          <NumberInput
            fieldId={field.id}
            name="min"
            label={t("min")}
            value={field.config.min}
            onChange={(min) => onChange(compact({ ...field.config, min }))}
          />
          <NumberInput
            fieldId={field.id}
            name="max"
            label={t("max")}
            value={field.config.max}
            onChange={(max) => onChange(compact({ ...field.config, max }))}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={field.config.integer ?? false}
              onChange={(event) =>
                onChange(
                  compact({
                    ...field.config,
                    integer: event.target.checked || undefined,
                  }),
                )
              }
              className="size-4 accent-foreground"
            />
            {t("integer")}
          </label>
        </>
      );
    case "SINGLE_CHOICE":
    case "MULTIPLE_CHOICE":
    case "DROPDOWN":
      return (
        <OptionsEditor
          options={field.config.options}
          onChange={(options) => onChange({ options })}
        />
      );
    case "DATE":
      return null;
  }
}

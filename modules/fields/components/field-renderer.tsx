"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useValidationTranslator } from "@/i18n/use-validation-translator";
import type { FormFieldDTO } from "../types";

export type FieldInputValue = string | string[];

type FieldRendererProps = {
  field: FormFieldDTO;
  value: FieldInputValue | undefined;
  onChange: (value: FieldInputValue) => void;
  error?: string;
  disabled?: boolean;
};

export function FieldRenderer({ field, value, onChange, error, disabled }: FieldRendererProps) {
  const t = useTranslations("fields");
  const translateValidation = useValidationTranslator();
  const errorText = translateValidation(error);
  const controlId = `field-${field.id}`;
  const text = typeof value === "string" ? value : "";
  const selected = Array.isArray(value) ? value : [];

  const label = (
    <>
      {field.label}
      {field.required ? (
        <span aria-hidden="true" className="text-red-600 dark:text-red-400">
          {" "}
          *
        </span>
      ) : null}
    </>
  );

  const isGroup = field.type === "SINGLE_CHOICE" || field.type === "MULTIPLE_CHOICE";

  const control = (() => {
    switch (field.type) {
      case "SHORT_TEXT":
        return (
          <Input
            id={controlId}
            type="text"
            value={text}
            placeholder={field.config.placeholder}
            maxLength={field.config.maxLength}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
          />
        );
      case "LONG_TEXT":
        return (
          <Textarea
            id={controlId}
            value={text}
            placeholder={field.config.placeholder}
            maxLength={field.config.maxLength}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
          />
        );
      case "EMAIL":
        return (
          <Input
            id={controlId}
            type="email"
            value={text}
            placeholder={field.config.placeholder}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
          />
        );
      case "NUMBER":
        return (
          <Input
            id={controlId}
            type="number"
            inputMode="decimal"
            value={text}
            placeholder={field.config.placeholder}
            min={field.config.min}
            max={field.config.max}
            step={field.config.integer ? 1 : "any"}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
          />
        );
      case "DATE":
        return (
          <Input
            id={controlId}
            type="date"
            value={text}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
          />
        );
      case "DROPDOWN":
        return (
          <Select
            id={controlId}
            value={text}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
          >
            <option value="">{t("selectPlaceholder")}</option>
            {field.config.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        );
      case "SINGLE_CHOICE":
        return (
          <div className="flex flex-col gap-2">
            {field.config.options.map((option) => (
              <label key={option} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name={controlId}
                  value={option}
                  checked={text === option}
                  disabled={disabled}
                  onChange={() => onChange(option)}
                  className="size-4 accent-[var(--form-primary,var(--foreground))]"
                />
                {option}
              </label>
            ))}
          </div>
        );
      case "MULTIPLE_CHOICE":
        return (
          <div className="flex flex-col gap-2">
            {field.config.options.map((option) => (
              <label key={option} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  value={option}
                  checked={selected.includes(option)}
                  disabled={disabled}
                  onChange={(event) =>
                    onChange(
                      event.target.checked
                        ? [...selected, option]
                        : selected.filter((item) => item !== option),
                    )
                  }
                  className="size-4 accent-[var(--form-primary,var(--foreground))]"
                />
                {option}
              </label>
            ))}
          </div>
        );
    }
  })();

  const header = (
    <>
      <span className="text-sm font-medium">{label}</span>
      {field.description ? (
        <span className="text-sm text-zinc-600 dark:text-zinc-400">{field.description}</span>
      ) : null}
    </>
  );

  return (
    <div className="flex flex-col gap-1.5">
      {isGroup ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="flex flex-col gap-1.5">{header}</legend>
          {control}
        </fieldset>
      ) : (
        <>
          <label htmlFor={controlId} className="flex flex-col gap-1.5">
            {header}
          </label>
          {control}
        </>
      )}
      {errorText ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {errorText}
        </p>
      ) : null}
    </div>
  );
}

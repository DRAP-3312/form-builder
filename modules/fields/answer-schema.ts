import { z } from "zod";
import { validationMessage } from "@/i18n/validation";
import type {
  AnswerValue,
  FormFieldDTO,
  SubmissionValidationResult,
} from "./types";

export const FORM_ERROR_KEY = "_form";

const REQUIRED_MESSAGE = validationMessage("required");
const DEFAULT_SHORT_TEXT_LENGTH = 255;
const DEFAULT_LONG_TEXT_LENGTH = 5000;
const MAX_EMAIL_LENGTH = 254;

type IssueLike = { input?: unknown };

function errorFor(invalidMessage: string) {
  return (issue: IssueLike) => (issue.input === undefined ? REQUIRED_MESSAGE : invalidMessage);
}

function normalizeValue(value: unknown) {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? undefined : trimmed;
  }
  if (value === null) {
    return undefined;
  }
  if (typeof value === "number" && Number.isNaN(value)) {
    return undefined;
  }
  if (Array.isArray(value) && value.length === 0) {
    return undefined;
  }
  return value;
}

function normalizeNumber(value: unknown) {
  const normalized = normalizeValue(value);
  return typeof normalized === "string" ? Number(normalized) : normalized;
}

function finalize(
  schema: z.ZodType,
  required: boolean,
  normalize: (value: unknown) => unknown = normalizeValue,
) {
  return z.preprocess(normalize, required ? schema : schema.optional());
}

function buildNumberSchema(field: Extract<FormFieldDTO, { type: "NUMBER" }>) {
  const { min, max, integer } = field.config;
  let schema = z.number({ error: errorFor(validationMessage("numberInvalid")) });
  if (integer) {
    schema = schema.int(validationMessage("integerRequired"));
  }
  if (min !== undefined) {
    schema = schema.min(min, validationMessage("minValue", { min }));
  }
  if (max !== undefined) {
    schema = schema.max(max, validationMessage("maxValue", { max }));
  }
  return finalize(schema, field.required, normalizeNumber);
}

function buildChoiceSchema(options: string[]) {
  return z
    .string({ error: errorFor(validationMessage("choiceInvalid")) })
    .refine((value) => options.includes(value), validationMessage("choiceInvalid"));
}

function buildMultipleChoiceSchema(options: string[]) {
  return z
    .array(
      z
        .string()
        .refine((value) => options.includes(value), validationMessage("choicesInvalid")),
      { error: errorFor(validationMessage("choicesInvalid")) },
    )
    .refine(
      (values) => new Set(values).size === values.length,
      validationMessage("choicesInvalid"),
    );
}

export function buildFieldSchema(field: FormFieldDTO): z.ZodType {
  switch (field.type) {
    case "SHORT_TEXT":
      return finalize(
        z
          .string({ error: errorFor(validationMessage("textInvalid")) })
          .max(
            field.config.maxLength ?? DEFAULT_SHORT_TEXT_LENGTH,
            validationMessage("maxLength", {
              max: field.config.maxLength ?? DEFAULT_SHORT_TEXT_LENGTH,
            }),
          ),
        field.required,
      );
    case "LONG_TEXT":
      return finalize(
        z
          .string({ error: errorFor(validationMessage("textInvalid")) })
          .max(
            field.config.maxLength ?? DEFAULT_LONG_TEXT_LENGTH,
            validationMessage("maxLength", {
              max: field.config.maxLength ?? DEFAULT_LONG_TEXT_LENGTH,
            }),
          ),
        field.required,
      );
    case "EMAIL":
      return finalize(
        z
          .email({ error: errorFor(validationMessage("emailInvalid")) })
          .max(MAX_EMAIL_LENGTH, validationMessage("emailTooLong")),
        field.required,
      );
    case "NUMBER":
      return buildNumberSchema(field);
    case "SINGLE_CHOICE":
    case "DROPDOWN":
      return finalize(buildChoiceSchema(field.config.options), field.required);
    case "MULTIPLE_CHOICE":
      return finalize(buildMultipleChoiceSchema(field.config.options), field.required);
    case "DATE":
      return finalize(
        z.iso.date({ error: errorFor(validationMessage("dateInvalid")) }),
        field.required,
      );
  }
}

export function buildSubmissionSchema(fields: FormFieldDTO[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of fields) {
    shape[field.id] = buildFieldSchema(field);
  }
  return z.object(shape);
}

export function validateSubmission(
  fields: FormFieldDTO[],
  input: unknown,
): SubmissionValidationResult {
  const result = buildSubmissionSchema(fields).safeParse(input);

  if (!result.success) {
    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = typeof issue.path[0] === "string" ? issue.path[0] : FORM_ERROR_KEY;
      if (!(key in errors)) {
        errors[key] = issue.message;
      }
    }
    return { success: false, errors };
  }

  const values: Record<string, AnswerValue> = {};
  for (const [fieldId, value] of Object.entries(result.data)) {
    if (value !== undefined) {
      values[fieldId] = value as AnswerValue;
    }
  }
  return { success: true, values };
}

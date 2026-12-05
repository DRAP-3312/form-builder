import { z } from "zod";
import { validationMessage } from "@/i18n/validation";

export const MAX_OPTIONS = 20;
export const MAX_OPTION_LENGTH = 100;
export const MAX_TEXT_LENGTH = 5000;

const placeholderSchema = z.string().trim().max(120, validationMessage("maxLength", { max: 120 })).optional();

const textConfigSchema = z.object({
  placeholder: placeholderSchema,
  maxLength: z.number().int().min(1).max(MAX_TEXT_LENGTH).optional(),
});

const emailConfigSchema = z.object({
  placeholder: placeholderSchema,
});

const numberConfigSchema = z
  .object({
    placeholder: placeholderSchema,
    min: z.number().optional(),
    max: z.number().optional(),
    integer: z.boolean().optional(),
  })
  .refine((config) => config.min === undefined || config.max === undefined || config.min <= config.max, {
    message: validationMessage("minGreaterThanMax"),
    path: ["min"],
  });

const optionsSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, validationMessage("optionEmpty"))
      .max(MAX_OPTION_LENGTH, validationMessage("maxLength", { max: MAX_OPTION_LENGTH })),
  )
  .min(1, validationMessage("optionsRequired"))
  .max(MAX_OPTIONS, validationMessage("maxOptions", { max: MAX_OPTIONS }))
  .refine(
    (options) => new Set(options.map((option) => option.toLowerCase())).size === options.length,
    validationMessage("optionsDuplicated"),
  );

const choiceConfigSchema = z.object({
  options: optionsSchema,
});

const dateConfigSchema = z.object({});

export const fieldConfigSchemas = {
  SHORT_TEXT: textConfigSchema,
  LONG_TEXT: textConfigSchema,
  EMAIL: emailConfigSchema,
  NUMBER: numberConfigSchema,
  SINGLE_CHOICE: choiceConfigSchema,
  MULTIPLE_CHOICE: choiceConfigSchema,
  DROPDOWN: choiceConfigSchema,
  DATE: dateConfigSchema,
} as const;

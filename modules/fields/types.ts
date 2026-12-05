import type { z } from "zod";
import type { fieldConfigSchemas } from "./config-schemas";
import type { fieldInputSchema, fieldUpdateSchema } from "./schemas";

export const FIELD_TYPES = [
  "SHORT_TEXT",
  "LONG_TEXT",
  "EMAIL",
  "NUMBER",
  "SINGLE_CHOICE",
  "MULTIPLE_CHOICE",
  "DROPDOWN",
  "DATE",
] as const;

export type FieldType = (typeof FIELD_TYPES)[number];

export type FieldConfigMap = {
  [T in FieldType]: z.infer<(typeof fieldConfigSchemas)[T]>;
};

type FieldBase = {
  id: string;
  label: string;
  description: string | null;
  required: boolean;
  order: number;
};

export type FormFieldDTO = {
  [T in FieldType]: FieldBase & { type: T; config: FieldConfigMap[T] };
}[FieldType];

export type FieldInput = z.infer<typeof fieldInputSchema>;
export type FieldUpdateInput = z.infer<typeof fieldUpdateSchema>;

export type AnswerValue = string | number | string[];
export type SubmissionValues = Record<string, AnswerValue>;

export type SubmissionValidationResult =
  | { success: true; values: SubmissionValues }
  | { success: false; errors: Record<string, string> };

export type FieldActionResult = {
  message?: string;
  field?: FormFieldDTO;
};

import { z } from "zod";
import { validationMessage } from "@/i18n/validation";
import { fieldConfigSchemas } from "./config-schemas";
import { MAX_FIELDS_PER_FORM } from "./registry";
import type { FieldType } from "./types";

const baseFieldShape = {
  label: z
    .string()
    .trim()
    .min(1, validationMessage("labelRequired"))
    .max(200, validationMessage("maxLength", { max: 200 })),
  description: z.string().trim().max(500, validationMessage("maxLength", { max: 500 })),
  required: z.boolean(),
};

function fieldInputFor<T extends FieldType>(type: T) {
  return z.object({
    type: z.literal(type),
    ...baseFieldShape,
    config: fieldConfigSchemas[type],
  });
}

export const fieldInputSchema = z.discriminatedUnion("type", [
  fieldInputFor("SHORT_TEXT"),
  fieldInputFor("LONG_TEXT"),
  fieldInputFor("EMAIL"),
  fieldInputFor("NUMBER"),
  fieldInputFor("SINGLE_CHOICE"),
  fieldInputFor("MULTIPLE_CHOICE"),
  fieldInputFor("DROPDOWN"),
  fieldInputFor("DATE"),
]);

export const fieldUpdateSchema = z.object({
  ...baseFieldShape,
  config: z.unknown(),
});

export const idSchema = z.string().min(1);

export const reorderFieldsSchema = z.array(z.string().min(1)).min(1).max(MAX_FIELDS_PER_FORM);

import { z } from "zod";
import { validationMessage } from "@/i18n/validation";

export const formDetailsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, validationMessage("titleRequired"))
    .max(120, validationMessage("maxLength", { max: 120 })),
  description: z.string().trim().max(500, validationMessage("maxLength", { max: 500 })),
});

export const FORM_THEME_MODES = ["auto", "light", "dark"] as const;

export const formThemeSchema = z.object({
  mode: z.enum(FORM_THEME_MODES).default("auto"),
  primaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, validationMessage("colorInvalid"))
    .transform((color) => color.toLowerCase()),
});

export const formLimitSchema = z.object({
  limitOneResponse: z.boolean(),
});

export const formStatusSchema = z.enum(["DRAFT", "PUBLISHED", "CLOSED"]);

export const formIdSchema = z.string().min(1);

import { z } from "zod";

export const formDetailsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Ingresa un título")
    .max(120, "Máximo 120 caracteres"),
  description: z.string().trim().max(500, "Máximo 500 caracteres"),
});

export const formThemeSchema = z.object({
  primaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Elige un color válido")
    .transform((color) => color.toLowerCase()),
});

export const formStatusSchema = z.enum(["DRAFT", "PUBLISHED", "CLOSED"]);

export const formIdSchema = z.string().min(1);

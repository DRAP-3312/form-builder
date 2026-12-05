import { z } from "zod";
import { validationMessage } from "@/i18n/validation";

export const loginSchema = z.object({
  email: z.email(validationMessage("emailInvalid")),
  password: z.string().min(1, validationMessage("passwordRequired")),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, validationMessage("nameRequired"))
    .max(80, validationMessage("maxLength", { max: 80 })),
  email: z.email(validationMessage("emailInvalid")),
  password: z
    .string()
    .min(8, validationMessage("minLength", { min: 8 }))
    .max(128, validationMessage("maxLength", { max: 128 })),
});

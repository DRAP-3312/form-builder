import type { z } from "zod";
import type { FormFieldDTO } from "@/modules/fields/types";
import type { formDetailsSchema, formThemeSchema } from "./schemas";

export type FormStatus = "DRAFT" | "PUBLISHED" | "CLOSED";

export type FormDetailsInput = z.infer<typeof formDetailsSchema>;

export type FormTheme = z.infer<typeof formThemeSchema>;

export type FormDTO = {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  status: FormStatus;
  theme: FormTheme;
  responseCount: number;
  updatedAt: string;
};

export type PublicFormDTO = {
  id: string;
  title: string;
  description: string | null;
  status: Exclude<FormStatus, "DRAFT">;
  theme: FormTheme;
  fields: FormFieldDTO[];
};

export type FormActionResult = {
  message?: string;
};

import type { z } from "zod";
import type { FormFieldDTO } from "@/modules/fields/types";
import type { formDetailsSchema, formLimitSchema, formThemeSchema } from "./schemas";

export type FormStatus = "DRAFT" | "PUBLISHED" | "CLOSED";

export type FormDetailsInput = z.infer<typeof formDetailsSchema>;

export type FormTheme = z.infer<typeof formThemeSchema>;

export type FormLimitInput = z.infer<typeof formLimitSchema>;

export type FormDTO = {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  status: FormStatus;
  theme: FormTheme;
  limitOneResponse: boolean;
  responseCount: number;
  updatedAt: string;
};

export type FormUsageDTO = {
  totalForms: number;
  publishedForms: number;
  maxForms: number | null;
  maxPublishedForms: number | null;
};

export type PublicFormDTO = {
  id: string;
  title: string;
  description: string | null;
  status: Exclude<FormStatus, "DRAFT">;
  theme: FormTheme;
  limitOneResponse: boolean;
  fields: FormFieldDTO[];
};

export type FormActionResult = {
  message?: string;
};

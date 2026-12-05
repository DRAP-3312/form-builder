import type { z } from "zod";
import type { formDetailsSchema } from "./schemas";

export type FormStatus = "DRAFT" | "PUBLISHED" | "CLOSED";

export type FormDetailsInput = z.infer<typeof formDetailsSchema>;

export type FormDTO = {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  status: FormStatus;
  responseCount: number;
  updatedAt: string;
};

export type FormActionResult = {
  message?: string;
};

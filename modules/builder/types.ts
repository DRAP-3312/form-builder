import type { FormFieldDTO } from "@/modules/fields/types";

export type BuilderMode = "edit" | "preview";

export type FieldPatch = {
  label?: string;
  description?: string;
  required?: boolean;
  config?: FormFieldDTO["config"];
};

export type FieldDefaults = {
  label: string;
  options: string[];
};

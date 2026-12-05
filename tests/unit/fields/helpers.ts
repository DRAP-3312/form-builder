import type { FieldConfigMap, FieldType, FormFieldDTO } from "@/modules/fields/types";

type FieldOptions = {
  id?: string;
  required?: boolean;
};

export function makeField<T extends FieldType>(
  type: T,
  config: FieldConfigMap[T],
  { id = "field-1", required = false }: FieldOptions = {},
): FormFieldDTO {
  return {
    id,
    type,
    label: "Pregunta",
    description: null,
    required,
    order: 0,
    config,
  } as FormFieldDTO;
}

import "server-only";
import type { FieldRecord } from "./repository";
import { parseFieldConfig } from "./registry";
import type { FormFieldDTO } from "./types";

export function toFieldDTO(record: FieldRecord): FormFieldDTO {
  return {
    id: record.id,
    type: record.type,
    label: record.label,
    description: record.description,
    required: record.required,
    order: record.order,
    config: parseFieldConfig(record.type, record.config),
  } as FormFieldDTO;
}

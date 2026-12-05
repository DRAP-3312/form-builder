import { fieldConfigSchemas } from "./config-schemas";
import type { FieldConfigMap, FieldType } from "./types";

export const MAX_FIELDS_PER_FORM = 50;

type FieldTypeDefinition = {
  hasOptions: boolean;
};

export const fieldTypeDefinitions: Record<FieldType, FieldTypeDefinition> = {
  SHORT_TEXT: { hasOptions: false },
  LONG_TEXT: { hasOptions: false },
  EMAIL: { hasOptions: false },
  NUMBER: { hasOptions: false },
  SINGLE_CHOICE: { hasOptions: true },
  MULTIPLE_CHOICE: { hasOptions: true },
  DROPDOWN: { hasOptions: true },
  DATE: { hasOptions: false },
};

const DEFAULT_OPTION_COUNT = 2;

export function buildDefaultOptions(label: (number: number) => string) {
  return Array.from({ length: DEFAULT_OPTION_COUNT }, (_, index) => label(index + 1));
}

export function getDefaultFieldConfig<T extends FieldType>(
  type: T,
  defaultOptions: string[] = buildDefaultOptions((number) => `Option ${number}`),
): FieldConfigMap[T] {
  const configs: { [K in FieldType]: FieldConfigMap[K] } = {
    SHORT_TEXT: {},
    LONG_TEXT: {},
    EMAIL: {},
    NUMBER: {},
    SINGLE_CHOICE: { options: [...defaultOptions] },
    MULTIPLE_CHOICE: { options: [...defaultOptions] },
    DROPDOWN: { options: [...defaultOptions] },
    DATE: {},
  };
  return configs[type];
}

export function parseFieldConfig<T extends FieldType>(
  type: T,
  raw: unknown,
): FieldConfigMap[T] {
  const parsed = fieldConfigSchemas[type].safeParse(raw);
  return parsed.success
    ? (parsed.data as FieldConfigMap[T])
    : getDefaultFieldConfig(type);
}

import { fieldConfigSchemas } from "./config-schemas";
import type { FieldConfigMap, FieldType } from "./types";

export const MAX_FIELDS_PER_FORM = 50;

type FieldTypeDefinition = {
  label: string;
  description: string;
  defaultLabel: string;
  hasOptions: boolean;
};

export const fieldTypeDefinitions: Record<FieldType, FieldTypeDefinition> = {
  SHORT_TEXT: {
    label: "Texto corto",
    description: "Nombre, apellido, etc.",
    defaultLabel: "Pregunta de texto corto",
    hasOptions: false,
  },
  LONG_TEXT: {
    label: "Texto largo",
    description: "Comentarios y descripciones",
    defaultLabel: "Pregunta de texto largo",
    hasOptions: false,
  },
  EMAIL: {
    label: "Correo electrónico",
    description: "Valida que sea un correo",
    defaultLabel: "Correo electrónico",
    hasOptions: false,
  },
  NUMBER: {
    label: "Número",
    description: "Valores numéricos",
    defaultLabel: "Pregunta numérica",
    hasOptions: false,
  },
  SINGLE_CHOICE: {
    label: "Selección única",
    description: "Una opción entre varias",
    defaultLabel: "Selecciona una opción",
    hasOptions: true,
  },
  MULTIPLE_CHOICE: {
    label: "Selección múltiple",
    description: "Una o más opciones",
    defaultLabel: "Selecciona las opciones que apliquen",
    hasOptions: true,
  },
  DROPDOWN: {
    label: "Lista desplegable",
    description: "Una opción en una lista",
    defaultLabel: "Elige de la lista",
    hasOptions: true,
  },
  DATE: {
    label: "Fecha",
    description: "Selector de fecha",
    defaultLabel: "Fecha",
    hasOptions: false,
  },
};

const defaultFieldConfigs: { [T in FieldType]: FieldConfigMap[T] } = {
  SHORT_TEXT: {},
  LONG_TEXT: {},
  EMAIL: {},
  NUMBER: {},
  SINGLE_CHOICE: { options: ["Opción 1", "Opción 2"] },
  MULTIPLE_CHOICE: { options: ["Opción 1", "Opción 2"] },
  DROPDOWN: { options: ["Opción 1", "Opción 2"] },
  DATE: {},
};

export function getDefaultFieldConfig<T extends FieldType>(type: T): FieldConfigMap[T] {
  return structuredClone(defaultFieldConfigs[type]);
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

import "server-only";
import { fieldConfigSchemas } from "./config-schemas";
import { toFieldDTO } from "./dto";
import { MAX_FIELDS_PER_FORM } from "./registry";
import {
  countActiveFields,
  findActiveFieldById,
  findActiveFieldsByForm,
  findActiveFieldsByFormId,
  formBelongsToUser,
  insertField,
  removeOrArchiveField,
  saveFieldOrder,
  updateFieldById,
} from "./repository";
import type { FieldInput, FieldUpdateInput, FormFieldDTO } from "./types";

export class FieldServiceError extends Error {}

const formNotFoundError = () => new FieldServiceError("Formulario no encontrado");
const fieldNotFoundError = () => new FieldServiceError("Campo no encontrado");

export async function listFields(userId: string, formId: string): Promise<FormFieldDTO[]> {
  const records = await findActiveFieldsByForm(formId, userId);
  return records.map(toFieldDTO);
}

export async function listActiveFields(formId: string): Promise<FormFieldDTO[]> {
  const records = await findActiveFieldsByFormId(formId);
  return records.map(toFieldDTO);
}

export async function countFields(userId: string, formId: string) {
  if (!(await formBelongsToUser(formId, userId))) {
    throw formNotFoundError();
  }
  return countActiveFields(formId);
}

export async function createField(
  userId: string,
  formId: string,
  input: FieldInput,
): Promise<FormFieldDTO> {
  if (!(await formBelongsToUser(formId, userId))) {
    throw formNotFoundError();
  }
  if ((await countActiveFields(formId)) >= MAX_FIELDS_PER_FORM) {
    throw new FieldServiceError(
      `Un formulario admite hasta ${MAX_FIELDS_PER_FORM} campos`,
    );
  }

  const record = await insertField(formId, input.type, {
    label: input.label,
    description: input.description || null,
    required: input.required,
    config: input.config,
  });
  return toFieldDTO(record);
}

export async function updateField(
  userId: string,
  fieldId: string,
  input: FieldUpdateInput,
): Promise<FormFieldDTO> {
  const existing = await findActiveFieldById(fieldId, userId);
  if (!existing) {
    throw fieldNotFoundError();
  }

  const config = fieldConfigSchemas[existing.type].safeParse(input.config);
  if (!config.success) {
    throw new FieldServiceError(config.error.issues[0]?.message ?? "Configuración no válida");
  }

  const updated = await updateFieldById(fieldId, userId, {
    label: input.label,
    description: input.description || null,
    required: input.required,
    config: config.data,
  });
  if (!updated) {
    throw fieldNotFoundError();
  }

  const record = await findActiveFieldById(fieldId, userId);
  if (!record) {
    throw fieldNotFoundError();
  }
  return toFieldDTO(record);
}

export async function removeField(userId: string, fieldId: string) {
  const removed = await removeOrArchiveField(fieldId, userId);
  if (!removed) {
    throw fieldNotFoundError();
  }
}

export async function reorderFields(
  userId: string,
  formId: string,
  orderedFieldIds: string[],
) {
  const current = await findActiveFieldsByForm(formId, userId);
  const currentIds = new Set(current.map((field) => field.id));
  const requestedIds = new Set(orderedFieldIds);

  const sameFields =
    currentIds.size === orderedFieldIds.length &&
    requestedIds.size === orderedFieldIds.length &&
    orderedFieldIds.every((id) => currentIds.has(id));
  if (!sameFields) {
    throw new FieldServiceError("El orden de los campos no es válido");
  }

  await saveFieldOrder(orderedFieldIds);
}

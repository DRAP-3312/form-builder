import "server-only";
import { countFields, listActiveFields } from "@/modules/fields/service";
import { toFormDTO } from "./dto";
import {
  deleteFormByUser,
  findFormBySlug,
  findFormByUser,
  findFormsByUser,
  insertForm,
  slugExists,
  updateFormDetails,
  updateFormStatus,
  updateFormTheme as saveFormTheme,
} from "./repository";
import { appendRandomSuffix, slugify } from "./slug";
import { canTransition } from "./status";
import { parseFormTheme } from "./theme";
import type { FormDetailsInput, FormDTO, FormStatus, FormTheme, PublicFormDTO } from "./types";

const MAX_SLUG_ATTEMPTS = 5;

export class FormServiceError extends Error {}

const notFoundError = () => new FormServiceError("Formulario no encontrado");

async function generateUniqueSlug(title: string) {
  const base = slugify(title);
  if (!(await slugExists(base))) {
    return base;
  }

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    const candidate = appendRandomSuffix(base);
    if (!(await slugExists(candidate))) {
      return candidate;
    }
  }

  throw new FormServiceError("No se pudo generar un enlace único");
}

export async function listForms(userId: string): Promise<FormDTO[]> {
  const records = await findFormsByUser(userId);
  return records.map(toFormDTO);
}

export async function getForm(
  userId: string,
  formId: string,
): Promise<FormDTO | null> {
  const record = await findFormByUser(formId, userId);
  return record ? toFormDTO(record) : null;
}

export async function getPublicForm(slug: string): Promise<PublicFormDTO | null> {
  const record = await findFormBySlug(slug);
  if (!record || record.status === "DRAFT") {
    return null;
  }

  const fields = record.status === "PUBLISHED" ? await listActiveFields(record.id) : [];
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    status: record.status,
    theme: parseFormTheme(record.theme),
    fields,
  };
}

export async function updateFormTheme(userId: string, formId: string, theme: FormTheme) {
  const updated = await saveFormTheme(formId, userId, theme);
  if (!updated) {
    throw notFoundError();
  }
}

export async function createForm(
  userId: string,
  input: FormDetailsInput,
): Promise<FormDTO> {
  const slug = await generateUniqueSlug(input.title);
  const record = await insertForm({
    userId,
    title: input.title,
    description: input.description || null,
    slug,
  });
  return toFormDTO(record);
}

export async function updateForm(
  userId: string,
  formId: string,
  input: FormDetailsInput,
) {
  const updated = await updateFormDetails(formId, userId, {
    title: input.title,
    description: input.description || null,
  });
  if (!updated) {
    throw notFoundError();
  }
}

export async function changeFormStatus(
  userId: string,
  formId: string,
  to: FormStatus,
) {
  const form = await findFormByUser(formId, userId);
  if (!form) {
    throw notFoundError();
  }
  if (!canTransition(form.status, to)) {
    throw new FormServiceError("Ese cambio de estado no está permitido");
  }
  if (to === "PUBLISHED" && (await countFields(userId, formId)) === 0) {
    throw new FormServiceError("Agrega al menos un campo antes de publicar");
  }

  const updated = await updateFormStatus(formId, userId, form.status, to);
  if (!updated) {
    throw new FormServiceError("El estado cambió, recarga la página");
  }
}

export async function removeForm(userId: string, formId: string) {
  const deleted = await deleteFormByUser(formId, userId);
  if (!deleted) {
    throw notFoundError();
  }
}

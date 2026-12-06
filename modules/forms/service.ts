import "server-only";
import { getTranslations } from "next-intl/server";
import { countFields, listActiveFields } from "@/modules/fields/service";
import { toFormDTO } from "./dto";
import {
  deleteFormByUser,
  findFormBySlug,
  findFormByUser,
  findFormsByUser,
  countFormsByUser,
  countFormsByUserAndStatus,
  insertFormWithinLimit,
  slugExists,
  updateFormDetails,
  updateFormLimit as saveFormLimit,
  updateFormStatusWithinLimit,
  updateFormTheme as saveFormTheme,
} from "./repository";
import { MAX_FORMS_PER_USER, MAX_PUBLISHED_FORMS_PER_USER } from "./limits";
import { appendRandomSuffix, slugify } from "./slug";
import { canTransition } from "./status";
import { parseFormTheme } from "./theme";
import type {
  FormDetailsInput,
  FormDTO,
  FormLimitInput,
  FormStatus,
  FormTheme,
  FormUsageDTO,
  PublicFormDTO,
} from "./types";

const MAX_SLUG_ATTEMPTS = 5;

export class FormServiceError extends Error {}

async function notFoundError() {
  const t = await getTranslations("forms.errors");
  return new FormServiceError(t("notFound"));
}

async function serviceError(key: "slug" | "transition" | "noFields" | "statusChanged") {
  const t = await getTranslations("forms.errors");
  return new FormServiceError(t(key));
}

async function limitError(key: "totalLimit" | "publishedLimit", max: number) {
  const t = await getTranslations("forms.errors");
  return new FormServiceError(t(key, { max }));
}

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

  throw await serviceError("slug");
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
  if (!record || record.status === "DRAFT" || record.user.banned) {
    return null;
  }

  const fields = record.status === "PUBLISHED" ? await listActiveFields(record.id) : [];
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    status: record.status,
    theme: parseFormTheme(record.theme),
    limitOneResponse: record.limitOneResponse,
    fields,
  };
}

export async function updateFormTheme(userId: string, formId: string, theme: FormTheme) {
  const updated = await saveFormTheme(formId, userId, theme);
  if (!updated) {
    throw await notFoundError();
  }
}

export async function updateFormLimit(userId: string, formId: string, input: FormLimitInput) {
  const updated = await saveFormLimit(formId, userId, input.limitOneResponse);
  if (!updated) {
    throw await notFoundError();
  }
}

export async function getFormUsage(userId: string, exemptFromLimits: boolean): Promise<FormUsageDTO> {
  const [totalForms, publishedForms] = await Promise.all([
    countFormsByUser(userId),
    countFormsByUserAndStatus(userId, "PUBLISHED"),
  ]);
  return {
    totalForms,
    publishedForms,
    maxForms: exemptFromLimits ? null : MAX_FORMS_PER_USER,
    maxPublishedForms: exemptFromLimits ? null : MAX_PUBLISHED_FORMS_PER_USER,
  };
}

export async function createForm(
  userId: string,
  input: FormDetailsInput,
  exemptFromLimits: boolean,
): Promise<FormDTO> {
  const slug = await generateUniqueSlug(input.title);
  const record = await insertFormWithinLimit(
    {
      userId,
      title: input.title,
      description: input.description || null,
      slug,
    },
    exemptFromLimits ? null : MAX_FORMS_PER_USER,
  );
  if (!record) {
    throw await limitError("totalLimit", MAX_FORMS_PER_USER);
  }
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
    throw await notFoundError();
  }
}

export async function changeFormStatus(
  userId: string,
  formId: string,
  to: FormStatus,
  exemptFromLimits: boolean,
) {
  const form = await findFormByUser(formId, userId);
  if (!form) {
    throw await notFoundError();
  }
  if (!canTransition(form.status, to)) {
    throw await serviceError("transition");
  }
  if (to === "PUBLISHED" && (await countFields(userId, formId)) === 0) {
    throw await serviceError("noFields");
  }

  const outcome = await updateFormStatusWithinLimit(
    formId,
    userId,
    form.status,
    to,
    exemptFromLimits ? null : MAX_PUBLISHED_FORMS_PER_USER,
  );
  if (outcome === "limit") {
    throw await limitError("publishedLimit", MAX_PUBLISHED_FORMS_PER_USER);
  }
  if (outcome === "stale") {
    throw await serviceError("statusChanged");
  }
}

export async function removeForm(userId: string, formId: string) {
  const deleted = await deleteFormByUser(formId, userId);
  if (!deleted) {
    throw await notFoundError();
  }
}

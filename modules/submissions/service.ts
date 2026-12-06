import "server-only";
import { getTranslations } from "next-intl/server";
import { validateSubmission } from "@/modules/fields/answer-schema";
import { getPublicForm } from "@/modules/forms/service";
import { toSubmissionDetailDTO, toSubmissionSummaryDTO } from "./dto";
import { SUBMISSIONS_PAGE_SIZE, totalPagesFor } from "./query";
import {
  countSubmissionsByRespondent,
  findSubmissionById,
  findSubmissionNeighbors,
  findSubmissionsPage,
  insertSubmission,
} from "./repository";
import {
  getRespondentHash,
  hasRespondedCookie,
  rememberRespondent,
} from "./respondent";
import type {
  SubmissionDetailDTO,
  SubmissionListQuery,
  SubmissionNeighborsDTO,
  SubmissionPageDTO,
  SubmitFormResult,
} from "./types";

const MAX_PAYLOAD_LENGTH = 50_000;
const MAX_SUBMISSIONS_PER_DEVICE = 1;

function payloadLength(values: unknown) {
  try {
    return JSON.stringify(values)?.length ?? 0;
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}

export async function submitPublicForm(
  slug: string,
  values: unknown,
  honeypot: string,
): Promise<SubmitFormResult> {
  const t = await getTranslations("submissions.errors");
  if (honeypot.trim() !== "") {
    return { success: true };
  }
  if (payloadLength(values) > MAX_PAYLOAD_LENGTH) {
    return { success: false, message: t("tooLong") };
  }

  const form = await getPublicForm(slug);
  if (!form) {
    return { success: false, message: t("notFound") };
  }
  if (form.status !== "PUBLISHED") {
    return { success: false, message: t("closed") };
  }

  let respondentHash: string | null = null;
  if (form.limitOneResponse) {
    if (await hasRespondedCookie(form.id)) {
      return { success: false, message: t("alreadyResponded") };
    }
    respondentHash = await getRespondentHash(form.id);
    if (
      respondentHash &&
      (await countSubmissionsByRespondent(form.id, respondentHash)) >=
        MAX_SUBMISSIONS_PER_DEVICE
    ) {
      return { success: false, message: t("alreadyResponded") };
    }
  }

  const validation = validateSubmission(form.fields, values);
  if (!validation.success) {
    return { success: false, errors: validation.errors };
  }

  const answers = form.fields.flatMap((field) => {
    const value = validation.values[field.id];
    return value === undefined
      ? []
      : [
          {
            fieldId: field.id,
            fieldLabel: field.label,
            fieldType: field.type,
            value,
          },
        ];
  });
  await insertSubmission(form.id, answers, respondentHash);
  if (form.limitOneResponse) {
    await rememberRespondent(form.id);
  }
  return { success: true };
}

export function hasRespondedBefore(formId: string) {
  return hasRespondedCookie(formId);
}

export async function listSubmissions(
  userId: string,
  formId: string,
  listQuery: SubmissionListQuery,
): Promise<SubmissionPageDTO> {
  const first = await findSubmissionsPage(
    formId,
    userId,
    listQuery.query,
    listQuery.page,
    SUBMISSIONS_PAGE_SIZE,
  );
  const pageCount = totalPagesFor(first.total);
  const page = Math.min(listQuery.page, pageCount);
  const current =
    page === listQuery.page
      ? first
      : await findSubmissionsPage(
          formId,
          userId,
          listQuery.query,
          page,
          SUBMISSIONS_PAGE_SIZE,
        );

  return {
    items: current.records.map(toSubmissionSummaryDTO),
    total: current.total,
    page,
    pageCount,
    query: listQuery.query,
  };
}

export function getSubmissionNeighbors(
  userId: string,
  formId: string,
  submission: Pick<SubmissionDetailDTO, "id" | "submittedAt">,
): Promise<SubmissionNeighborsDTO> {
  return findSubmissionNeighbors(
    { id: submission.id, submittedAt: new Date(submission.submittedAt) },
    formId,
    userId,
  );
}

export async function getSubmission(
  userId: string,
  formId: string,
  submissionId: string,
): Promise<SubmissionDetailDTO | null> {
  const record = await findSubmissionById(submissionId, formId, userId);
  return record ? toSubmissionDetailDTO(record) : null;
}

import "server-only";
import type { AnswerValue } from "@/modules/fields/types";
import type { SubmissionRecord } from "./repository";
import type {
  SubmissionAnswerDTO,
  SubmissionDetailDTO,
  SubmissionSummaryDTO,
} from "./types";

const PREVIEW_ANSWER_COUNT = 3;

function toAnswerDTO(answer: SubmissionRecord["answers"][number]): SubmissionAnswerDTO {
  return {
    fieldId: answer.fieldId,
    label: answer.fieldLabel,
    type: answer.fieldType,
    value: answer.value as AnswerValue,
  };
}

export function toSubmissionDetailDTO(record: SubmissionRecord): SubmissionDetailDTO {
  return {
    id: record.id,
    submittedAt: record.submittedAt.toISOString(),
    answers: record.answers.map(toAnswerDTO),
  };
}

export function toSubmissionSummaryDTO(record: SubmissionRecord): SubmissionSummaryDTO {
  return {
    id: record.id,
    submittedAt: record.submittedAt.toISOString(),
    preview: record.answers.slice(0, PREVIEW_ANSWER_COUNT).map(toAnswerDTO),
  };
}

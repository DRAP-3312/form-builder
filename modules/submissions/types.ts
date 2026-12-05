import type { AnswerValue, FieldType } from "@/modules/fields/types";

export type SubmitFormResult =
  | { success: true }
  | { success: false; message?: string; errors?: Record<string, string> };

export type SubmissionAnswerDTO = {
  fieldId: string;
  label: string;
  type: FieldType;
  value: AnswerValue;
};

export type SubmissionSummaryDTO = {
  id: string;
  submittedAt: string;
  preview: SubmissionAnswerDTO[];
};

export type SubmissionDetailDTO = {
  id: string;
  submittedAt: string;
  answers: SubmissionAnswerDTO[];
};

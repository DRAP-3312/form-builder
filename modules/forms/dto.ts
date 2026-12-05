import "server-only";
import type { FormRecord } from "./repository";
import type { FormDTO } from "./types";

export function toFormDTO(record: FormRecord): FormDTO {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    slug: record.slug,
    status: record.status,
    responseCount: record._count.submissions,
    updatedAt: record.updatedAt.toISOString(),
  };
}

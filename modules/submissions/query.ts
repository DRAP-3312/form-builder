import type { SubmissionListQuery } from "./types";

export const SUBMISSIONS_PAGE_SIZE = 20;
const MAX_QUERY_LENGTH = 100;

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function parseSubmissionListQuery(
  params: SearchParams,
): SubmissionListQuery {
  const query = (firstValue(params.q) ?? "").trim().slice(0, MAX_QUERY_LENGTH);
  const requestedPage = Number.parseInt(firstValue(params.page) ?? "1", 10);
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  return { query, page };
}

export function totalPagesFor(total: number) {
  return Math.max(1, Math.ceil(total / SUBMISSIONS_PAGE_SIZE));
}

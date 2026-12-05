import "server-only";
import { db } from "@/lib/db";

export function findSubmissionsForAnalytics(formId: string, userId: string) {
  return db.submission.findMany({
    where: { formId, form: { userId } },
    select: {
      id: true,
      submittedAt: true,
      answers: { select: { fieldId: true, value: true } },
    },
    orderBy: { submittedAt: "asc" },
  });
}

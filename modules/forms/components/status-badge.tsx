import { useTranslations } from "next-intl";
import type { FormStatus } from "../types";

const statusClassNames: Record<FormStatus, string> = {
  DRAFT: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  PUBLISHED: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  CLOSED: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};

export function StatusBadge({ status }: { status: FormStatus }) {
  const t = useTranslations("forms.status");

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClassNames[status]}`}
    >
      {t(status)}
    </span>
  );
}

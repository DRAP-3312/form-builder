import Link from "next/link";
import { useTranslations } from "next-intl";
import { getButtonClassName } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export type FormStepId = "details" | "questions" | "settings";

const stepOrder: FormStepId[] = ["details", "questions", "settings"];

function getStepHref(formId: string, step: FormStepId) {
  if (step === "details") {
    return `/dashboard/forms/${formId}/details`;
  }
  if (step === "questions") {
    return `/dashboard/forms/${formId}/builder`;
  }
  return `/dashboard/forms/${formId}`;
}

type FormStepsProps = {
  current: FormStepId;
  formId?: string;
  isLoading?: boolean;
};

export function FormSteps({ current, formId, isLoading = false }: FormStepsProps) {
  const t = useTranslations("steps");

  return (
    <nav aria-label={t("label")}>
      <ol className="-ml-2 flex flex-wrap items-center gap-2 text-sm">
        {stepOrder.map((step, index) => {
          const isCurrent = step === current;
          const content = (
            <>
              <span
                aria-hidden="true"
                className={`flex size-6 items-center justify-center rounded-full text-xs font-semibold ${
                  isCurrent
                    ? "bg-foreground text-background"
                    : "border border-zinc-400 dark:border-zinc-600"
                }`}
              >
                {index + 1}
              </span>
              <span className={isCurrent ? "font-semibold" : "max-sm:sr-only"}>{t(step)}</span>
            </>
          );
          const itemClassName =
            "inline-flex items-center gap-2 rounded-md px-2 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

          return (
            <li key={step} className="flex items-center gap-2">
              {index > 0 ? (
                <span aria-hidden="true" className="h-px w-6 bg-zinc-300 dark:bg-zinc-700" />
              ) : null}
              {formId ? (
                <Link
                  href={getStepHref(formId, step)}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`${itemClassName} hover:bg-zinc-100 dark:hover:bg-zinc-900`}
                >
                  {content}
                </Link>
              ) : (
                <span
                  aria-current={isCurrent ? "step" : undefined}
                  className={`${itemClassName} ${isCurrent || isLoading ? "" : "text-zinc-500"}`}
                >
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

type FormStepActionsProps = {
  current: FormStepId;
  formId: string;
};

export function FormStepActions({ current, formId }: FormStepActionsProps) {
  const t = useTranslations("steps");
  const index = stepOrder.indexOf(current);
  const previous = index > 0 ? stepOrder[index - 1] : null;
  const next = index < stepOrder.length - 1 ? stepOrder[index + 1] : null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
      {previous ? (
        <Link href={getStepHref(formId, previous)} className={getButtonClassName("ghost")}>
          {t("previous", { step: t(previous) })}
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={getStepHref(formId, next)} className={getButtonClassName("primary")}>
          {t("next", { step: t(next) })}
        </Link>
      ) : (
        <Link href="/dashboard" className={getButtonClassName("primary")}>
          {t("finish")}
        </Link>
      )}
    </div>
  );
}

export function FormStepActionsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800"
    >
      <Skeleton className="h-10 w-44" />
      <Skeleton className="h-10 w-44" />
    </div>
  );
}

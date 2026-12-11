import Link from "next/link";
import { useTranslations } from "next-intl";
import { FormStepActionsSkeleton, FormSteps } from "@/components/form-steps";
import { Skeleton } from "@/components/ui/skeleton";

export function FormDetailsSkeleton() {
  const t = useTranslations("forms.settings");
  const common = useTranslations("common");

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <span role="status" className="sr-only">
        {common("loading")}
      </span>
      <div className="flex flex-col gap-4">
        <Link
          href="/dashboard"
          className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
        >
          {t("back")}
        </Link>
        <FormSteps current="details" isLoading />
        <Skeleton className="h-8 w-2/3" />
      </div>
      <div aria-hidden="true" className="flex flex-col gap-4">
        <Skeleton className="h-[66px]" />
        <Skeleton className="h-[122px]" />
        <Skeleton className="h-10 w-28" />
      </div>
      <FormStepActionsSkeleton />
    </div>
  );
}

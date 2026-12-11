import Link from "next/link";
import { useTranslations } from "next-intl";
import { FormStepActionsSkeleton, FormSteps } from "@/components/form-steps";
import { Skeleton } from "@/components/ui/skeleton";

export function BuilderSkeleton() {
  const t = useTranslations("builder");

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <span role="status" className="sr-only">
        {t("loading")}
      </span>
      <Link
        href="/dashboard"
        className="-mb-3 w-fit text-sm text-zinc-600 hover:underline dark:text-zinc-400"
      >
        {t("toolbar.back")}
      </Link>
      <FormSteps current="questions" isLoading />
      <Skeleton className="h-14" />
      <div
        aria-hidden="true"
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[13rem_minmax(0,1fr)_26rem]"
      >
        <Skeleton className="h-36 lg:col-span-2 xl:col-span-1 xl:h-[30rem]" />
        <Skeleton className="h-[30rem]" />
        <Skeleton className="h-[30rem] lg:self-start" />
      </div>
      <FormStepActionsSkeleton />
    </div>
  );
}

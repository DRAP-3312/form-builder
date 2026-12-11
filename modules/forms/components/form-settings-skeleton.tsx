import Link from "next/link";
import { useTranslations } from "next-intl";
import { FormStepActionsSkeleton, FormSteps } from "@/components/form-steps";
import { Skeleton } from "@/components/ui/skeleton";

export function FormSettingsSkeleton() {
  const t = useTranslations("forms.settings");
  const common = useTranslations("common");

  return (
    <div className="flex flex-col gap-6">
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
        <FormSteps current="settings" isLoading />
        <Skeleton className="h-8 w-2/3 max-w-md" />
      </div>
      <div aria-hidden="true" className="grid items-start gap-6 lg:grid-cols-2">
        <Skeleton className="h-[154px]" />
        <Skeleton className="h-[154px]" />
        <Skeleton className="h-[150px]" />
        <Skeleton className="h-[300px]" />
        <Skeleton className="h-[122px] lg:col-span-2" />
      </div>
      <FormStepActionsSkeleton />
    </div>
  );
}

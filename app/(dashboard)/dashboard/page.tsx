import Link from "next/link";
import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { getButtonClassName } from "@/components/ui/button";
import { PageContainer } from "@/components/ui/page-container";
import { FormList } from "@/modules/forms/components/form-list";
import { FormUsage } from "@/modules/forms/components/form-usage";

export default function DashboardPage() {
  const t = useTranslations("forms.list");

  return (
    <PageContainer>
      <section className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
          <Link href="/dashboard/forms/new" className={getButtonClassName("primary")}>
            {t("new")}
          </Link>
        </div>
        <Suspense fallback={null}>
          <FormUsage />
        </Suspense>
        <Suspense
          fallback={
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t("loading")}
            </p>
          }
        >
          <FormList />
        </Suspense>
      </section>
    </PageContainer>
  );
}

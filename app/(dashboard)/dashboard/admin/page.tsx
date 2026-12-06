import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { PageContainer } from "@/components/ui/page-container";
import { AdminDashboard } from "@/modules/admin/components/admin-dashboard";

export default function AdminPage(props: PageProps<"/dashboard/admin">) {
  const t = useTranslations("admin");

  return (
    <PageContainer>
      <Suspense
        fallback={<p className="text-sm text-zinc-600 dark:text-zinc-400">{t("loading")}</p>}
      >
        <AdminDashboard searchParams={props.searchParams} />
      </Suspense>
    </PageContainer>
  );
}

import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { PageContainer } from "@/components/ui/page-container";
import { FormSettings } from "@/modules/forms/components/form-settings";

export default function FormPage(props: PageProps<"/dashboard/forms/[id]">) {
  const t = useTranslations("common");

  return (
    <PageContainer wide>
      <Suspense
        fallback={<p className="text-sm text-zinc-600 dark:text-zinc-400">{t("loading")}</p>}
      >
        <FormSettingsLoader params={props.params} />
      </Suspense>
    </PageContainer>
  );
}

async function FormSettingsLoader({
  params,
}: {
  params: PageProps<"/dashboard/forms/[id]">["params"];
}) {
  const { id } = await params;
  return <FormSettings formId={id} />;
}

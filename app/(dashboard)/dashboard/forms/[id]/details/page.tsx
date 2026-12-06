import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { PageContainer } from "@/components/ui/page-container";
import { FormDetails } from "@/modules/forms/components/form-details";

export default function FormDetailsPage(props: PageProps<"/dashboard/forms/[id]/details">) {
  const t = useTranslations("common");

  return (
    <PageContainer wide>
      <Suspense
        fallback={<p className="text-sm text-zinc-600 dark:text-zinc-400">{t("loading")}</p>}
      >
        <FormDetailsLoader params={props.params} />
      </Suspense>
    </PageContainer>
  );
}

async function FormDetailsLoader({
  params,
}: {
  params: PageProps<"/dashboard/forms/[id]/details">["params"];
}) {
  const { id } = await params;
  return <FormDetails formId={id} />;
}

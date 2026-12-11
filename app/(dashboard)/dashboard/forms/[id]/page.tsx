import { Suspense } from "react";
import { PageContainer } from "@/components/ui/page-container";
import { FormSettingsSkeleton } from "@/modules/forms/components/form-settings-skeleton";
import { FormSettings } from "@/modules/forms/components/form-settings";

export default function FormPage(props: PageProps<"/dashboard/forms/[id]">) {
  return (
    <PageContainer wide>
      <Suspense fallback={<FormSettingsSkeleton />}>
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

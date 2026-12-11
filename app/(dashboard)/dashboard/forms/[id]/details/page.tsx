import { Suspense } from "react";
import { PageContainer } from "@/components/ui/page-container";
import { FormDetailsSkeleton } from "@/modules/forms/components/form-details-skeleton";
import { FormDetails } from "@/modules/forms/components/form-details";

export default function FormDetailsPage(props: PageProps<"/dashboard/forms/[id]/details">) {
  return (
    <PageContainer wide>
      <Suspense fallback={<FormDetailsSkeleton />}>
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

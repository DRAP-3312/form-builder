import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/modules/auth/session";
import { BuilderSkeleton } from "@/modules/builder/components/builder-skeleton";
import { BuilderApp } from "@/modules/builder/components/builder-app";
import { listFields } from "@/modules/fields/service";
import { getForm } from "@/modules/forms/service";

export default function BuilderPage(props: PageProps<"/dashboard/forms/[id]/builder">) {
  return (
    <Suspense fallback={<BuilderSkeleton />}>
      <BuilderLoader params={props.params} />
    </Suspense>
  );
}

async function BuilderLoader({
  params,
}: {
  params: PageProps<"/dashboard/forms/[id]/builder">["params"];
}) {
  const { id } = await params;
  const user = await requireUser();
  const form = await getForm(user.id, id);
  if (!form) {
    notFound();
  }
  const fields = await listFields(user.id, id);

  return <BuilderApp form={form} initialFields={fields} />;
}

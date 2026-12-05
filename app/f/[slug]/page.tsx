import { notFound } from "next/navigation";
import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getPublicForm } from "@/modules/forms/service";
import { PublicForm } from "@/modules/submissions/components/public-form";

export default function PublicFormPage(props: PageProps<"/f/[slug]">) {
  const common = useTranslations("common");

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-6 py-10">
      <Suspense
        fallback={<p className="text-sm text-zinc-600 dark:text-zinc-400">{common("loading")}</p>}
      >
        <PublicFormLoader params={props.params} />
      </Suspense>
    </main>
  );
}

async function PublicFormLoader({ params }: { params: PageProps<"/f/[slug]">["params"] }) {
  const { slug } = await params;
  const form = await getPublicForm(slug);
  if (!form) {
    notFound();
  }

  if (form.status === "CLOSED") {
    const t = await getTranslations("submissions.public");
    return (
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{form.title}</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t("closed")}
        </p>
      </div>
    );
  }

  return (
    <PublicForm
      slug={slug}
      title={form.title}
      description={form.description}
      fields={form.fields}
      theme={form.theme}
    />
  );
}

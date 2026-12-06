import { notFound } from "next/navigation";
import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getPublicForm } from "@/modules/forms/service";
import { PageViewTracker } from "@/modules/traffic/components/page-view-tracker";
import { PublicForm } from "@/modules/submissions/components/public-form";
import { hasRespondedBefore } from "@/modules/submissions/service";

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

  if (form.limitOneResponse && (await hasRespondedBefore(form.id))) {
    const t = await getTranslations("submissions.public");
    return (
      <>
        <PageViewTracker view={{ page: "PUBLIC_FORM", slug }} />
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">{t("alreadyTitle")}</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {t("alreadyBody", { title: form.title })}
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <PageViewTracker view={{ page: "PUBLIC_FORM", slug }} />
      <PublicForm
        slug={slug}
        title={form.title}
        description={form.description}
        fields={form.fields}
        theme={form.theme}
        allowAnother={!form.limitOneResponse}
      />
    </>
  );
}

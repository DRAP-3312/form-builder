"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { FormStepActions, FormSteps } from "@/components/form-steps";
import { Button } from "@/components/ui/button";
import { useValidationTranslator } from "@/i18n/use-validation-translator";
import type { FormFieldDTO } from "@/modules/fields/types";
import type { FormTheme } from "@/modules/forms/types";
import { BuilderStoreProvider, useBuilderStore } from "../store-context";
import { BuilderToolbar } from "./builder-toolbar";
import { FieldCanvas } from "./field-canvas";
import { FieldPalette } from "./field-palette";
import { FormPreview } from "./form-preview";

type BuilderAppProps = {
  form: {
    id: string;
    title: string;
    description: string | null;
    theme: FormTheme;
  };
  initialFields: FormFieldDTO[];
};

export function BuilderApp({ form, initialFields }: BuilderAppProps) {
  return (
    <BuilderStoreProvider formId={form.id} initialFields={initialFields}>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
        <BackLink />
        <FormSteps current="questions" formId={form.id} />
        <div className="step-enter flex flex-col gap-6">
          <BuilderToolbar title={form.title} />
          <ErrorBanner />
          <BuilderWorkspace
            title={form.title}
            description={form.description}
            theme={form.theme}
          />
          <FormStepActions current="questions" formId={form.id} />
        </div>
      </div>
    </BuilderStoreProvider>
  );
}

function BackLink() {
  const t = useTranslations("builder.toolbar");

  return (
    <Link
      href="/dashboard"
      className="-mb-3 w-fit text-sm text-zinc-600 hover:underline dark:text-zinc-400"
    >
      {t("back")}
    </Link>
  );
}

function ErrorBanner() {
  const common = useTranslations("common");
  const translateValidation = useValidationTranslator();
  const error = useBuilderStore((state) => state.error);
  const dismissError = useBuilderStore((state) => state.dismissError);

  if (!error) {
    return null;
  }

  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
    >
      <span>{translateValidation(error)}</span>
      <Button variant="ghost" onClick={dismissError}>
        {common("close")}
      </Button>
    </div>
  );
}

function BuilderWorkspace({
  title,
  description,
  theme,
}: {
  title: string;
  description: string | null;
  theme: FormTheme;
}) {
  const t = useTranslations("builder.preview");

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[13rem_minmax(0,1fr)_26rem]">
      <aside className="lg:col-span-2 xl:col-span-1">
        <FieldPalette />
      </aside>
      <div>
        <FieldCanvas />
      </div>
      <aside
        aria-labelledby="preview-title"
        className="-m-1 flex flex-col gap-3 p-1 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:self-start lg:overflow-y-auto"
      >
        <h2
          id="preview-title"
          className="text-sm font-semibold uppercase tracking-wide text-zinc-500"
        >
          {t("title")}
        </h2>
        <FormPreview title={title} description={description} theme={theme} />
      </aside>
    </div>
  );
}

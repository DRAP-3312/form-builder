"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useValidationTranslator } from "@/i18n/use-validation-translator";
import type { FormFieldDTO } from "@/modules/fields/types";
import type { FormTheme } from "@/modules/forms/types";
import { BuilderStoreProvider, useBuilderStore } from "../store-context";
import { BuilderToolbar } from "./builder-toolbar";
import { FieldCanvas } from "./field-canvas";
import { FieldPalette } from "./field-palette";
import { FormPreview } from "./form-preview";
import { PropertyPanel } from "./property-panel";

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
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6">
        <BuilderToolbar formId={form.id} title={form.title} />
        <ErrorBanner />
        <BuilderWorkspace
          title={form.title}
          description={form.description}
          theme={form.theme}
        />
      </div>
    </BuilderStoreProvider>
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
  const mode = useBuilderStore((state) => state.mode);

  if (mode === "preview") {
    return <FormPreview title={title} description={description} theme={theme} />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)_20rem]">
      <aside>
        <FieldPalette />
      </aside>
      <div>
        <FieldCanvas />
      </div>
      <aside>
        <PropertyPanel />
      </aside>
    </div>
  );
}

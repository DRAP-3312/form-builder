"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useBuilderStore } from "../store-context";

type BuilderToolbarProps = {
  formId: string;
  title: string;
};

export function BuilderToolbar({ formId, title }: BuilderToolbarProps) {
  const t = useTranslations("builder.toolbar");
  const mode = useBuilderStore((state) => state.mode);
  const setMode = useBuilderStore((state) => state.setMode);
  const isSaving = useBuilderStore(
    (state) => state.pendingRequests > 0 || state.dirtyCount > 0,
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <Link
          href={`/dashboard/forms/${formId}`}
          className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
        >
          {t("back")}
        </Link>
        <h1 className="truncate text-2xl font-semibold tracking-tight">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <span role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
          {isSaving ? t("saving") : t("saved")}
        </span>
        <div className="flex gap-1">
          <Button
            variant={mode === "edit" ? "primary" : "ghost"}
            aria-pressed={mode === "edit"}
            onClick={() => setMode("edit")}
          >
            {t("edit")}
          </Button>
          <Button
            variant={mode === "preview" ? "primary" : "ghost"}
            aria-pressed={mode === "preview"}
            onClick={() => setMode("preview")}
          >
            {t("preview")}
          </Button>
        </div>
      </div>
    </div>
  );
}

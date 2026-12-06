"use client";

import { useTranslations } from "next-intl";
import { useBuilderStore } from "../store-context";

type BuilderToolbarProps = {
  title: string;
};

export function BuilderToolbar({ title }: BuilderToolbarProps) {
  const t = useTranslations("builder.toolbar");
  const isSaving = useBuilderStore(
    (state) => state.pendingRequests > 0 || state.dirtyCount > 0,
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="truncate text-2xl font-semibold tracking-tight">
          {title}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t("autosaveHint")}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span
          role="status"
          aria-live="polite"
          className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-3 py-1 text-sm text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
        >
          {isSaving ? <SpinnerIcon /> : <CheckIcon />}
          {isSaving ? t("saving") : t("saved")}
        </span>
      </div>
    </div>
  );
}

function SpinnerIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4 motion-safe:animate-spin"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
    >
      <circle cx="12" cy="12" r="9" className="opacity-25" />
      <path d="M21 12a9 9 0 0 0-9-9" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4 text-green-700 dark:text-green-400"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}

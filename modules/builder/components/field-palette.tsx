"use client";

import { useTranslations } from "next-intl";
import {
  buildDefaultOptions,
  MAX_FIELDS_PER_FORM,
} from "@/modules/fields/registry";
import { FIELD_TYPES } from "@/modules/fields/types";
import { useBuilderStore } from "../store-context";

export function FieldPalette() {
  const t = useTranslations("builder.palette");
  const fieldTypes = useTranslations("fields.types");
  const fields = useTranslations("fields");
  const addField = useBuilderStore((state) => state.addField);
  const isAdding = useBuilderStore((state) => state.isAdding);
  const fieldCount = useBuilderStore((state) => state.fields.length);
  const isFull = fieldCount >= MAX_FIELDS_PER_FORM;

  return (
    <section aria-labelledby="palette-title" className="flex flex-col gap-3">
      <h2
        id="palette-title"
        className="text-sm font-semibold uppercase tracking-wide text-zinc-500"
      >
        {t("title")}
      </h2>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-1">
        {FIELD_TYPES.map((type) => {
          return (
            <li key={type}>
              <button
                type="button"
                disabled={isAdding || isFull}
                onClick={() =>
                  void addField(type, {
                    label: fieldTypes(`${type}.defaultLabel`),
                    options: buildDefaultOptions((number) =>
                      fields("defaultOption", { number }),
                    ),
                  })
                }
                className="flex w-full flex-col items-start rounded-md border border-zinc-200 px-3 py-2 text-left transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
              >
                <span className="text-sm font-medium">
                  {fieldTypes(`${type}.label`)}
                </span>
                <span className="text-xs text-zinc-500">
                  {fieldTypes(`${type}.description`)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {isFull ? (
        <p className="text-xs text-zinc-500">
          {t("full", { max: MAX_FIELDS_PER_FORM })}
        </p>
      ) : null}
    </section>
  );
}

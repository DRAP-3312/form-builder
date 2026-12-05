"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useTranslations } from "next-intl";
import type { FormFieldDTO } from "@/modules/fields/types";
import { useBuilderStore } from "../store-context";

export function SortableFieldCard({ field }: { field: FormFieldDTO }) {
  const t = useTranslations("builder.card");
  const fieldTypes = useTranslations("fields.types");
  const isSelected = useBuilderStore((state) => state.selectedFieldId === field.id);
  const hasError = useBuilderStore((state) => Boolean(state.fieldErrors[field.id]));
  const selectField = useBuilderStore((state) => state.selectField);

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const borderClassName = hasError
    ? "border-red-500"
    : isSelected
      ? "border-foreground"
      : "border-zinc-200 dark:border-zinc-800";

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`relative ${isDragging ? "z-10 opacity-70" : ""}`}
    >
      <div
        className={`flex items-stretch rounded-lg border bg-background ${borderClassName}`}
      >
        <button
          type="button"
          ref={setActivatorNodeRef}
          aria-label={t("reorder", { label: field.label })}
          className="flex w-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-l-lg text-zinc-400 hover:bg-zinc-100 active:cursor-grabbing dark:hover:bg-zinc-900"
          {...attributes}
          {...listeners}
        >
          ⋮⋮
        </button>
        <button
          type="button"
          aria-pressed={isSelected}
          onClick={() => selectField(field.id)}
          className="flex min-w-0 flex-1 flex-col gap-1 rounded-r-lg px-3 py-3 text-left"
        >
          <span className="truncate text-sm font-medium">
            {field.label || t("untitled")}
            {field.required ? (
              <span aria-hidden="true" className="text-red-600 dark:text-red-400">
                {" "}
                *
              </span>
            ) : null}
          </span>
          {field.description ? (
            <span className="truncate text-xs text-zinc-500">{field.description}</span>
          ) : null}
          <span className="text-xs text-zinc-500">
            {fieldTypes(`${field.type}.label`)}
          </span>
        </button>
      </div>
    </li>
  );
}

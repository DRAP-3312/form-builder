"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useBuilderStore } from "../store-context";
import { SortableFieldCard } from "./sortable-field-card";

export function FieldCanvas() {
  const t = useTranslations("builder.canvas");
  const fields = useBuilderStore((state) => state.fields);
  const hasSelection = useBuilderStore((state) =>
    state.fields.some((field) => field.id === state.selectedFieldId),
  );
  const moveField = useBuilderStore((state) => state.moveField);
  const fieldIds = useMemo(() => fields.map((field) => field.id), [fields]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) {
      void moveField(String(active.id), String(over.id));
    }
  };

  if (fields.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700">
        <p className="text-sm font-medium">{t("emptyTitle")}</p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t("emptyHint")}
        </p>
      </div>
    );
  }

  return (
    <DndContext
      id="builder-canvas"
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={fieldIds} strategy={verticalListSortingStrategy}>
        {!hasSelection ? (
          <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
            {t("selectHint")}
          </p>
        ) : null}
        <ul className="flex flex-col gap-3">
          {fields.map((field) => (
            <SortableFieldCard key={field.id} field={field} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

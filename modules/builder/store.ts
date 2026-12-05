import { arrayMove } from "@dnd-kit/sortable";
import { createStore } from "zustand/vanilla";
import {
  createFieldAction,
  removeFieldAction,
  reorderFieldsAction,
  updateFieldAction,
} from "@/modules/fields/actions";
import { validationMessage } from "@/i18n/validation";
import { getDefaultFieldConfig } from "@/modules/fields/registry";
import type { FieldType, FormFieldDTO } from "@/modules/fields/types";
import type { BuilderMode, FieldDefaults, FieldPatch } from "./types";

const SAVE_DELAY_MS = 600;

export type BuilderState = {
  formId: string;
  fields: FormFieldDTO[];
  selectedFieldId: string | null;
  mode: BuilderMode;
  isAdding: boolean;
  pendingRequests: number;
  dirtyCount: number;
  fieldErrors: Record<string, string>;
  error: string | null;
  addField: (type: FieldType, defaults: FieldDefaults) => Promise<void>;
  updateField: (fieldId: string, patch: FieldPatch) => void;
  removeField: (fieldId: string) => Promise<void>;
  moveField: (activeId: string, overId: string) => Promise<void>;
  selectField: (fieldId: string | null) => void;
  setMode: (mode: BuilderMode) => void;
  dismissError: () => void;
  flush: () => Promise<void>;
};

export type BuilderStore = ReturnType<typeof createBuilderStore>;

export function createBuilderStore(formId: string, initialFields: FormFieldDTO[]) {
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  return createStore<BuilderState>()((set, get) => {
    const syncDirtyCount = () => set({ dirtyCount: timers.size });

    async function trackRequest<T>(request: () => Promise<T>) {
      set((state) => ({ pendingRequests: state.pendingRequests + 1 }));
      try {
        return await request();
      } finally {
        set((state) => ({ pendingRequests: state.pendingRequests - 1 }));
      }
    }

    function setFieldError(fieldId: string, message: string | undefined) {
      set((state) => {
        const rest = Object.fromEntries(
          Object.entries(state.fieldErrors).filter(([key]) => key !== fieldId),
        );
        return { fieldErrors: message ? { ...rest, [fieldId]: message } : rest };
      });
    }

    function cancelTimer(fieldId: string) {
      const timer = timers.get(fieldId);
      if (timer) {
        clearTimeout(timer);
        timers.delete(fieldId);
        syncDirtyCount();
      }
    }

    async function persistField(fieldId: string) {
      timers.delete(fieldId);
      syncDirtyCount();

      const field = get().fields.find((item) => item.id === fieldId);
      if (!field) {
        return;
      }
      if (!field.label.trim()) {
        setFieldError(fieldId, validationMessage("labelRequired"));
        return;
      }

      const result = await trackRequest(() =>
        updateFieldAction(fieldId, {
          label: field.label,
          description: field.description ?? "",
          required: field.required,
          config: field.config,
        }),
      );
      setFieldError(fieldId, result.message);
    }

    return {
      formId,
      fields: initialFields,
      selectedFieldId: null,
      mode: "edit",
      isAdding: false,
      pendingRequests: 0,
      dirtyCount: 0,
      fieldErrors: {},
      error: null,

      async addField(type, defaults) {
        if (get().isAdding) {
          return;
        }
        set({ isAdding: true, error: null });

        const result = await trackRequest(() =>
          createFieldAction(formId, {
            type,
            label: defaults.label,
            description: "",
            required: false,
            config: getDefaultFieldConfig(type, defaults.options),
          }),
        );

        const created = result.field;
        if (created) {
          set((state) => ({
            fields: [...state.fields, created],
            selectedFieldId: created.id,
            isAdding: false,
          }));
          return;
        }
        set({ isAdding: false, error: result.message ?? validationMessage("addFieldFailed") });
      },

      updateField(fieldId, patch) {
        set((state) => ({
          fields: state.fields.map((field) =>
            field.id === fieldId ? ({ ...field, ...patch } as FormFieldDTO) : field,
          ),
        }));

        const existing = timers.get(fieldId);
        if (existing) {
          clearTimeout(existing);
        }
        timers.set(
          fieldId,
          setTimeout(() => void persistField(fieldId), SAVE_DELAY_MS),
        );
        syncDirtyCount();
      },

      async removeField(fieldId) {
        const { fields: previousFields, selectedFieldId: previousSelection } = get();
        cancelTimer(fieldId);
        setFieldError(fieldId, undefined);
        set({
          fields: previousFields.filter((field) => field.id !== fieldId),
          selectedFieldId: previousSelection === fieldId ? null : previousSelection,
          error: null,
        });

        const result = await trackRequest(() => removeFieldAction(fieldId));
        if (result.message) {
          set({
            fields: previousFields,
            selectedFieldId: previousSelection,
            error: result.message,
          });
        }
      },

      async moveField(activeId, overId) {
        if (activeId === overId) {
          return;
        }
        const previousFields = get().fields;
        const from = previousFields.findIndex((field) => field.id === activeId);
        const to = previousFields.findIndex((field) => field.id === overId);
        if (from < 0 || to < 0) {
          return;
        }

        const reordered = arrayMove(previousFields, from, to).map((field, index) => ({
          ...field,
          order: index,
        })) as FormFieldDTO[];
        set({ fields: reordered, error: null });

        const result = await trackRequest(() =>
          reorderFieldsAction(
            formId,
            reordered.map((field) => field.id),
          ),
        );
        if (result.message) {
          set({ fields: previousFields, error: result.message });
        }
      },

      selectField(fieldId) {
        set({ selectedFieldId: fieldId });
      },

      setMode(mode) {
        set({ mode });
      },

      dismissError() {
        set({ error: null });
      },

      async flush() {
        const pendingIds = [...timers.keys()];
        for (const fieldId of pendingIds) {
          const timer = timers.get(fieldId);
          if (timer) {
            clearTimeout(timer);
          }
        }
        await Promise.all(pendingIds.map(persistField));
      },
    };
  });
}

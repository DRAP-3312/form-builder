"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import type { FormFieldDTO } from "@/modules/fields/types";
import { createBuilderStore, type BuilderState, type BuilderStore } from "./store";

const BuilderStoreContext = createContext<BuilderStore | null>(null);

type BuilderStoreProviderProps = {
  formId: string;
  initialFields: FormFieldDTO[];
  children: ReactNode;
};

export function BuilderStoreProvider({
  formId,
  initialFields,
  children,
}: BuilderStoreProviderProps) {
  const [store] = useState(() => createBuilderStore(formId, initialFields));

  useEffect(
    () => () => {
      void store.getState().flush();
    },
    [store],
  );

  return <BuilderStoreContext value={store}>{children}</BuilderStoreContext>;
}

export function useBuilderStore<T>(selector: (state: BuilderState) => T): T {
  const store = useContext(BuilderStoreContext);
  if (!store) {
    throw new Error("useBuilderStore must be used within BuilderStoreProvider");
  }
  return useStore(store, selector);
}

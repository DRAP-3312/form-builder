"use client";

import { useEffect } from "react";
import { trackPageViewAction } from "../actions";
import type { TrackedPage } from "../types";

export function PageViewTracker({ page }: { page: TrackedPage }) {
  useEffect(() => {
    void trackPageViewAction(page);
  }, [page]);

  return null;
}

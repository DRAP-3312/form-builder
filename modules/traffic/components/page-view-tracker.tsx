"use client";

import { useEffect } from "react";
import { trackPageViewAction } from "../actions";
import type { TrackPageViewInput } from "../schemas";

export function PageViewTracker({ view }: { view: TrackPageViewInput }) {
  const page = view.page;
  const slug = view.page === "PUBLIC_FORM" ? view.slug : null;

  useEffect(() => {
    trackPageViewAction(page === "PUBLIC_FORM" ? { page, slug } : { page }).catch(() => undefined);
  }, [page, slug]);

  return null;
}

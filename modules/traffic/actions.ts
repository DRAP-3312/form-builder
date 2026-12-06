"use server";

import { trackedPageSchema } from "./schemas";
import { recordPageView } from "./service";

export async function trackPageViewAction(page: unknown) {
  const parsed = trackedPageSchema.safeParse(page);
  if (!parsed.success) {
    return;
  }
  await recordPageView(parsed.data);
}

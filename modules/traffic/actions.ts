"use server";

import { trackPageViewSchema } from "./schemas";
import { recordPageView } from "./service";

export async function trackPageViewAction(input: unknown) {
  const parsed = trackPageViewSchema.safeParse(input);
  if (!parsed.success) {
    return;
  }
  await recordPageView(parsed.data);
}

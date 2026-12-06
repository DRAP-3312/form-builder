"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { isRateLimited, RATE_LIMITS } from "@/lib/rate-limit";
import { z } from "zod";
import { submitPublicForm } from "./service";
import type { SubmitFormResult } from "./types";

const slugSchema = z.string().min(1).max(200);
const honeypotSchema = z.string().max(500);

export async function submitFormAction(
  slug: string,
  values: unknown,
  honeypot: string,
): Promise<SubmitFormResult> {
  const parsedSlug = slugSchema.safeParse(slug);
  const parsedHoneypot = honeypotSchema.safeParse(honeypot);
  if (!parsedSlug.success || !parsedHoneypot.success) {
    const t = await getTranslations("common");
    return { success: false, message: t("invalidData") };
  }

  if (await isRateLimited(`submit:${parsedSlug.data}`, RATE_LIMITS.submitPublicForm)) {
    const t = await getTranslations("common");
    return { success: false, message: t("rateLimited") };
  }

  const result = await submitPublicForm(parsedSlug.data, values, parsedHoneypot.data);
  if (result.success) {
    revalidatePath("/dashboard", "layout");
  }
  return result;
}

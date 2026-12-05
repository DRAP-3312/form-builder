"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  isAppLocale,
  LOCALE_COOKIE_MAX_AGE_SECONDS,
  LOCALE_COOKIE_NAME,
} from "@/i18n/config";

export async function setLocaleAction(locale: unknown) {
  if (!isAppLocale(locale)) {
    return;
  }

  (await cookies()).set(LOCALE_COOKIE_NAME, locale, {
    path: "/",
    maxAge: LOCALE_COOKIE_MAX_AGE_SECONDS,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}

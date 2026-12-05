import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { isAppLocale, LOCALE_COOKIE_NAME, pickLocaleFromAcceptLanguage } from "./config";

async function resolveLocale() {
  const stored = (await cookies()).get(LOCALE_COOKIE_NAME)?.value;
  if (isAppLocale(stored)) {
    return stored;
  }
  return pickLocaleFromAcceptLanguage((await headers()).get("accept-language"));
}

export default getRequestConfig(async () => {
  const locale = await resolveLocale();
  const messages = (await import(`../messages/${locale}.json`)).default;
  return { locale, messages };
});

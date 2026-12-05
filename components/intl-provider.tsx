import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { HtmlLang } from "./html-lang";

export async function IntlProvider({ children }: { children: ReactNode }) {
  const locale = await getLocale();

  return (
    <NextIntlClientProvider locale={locale}>
      <HtmlLang locale={locale} />
      {children}
    </NextIntlClientProvider>
  );
}

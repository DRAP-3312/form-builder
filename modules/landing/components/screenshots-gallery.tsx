import { useTranslations } from "next-intl";
import { SCREENSHOT_KEYS } from "../constants";
import { SCREENSHOTS } from "../screenshots";
import { ScreenshotsCarousel } from "./screenshots-carousel";

export function ScreenshotsGallery() {
  const t = useTranslations("landing.gallery");

  const slides = SCREENSHOT_KEYS.map((key) => ({
    key,
    image: SCREENSHOTS[key],
    alt: t(`items.${key}.alt`),
    title: t(`items.${key}.title`),
    description: t(`items.${key}.description`),
  }));

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pb-12 sm:px-6">
      <h2 className="text-2xl font-semibold tracking-tight">{t("title")}</h2>
      <ScreenshotsCarousel slides={slides} label={t("title")} />
    </section>
  );
}

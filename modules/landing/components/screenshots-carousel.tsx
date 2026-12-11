"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { getButtonClassName } from "@/components/ui/button";
import { AUTOPLAY_INTERVAL_MS } from "../constants";

export type CarouselSlide = {
  key: string;
  image: StaticImageData;
  alt: string;
  title: string;
  description: string;
};

type ScreenshotsCarouselProps = {
  slides: CarouselSlide[];
  label: string;
};

const IMAGE_SIZES = "(min-width: 1024px) 896px, 100vw";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function readReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function readReducedMotionOnServer() {
  return true;
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === "left" ? "M12.5 4.5 7 10l5.5 5.5" : "M7.5 4.5 13 10l-5.5 5.5"} />
    </svg>
  );
}

export function ScreenshotsCarousel({ slides, label }: ScreenshotsCarouselProps) {
  const t = useTranslations("landing.gallery");
  const trackRef = useRef<HTMLUListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPointerInside, setIsPointerInside] = useState(false);
  const [hasKeyboardFocus, setHasKeyboardFocus] = useState(false);
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    readReducedMotion,
    readReducedMotionOnServer,
  );

  const isAutoplayActive =
    !prefersReducedMotion && !isPausedByUser && !isPointerInside && !hasKeyboardFocus;

  const scrollToSlide = (index: number) => {
    const track = trackRef.current;
    if (!track) {
      return;
    }
    track.scrollTo({
      left: index * track.clientWidth,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const showNext = () => scrollToSlide((activeIndex + 1) % slides.length);
  const showPrevious = () => scrollToSlide((activeIndex - 1 + slides.length) % slides.length);

  useEffect(() => {
    if (!isAutoplayActive) {
      return;
    }
    const timer = window.setTimeout(() => {
      const track = trackRef.current;
      if (!track) {
        return;
      }
      track.scrollTo({
        left: ((activeIndex + 1) % slides.length) * track.clientWidth,
        behavior: "smooth",
      });
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [isAutoplayActive, activeIndex, slides.length]);

  const handleScroll = () => {
    const track = trackRef.current;
    if (track && track.clientWidth > 0) {
      setActiveIndex(Math.round(track.scrollLeft / track.clientWidth));
    }
  };

  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType === "mouse") {
      setIsPointerInside(true);
    }
  };

  const handleFocus = (event: FocusEvent) => {
    if (event.target.matches(":focus-visible")) {
      setHasKeyboardFocus(true);
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className="flex flex-col gap-4"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={() => setIsPointerInside(false)}
      onFocus={handleFocus}
      onBlur={() => setHasKeyboardFocus(false)}
    >
      <ul
        ref={trackRef}
        onScroll={handleScroll}
        aria-live={isAutoplayActive ? "off" : "polite"}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, index) => (
          <li
            key={slide.key}
            role="group"
            aria-roledescription="slide"
            aria-label={t("slideLabel", { current: index + 1, total: slides.length })}
            className="flex w-full shrink-0 snap-center flex-col gap-3"
          >
            <Image
              src={slide.image}
              alt={slide.alt}
              sizes={IMAGE_SIZES}
              priority={index === 0}
              className="h-auto w-full rounded-xl border border-zinc-300 dark:border-zinc-700"
            />
            <div className="flex flex-col gap-1">
              <span className="font-medium">{slide.title}</span>
              <span className="text-sm text-zinc-600 dark:text-zinc-400">{slide.description}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={showPrevious}
            aria-label={t("previous")}
            className={getButtonClassName("ghost", "h-9 w-9 px-0")}
          >
            <ChevronIcon direction="left" />
          </button>
          <button
            type="button"
            onClick={showNext}
            aria-label={t("next")}
            className={getButtonClassName("ghost", "h-9 w-9 px-0")}
          >
            <ChevronIcon direction="right" />
          </button>
        </div>
        <div className="flex items-center">
          {slides.map((slide, index) => (
            <button
              key={slide.key}
              type="button"
              onClick={() => scrollToSlide(index)}
              aria-label={t("goTo", { number: index + 1 })}
              aria-current={index === activeIndex}
              className="group p-2"
            >
              <span
                className={`block h-2.5 w-2.5 rounded-full transition ${
                  index === activeIndex
                    ? "bg-foreground"
                    : "bg-zinc-300 group-hover:bg-zinc-400 dark:bg-zinc-700 dark:group-hover:bg-zinc-600"
                }`}
              />
            </button>
          ))}
        </div>
        {prefersReducedMotion ? (
          <span className="w-16" aria-hidden="true" />
        ) : (
          <button
            type="button"
            onClick={() => setIsPausedByUser((paused) => !paused)}
            className="w-16 text-right text-sm text-zinc-600 underline dark:text-zinc-400"
          >
            {isPausedByUser ? t("play") : t("pause")}
          </button>
        )}
      </div>
    </section>
  );
}

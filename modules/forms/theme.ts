import type { CSSProperties } from "react";
import { formThemeSchema } from "./schemas";
import type { FormTheme } from "./types";

export const DEFAULT_PRIMARY_COLOR = "#4f46e5";

export const THEME_PRESETS = [
  { name: "Índigo", color: "#4f46e5" },
  { name: "Azul", color: "#2563eb" },
  { name: "Verde", color: "#15803d" },
  { name: "Rojo", color: "#dc2626" },
  { name: "Naranja", color: "#c2410c" },
  { name: "Rosa", color: "#be185d" },
  { name: "Grafito", color: "#3f3f46" },
] as const;

const DARK_TEXT = "#111827";
const LIGHT_TEXT = "#ffffff";

export function parseFormTheme(raw: unknown): FormTheme {
  const parsed = formThemeSchema.safeParse(raw);
  return parsed.success ? parsed.data : { primaryColor: DEFAULT_PRIMARY_COLOR };
}

function toLinearChannel(channel: number) {
  const normalized = channel / 255;
  return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function getRelativeLuminance(hex: string) {
  const red = toLinearChannel(Number.parseInt(hex.slice(1, 3), 16));
  const green = toLinearChannel(Number.parseInt(hex.slice(3, 5), 16));
  const blue = toLinearChannel(Number.parseInt(hex.slice(5, 7), 16));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function getContrastRatio(first: number, second: number) {
  const [lighter, darker] = first >= second ? [first, second] : [second, first];
  return (lighter + 0.05) / (darker + 0.05);
}

export function getReadableTextColor(backgroundHex: string) {
  const background = getRelativeLuminance(backgroundHex);
  const withLight = getContrastRatio(background, getRelativeLuminance(LIGHT_TEXT));
  const withDark = getContrastRatio(background, getRelativeLuminance(DARK_TEXT));
  return withLight >= withDark ? LIGHT_TEXT : DARK_TEXT;
}

export function getThemeStyle(theme: FormTheme): CSSProperties {
  return {
    "--form-primary": theme.primaryColor,
    "--form-primary-contrast": getReadableTextColor(theme.primaryColor),
  } as CSSProperties;
}

export const primaryButtonStyle: CSSProperties = {
  backgroundColor: "var(--form-primary)",
  color: "var(--form-primary-contrast)",
};

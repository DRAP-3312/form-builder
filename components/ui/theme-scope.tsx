import type { ComponentPropsWithoutRef } from "react";

export type ThemeScopeMode = "auto" | "light" | "dark";

type ThemeScopeProps = ComponentPropsWithoutRef<"div"> & {
  mode: ThemeScopeMode;
};

const MODE_CLASS_NAMES: Record<ThemeScopeMode, string> = {
  auto: "",
  light: "light",
  dark: "dark",
};

export function ThemeScope({ mode, className = "", ...props }: ThemeScopeProps) {
  return (
    <div
      className={`bg-background text-foreground ${MODE_CLASS_NAMES[mode]} ${className}`}
      {...props}
    />
  );
}

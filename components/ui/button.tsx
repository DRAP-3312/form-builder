import type { ComponentProps } from "react";

type ButtonVariant = "primary" | "ghost" | "danger";

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
};

const baseClassName =
  "inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-foreground text-background hover:opacity-90",
  ghost:
    "border border-zinc-300 text-foreground hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export function getButtonClassName(variant: ButtonVariant = "primary", className = "") {
  return `${baseClassName} ${variants[variant]} ${className}`.trim();
}

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={getButtonClassName(variant, className)} {...props} />
  );
}

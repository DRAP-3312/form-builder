import type { ComponentProps } from "react";

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input
      className={`h-10 w-full rounded-md border border-zinc-300 bg-background px-3 text-base text-foreground sm:text-sm outline-none transition placeholder:text-zinc-400 focus:border-[color:var(--form-primary,var(--foreground))] dark:border-zinc-700 ${className}`}
      {...props}
    />
  );
}

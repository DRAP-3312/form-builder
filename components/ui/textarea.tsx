import type { ComponentProps } from "react";

export function Textarea({ className = "", ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={`min-h-24 w-full rounded-md border border-zinc-300 bg-background px-3 py-2 text-base text-foreground sm:text-sm outline-none transition placeholder:text-zinc-400 focus:border-[color:var(--form-primary,var(--foreground))] dark:border-zinc-700 ${className}`}
      {...props}
    />
  );
}

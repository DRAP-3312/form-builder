import type { ComponentProps } from "react";

export function Select({ className = "", ...props }: ComponentProps<"select">) {
  return (
    <select
      className={`h-10 w-full rounded-md border border-zinc-300 bg-background px-3 text-sm text-foreground outline-none transition focus:border-[color:var(--form-primary,var(--foreground))] dark:border-zinc-700 ${className}`}
      {...props}
    />
  );
}

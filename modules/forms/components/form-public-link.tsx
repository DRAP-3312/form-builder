"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export function FormPublicLink({ slug }: { slug: string }) {
  const t = useTranslations("forms.publicLink");
  const [copied, setCopied] = useState(false);
  const path = `/f/${slug}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={path} target="_blank" rel="noreferrer" className="text-sm font-medium underline">
        {path}
      </a>
      <Button variant="ghost" className="h-8 px-3" onClick={copyLink}>
        {t("copy")}
      </Button>
      <span role="status" className="text-sm text-green-700 dark:text-green-400">
        {copied ? t("copied") : ""}
      </span>
    </div>
  );
}

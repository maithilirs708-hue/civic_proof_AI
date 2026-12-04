"use client";

import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export function SkipToMainLink() {
  const { language, t } = useInterfaceLanguage();
  return (
    <a
      href="#main-content"
      lang={language}
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-forest focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-ivory"
    >
      {t("app.skip")}
    </a>
  );
}

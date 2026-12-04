"use client";

import Link from "next/link";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export function ReportAccessError({
  href,
}: {
  readonly href: string;
}) {
  const { text } = useInterfaceLanguage();

  return (
    <main className="mx-auto max-w-3xl p-6">
      <p
        role="alert"
        className="rounded-xl border border-border bg-surface p-4 text-sm"
      >
        {text(
          "We could not verify your account right now. Please try again when the service is available."
        )}
      </p>
      <Link
        className="mt-4 inline-block text-sm font-medium text-forest underline"
        href={href}
      >
        {text("Return to sign in")}
      </Link>
    </main>
  );
}

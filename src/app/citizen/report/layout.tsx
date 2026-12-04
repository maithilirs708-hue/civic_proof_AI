import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface SessionResponse {
  readonly data?: {
    readonly user?: {
      readonly role?: string;
    } | null;
  };
}

export default async function AuthenticatedReportLayout({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("civicproof_session")?.value;
  const signInPath = "/auth/sign-in?returnTo=%2Fcitizen%2Freport";

  if (!sessionToken) {
    redirect(signInPath);
  }

  const apiOrigin = (
    process.env.CIVICPROOF_API_ORIGIN ?? "http://localhost:4000"
  ).replace(/\/$/, "");
  let response: Response;
  try {
    response = await fetch(`${apiOrigin}/api/auth/me`, {
      headers: { cookie: `civicproof_session=${encodeURIComponent(sessionToken)}` },
      cache: "no-store",
    });
  } catch {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <p role="alert" className="rounded-xl border border-border bg-surface p-4 text-sm">
          We could not verify your account right now. Please try again when the service is available.
        </p>
        <Link className="mt-4 inline-block text-sm font-medium text-forest underline" href={signInPath}>
          Return to sign in
        </Link>
      </main>
    );
  }

  if (response.status === 401) {
    redirect(signInPath);
  }

  if (!response.ok) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <p role="alert" className="rounded-xl border border-border bg-surface p-4 text-sm">
          We could not verify your account right now. Please try again when the service is available.
        </p>
        <Link className="mt-4 inline-block text-sm font-medium text-forest underline" href={signInPath}>
          Return to sign in
        </Link>
      </main>
    );
  }

  const body = await response.json() as SessionResponse;
  if (body.data?.user?.role !== "Citizen") {
    redirect("/officer");
  }

  return children;
}

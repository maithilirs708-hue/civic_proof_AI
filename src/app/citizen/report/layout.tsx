import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ReportAccessError } from "@/components/layout/ReportAccessError";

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
    return <ReportAccessError href={signInPath} />;
  }

  if (response.status === 401) {
    redirect(signInPath);
  }

  if (!response.ok) {
    return <ReportAccessError href={signInPath} />;
  }

  const body = await response.json() as SessionResponse;
  if (body.data?.user?.role !== "Citizen") {
    redirect("/officer");
  }

  return children;
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert, ShieldCheck, Users } from "lucide-react";
import { useDemoStore } from "@/services/demoStore";
import { useAuth } from "@/services/authContext";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export default function SignInPage() {
  const router = useRouter();
  const { switchDemoRole } = useDemoStore();
  const { language, t } = useInterfaceLanguage();
  const { isDemoMode, login, error: sessionError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRolePreview = (role: "citizen" | "officer") => {
    switchDemoRole(role);
    router.push(role === "citizen" ? "/citizen" : "/officer");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const user = await login(email, password);
      router.replace(user.role === "Officer" ? "/officer" : "/citizen");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Badge tone={isDemoMode ? "warning" : "neutral"}>
            <span lang={language}>{isDemoMode ? t("signIn.badge") : "Secure account access"}</span>
          </Badge>
          <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
            <span lang={language}>{t("signIn.title")}</span>
          </h1>
          <p className="mt-1 text-sm text-slate-muted">
            <span lang={language}>{t("signIn.intro")}</span>
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-4 text-xs text-[var(--civic-warning-text)]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong>Notice:</strong>{" "}
            <span lang={language}>
              {isDemoMode
                ? t("signIn.notice")
                : "Sign-in is required to access complaints. Accounts use self-hosted CivicProof authentication."}
            </span>
          </p>
        </div>

        {isDemoMode ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="flex flex-col justify-between">
              <CardHeader
                title={t("signIn.citizen")}
                description={t("signIn.citizenDescription")}
                lang={language}
              />
              <Button
                variant="primary"
                onClick={() => handleRolePreview("citizen")}
                className="w-full"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                <span lang={language}>{t("signIn.previewCitizen")}</span>
              </Button>
            </Card>
            <Card className="flex flex-col justify-between">
              <CardHeader
                title={t("signIn.officer")}
                description={t("signIn.officerDescription")}
                lang={language}
              />
              <Button
                variant="secondary"
                onClick={() => handleRolePreview("officer")}
                className="w-full"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span lang={language}>{t("signIn.previewOfficer")}</span>
              </Button>
            </Card>
          </div>
        ) : (
          <Card>
            <CardHeader title="Sign in to CivicProof" description="Use your registered email and password." />
            <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="sign-in-email" className="mb-1 block text-sm font-medium text-charcoal">
                  Email address
                </label>
                <input
                  id="sign-in-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
                />
              </div>
              <div>
                <label htmlFor="sign-in-password" className="mb-1 block text-sm font-medium text-charcoal">
                  Password
                </label>
                <input
                  id="sign-in-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  maxLength={128}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
                />
              </div>
              {error || sessionError ? (
                <p role="alert" className="text-sm text-[var(--civic-danger-text)]">
                  {error ?? sessionError}
                </p>
              ) : null}
              <Button type="submit" className="w-full" disabled={isSubmitting} aria-busy={isSubmitting}>
                {isSubmitting ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          </Card>
        )}

        <p className="text-center text-xs text-slate-muted">
          <span lang={language}>{t("signIn.registration")}</span>{" "}
          <Link
            href="/auth/register"
            className="font-medium text-forest underline-offset-4 hover:underline"
          >
            <span lang={language}>{t("signIn.registrationLink")}</span>
          </Link>
        </p>
      </div>
    </AppShell>
  );
}

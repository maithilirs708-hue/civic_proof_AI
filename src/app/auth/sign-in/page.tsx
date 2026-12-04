"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/services/authContext";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";
import { getAuthPageHref, getCitizenReturnPath, getPostAuthPath } from "@/services/authNavigation";

export default function SignInPage() {
  const router = useRouter();
  const { language, t, text } = useInterfaceLanguage();
  const { login, error: sessionError, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const user = await login(email, password);
      router.replace(getPostAuthPath(user.role, window.location.search));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? text(requestError.message)
          : text("Unable to sign in. Please try again.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Badge tone="neutral">
            <span lang={language}>{text("Secure account access")}</span>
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
            <strong>{text("Notice:")}</strong>{" "}
            <span lang={language}>
              {text("Sign in with your CivicProof account. Citizens can register; officer accounts are provisioned by the municipality.")}
            </span>
          </p>
        </div>

        <Card>
          <CardHeader title={text("Sign in to CivicProof")} description={text("Use your registered email and password.")} />
          <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="sign-in-email" className="mb-1 block text-sm font-medium text-charcoal">
                {text("Email address")}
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
                {text("Password")}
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
                {text(error ?? sessionError ?? "")}
              </p>
            ) : null}
            <Button type="submit" className="w-full" disabled={isSubmitting || isLoading} aria-busy={isSubmitting}>
              {text(isSubmitting ? "Signing in…" : "Sign in")}
            </Button>
          </form>
        </Card>

        <p className="text-center text-xs text-slate-muted">
          <span lang={language}>{t("signIn.registration")}</span>{" "}
          <Link
            href="/auth/register"
            onClick={(event) => {
              const returnPath = getCitizenReturnPath(window.location.search);
              if (returnPath) {
                event.preventDefault();
                router.push(getAuthPageHref("/auth/register", returnPath));
              }
            }}
            className="font-medium text-forest underline-offset-4 hover:underline"
          >
            <span lang={language}>{t("signIn.registrationLink")}</span>
          </Link>
        </p>
      </div>
    </AppShell>
  );
}

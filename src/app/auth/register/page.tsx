"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { useAuth } from "@/services/authContext";
import { getAuthPageHref, getCitizenReturnPath, getPostAuthPath } from "@/services/authNavigation";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export default function RegisterPage() {
  const router = useRouter();
  const { language, text } = useInterfaceLanguage();
  const { register, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError(text("Passwords do not match."));
      return;
    }
    if (password.length < 12) {
      setError(text("Use a password with at least 12 characters."));
      return;
    }
    setIsSubmitting(true);
    try {
      const user = await register(email, password);
      router.replace(getPostAuthPath(user.role, window.location.search));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? text(requestError.message)
          : text("Unable to create the account. Please try again.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-xl space-y-6">
        <div>
          <Badge tone="neutral">{text("Citizen account")}</Badge>
          <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
            {text("Citizen Registration")}
          </h1>
          <p className="mt-1 text-sm text-slate-muted">
            {text("Create a citizen account to submit and track your own complaints.")}
          </p>
        </div>

        <Card>
          <CardHeader
            title={text("Create a citizen account")}
            description={text("Your credentials are handled by this CivicProof server.")}
          />
          <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="register-email" className="mb-1 block text-sm font-medium text-charcoal">
                {text("Email address")}
              </label>
              <input
                id="register-email"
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
              <label htmlFor="register-password" className="mb-1 block text-sm font-medium text-charcoal">
                {text("Password")}
              </label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={12}
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-describedby="password-requirement"
                className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
              />
              <p id="password-requirement" className="mt-1 text-xs text-slate-muted" lang={language}>
                {text("Use at least 12 characters.")}
              </p>
            </div>
            <div>
              <label htmlFor="register-confirm-password" className="mb-1 block text-sm font-medium text-charcoal">
                {text("Confirm password")}
              </label>
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                maxLength={128}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
              />
            </div>
            {error ? (
              <p role="alert" className="text-sm text-[var(--civic-danger-text)]">
                {error}
              </p>
            ) : null}
            <Button type="submit" className="w-full" disabled={isSubmitting || isLoading} aria-busy={isSubmitting}>
              {text(isSubmitting ? "Creating account…" : "Create account")}
            </Button>
          </form>
          <div className="mt-5">
            <Link
              href="/auth/sign-in"
              onClick={(event) => {
                const returnPath = getCitizenReturnPath(window.location.search);
                if (returnPath) {
                  event.preventDefault();
                  router.push(getAuthPageHref("/auth/sign-in", returnPath));
                }
              }}
              className="text-sm font-medium text-forest underline-offset-4 hover:underline"
            >
              {text("Already registered? Sign in")}
            </Link>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

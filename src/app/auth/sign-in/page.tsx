"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert, ShieldCheck, Users } from "lucide-react";
import { useDemoStore } from "@/services/demoStore";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export default function SignInPage() {
  const router = useRouter();
  const { switchDemoRole } = useDemoStore();
  const { language, t } = useInterfaceLanguage();

  const handleRolePreview = (role: "citizen" | "officer") => {
    switchDemoRole(role);
    router.push(role === "citizen" ? "/citizen" : "/officer");
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Badge tone="warning">
            <span lang={language}>{t("signIn.badge")}</span>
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
            <span lang={language}>{t("signIn.notice")}</span>
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="flex flex-col justify-between">
            <div>
              <CardHeader
                title={t("signIn.citizen")}
                description={t("signIn.citizenDescription")}
                lang={language}
              />
            </div>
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
            <div>
              <CardHeader
                title={t("signIn.officer")}
                description={t("signIn.officerDescription")}
                lang={language}
              />
            </div>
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

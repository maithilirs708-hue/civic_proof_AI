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

export default function SignInPage() {
  const router = useRouter();
  const { switchDemoRole } = useDemoStore();

  const handleRolePreview = (role: "citizen" | "officer") => {
    switchDemoRole(role);
    router.push(role === "citizen" ? "/citizen" : "/officer");
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Badge tone="warning">Frontend Demonstration Preview</Badge>
          <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
            Workspace Access (Demo Mode)
          </h1>
          <p className="mt-1 text-sm text-slate-muted">
            Backend authentication is not yet integrated. Select a workspace
            preview below without entering or storing any passwords.
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-4 text-xs text-[var(--civic-warning-text)]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong>Notice:</strong> Role switching only previews Citizen or
            Municipal Officer views locally. No user accounts, credentials, or
            passwords are collected or stored.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="flex flex-col justify-between">
            <div>
              <CardHeader
                title="Citizen Workspace"
                description="Submit complaints, track progress, and review resolution evidence."
              />
            </div>
            <Button
              variant="primary"
              onClick={() => handleRolePreview("citizen")}
              className="w-full"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>Preview as Demo Citizen</span>
            </Button>
          </Card>

          <Card className="flex flex-col justify-between">
            <div>
              <CardHeader
                title="Municipal Officer Workspace"
                description="Review priority queues, inspect evidence, and post updates."
              />
            </div>
            <Button
              variant="secondary"
              onClick={() => handleRolePreview("officer")}
              className="w-full"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Preview as Demo Officer</span>
            </Button>
          </Card>
        </div>

        <p className="text-center text-xs text-slate-muted">
          Looking for registration preview?{" "}
          <Link
            href="/auth/register"
            className="font-medium text-forest underline-offset-4 hover:underline"
          >
            View citizen registration interface
          </Link>
        </p>
      </div>
    </AppShell>
  );
}

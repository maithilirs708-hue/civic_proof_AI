import React from "react";
import { FoundationPlaceholder } from "@/components/layout/FoundationPlaceholder";

export default function SignInFoundationPage() {
  return (
    <FoundationPlaceholder
      title="Sign In (Demonstration Preview)"
      description="Frontend demonstration preview only. No backend authentication is integrated yet, and no passwords are collected or stored."
      phaseLabel="Scheduled for Phase 4"
      plannedItems={[
        "Citizen and officer sign-in / registration UI wired to future backend auth contracts",
        "Explicit transparency banner when running without backend authentication",
      ]}
      showSidebar={false}
    />
  );
}

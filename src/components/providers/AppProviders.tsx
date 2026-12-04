"use client";

import React from "react";
import { MotionConfig } from "motion/react";
import { DemoStoreProvider } from "@/services/demoStore";
import { InterfaceLanguageProvider } from "@/services/interfaceLanguage";
import { AuthProvider } from "@/services/authContext";

export function AppProviders({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <InterfaceLanguageProvider>
        <AuthProvider>
          <DemoStoreProvider>{children}</DemoStoreProvider>
        </AuthProvider>
      </InterfaceLanguageProvider>
    </MotionConfig>
  );
}

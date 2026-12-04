"use client";

import React from "react";
import { MotionConfig } from "motion/react";
import { DemoStoreProvider } from "@/services/demoStore";
import { InterfaceLanguageProvider } from "@/services/interfaceLanguage";

export function AppProviders({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <InterfaceLanguageProvider>
        <DemoStoreProvider>{children}</DemoStoreProvider>
      </InterfaceLanguageProvider>
    </MotionConfig>
  );
}

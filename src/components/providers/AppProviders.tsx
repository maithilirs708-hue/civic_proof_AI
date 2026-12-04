"use client";

import React from "react";
import { MotionConfig } from "motion/react";
import { DemoStoreProvider } from "@/services/demoStore";

export function AppProviders({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <DemoStoreProvider>{children}</DemoStoreProvider>
    </MotionConfig>
  );
}

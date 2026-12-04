"use client";

import { MotionConfig } from "framer-motion";
import { ToastProvider } from "./Toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    // reducedMotion="user" turns animations off for people who ask for less motion
    <MotionConfig reducedMotion="user">
      <ToastProvider>{children}</ToastProvider>
    </MotionConfig>
  );
}

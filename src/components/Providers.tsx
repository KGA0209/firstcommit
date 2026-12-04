"use client";

import { MotionConfig } from "framer-motion";
import { ToastProvider } from "./Toast";
import { Celebration } from "./Celebration";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    // reducedMotion="user" turns animations off for people who ask for less motion
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        {children}
        <Celebration />
      </ToastProvider>
    </MotionConfig>
  );
}

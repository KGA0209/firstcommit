import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "My Journey" };

export default function JourneyPage() {
  return <ComingSoon title="My Journey" text="Your saved issues, progress and level-ups will live here. Issues you save are already being kept for you." />;
}

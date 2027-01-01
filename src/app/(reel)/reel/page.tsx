import type { Metadata } from "next";
import { Reel } from "@/components/reel/reel";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function HomePage() {
  return <Reel />;
}

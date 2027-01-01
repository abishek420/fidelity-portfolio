import type { Metadata } from "next";
import { Rail } from "@/components/rail";
import { LivingGrid } from "@/components/living-grid";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// The first homepage layout (left rail + stacked sections), kept at /v1 for comparison.
export default function ClassicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <div className="grid-lines" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ ["--i" as string]: i }} />)}
      </div>
      <LivingGrid />
      <div className="shell">
        <Rail />
        <main id="main" tabIndex={-1} className="main">{children}</main>
      </div>
    </>
  );
}

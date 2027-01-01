import type { Metadata } from "next";
import { CreativePage } from "@/components/pages/creative-page";
export const metadata: Metadata = { title: "Creative", description: "Campaign design for Citi Singapore, Citi × SMRT (Gold, Loyalty & Engagement Awards 2026), ViewQwest and Union Digital Bank: EDM, gamification, OOH and funnel creative.", alternates: { canonical: "/creative" }, openGraph: { title: "Creative — Abishek", description: "Campaign design for Citi Singapore, Citi × SMRT (Gold, Loyalty & Engagement Awards 2026), ViewQwest and Union Digital Bank: EDM, gamification, OOH and funnel creative.", url: "/creative" } };
export default function Page() { return <CreativePage />; }

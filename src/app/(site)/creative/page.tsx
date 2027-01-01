import type { Metadata } from "next";
import { site } from "@/content/site";
import { CreativePage } from "@/components/pages/creative-page";
export const metadata: Metadata = { title: "Creative", description: "Campaign design for Citi Singapore, Citi × SMRT (Gold, Loyalty & Engagement Awards 2026), ViewQwest and Union Digital Bank: EDM, gamification, OOH and funnel creative.", alternates: { canonical: `${site.url}/creative/` }, openGraph: { title: "Creative — Abishek", description: "Campaign design for Citi Singapore, Citi × SMRT (Gold, Loyalty & Engagement Awards 2026), ViewQwest and Union Digital Bank: EDM, gamification, OOH and funnel creative.", url: `${site.url}/creative/` } };
export default function Page() { return <CreativePage />; }

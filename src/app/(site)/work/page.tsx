import type { Metadata } from "next";
import { WorkPage } from "@/components/pages/work-page";
export const metadata: Metadata = { title: "Work", description: "Selected product design case studies: Citi Hong Kong, Universal Asset, Media Optimizer, QIIB, ViewQwest and Xerago.ai. Enterprise UX, banking UX and design systems.", alternates: { canonical: "/work" }, openGraph: { title: "Work — Abishek", description: "Selected product design case studies: Citi Hong Kong, Universal Asset, Media Optimizer, QIIB, ViewQwest and Xerago.ai. Enterprise UX, banking UX and design systems.", url: "/work" } };
export default function Page() { return <WorkPage />; }

import type { Metadata } from "next";
import { site } from "@/content/site";
import { WorkPage } from "@/components/pages/work-page";
export const metadata: Metadata = { title: "Work", description: "Selected product design case studies: Citi Hong Kong, Universal Asset, Media Optimizer, QIIB, ViewQwest and Xerago.ai. Enterprise UX, banking UX and design systems.", alternates: { canonical: `${site.url}/work/` }, openGraph: { title: "Work — Abishek", description: "Selected product design case studies: Citi Hong Kong, Universal Asset, Media Optimizer, QIIB, ViewQwest and Xerago.ai. Enterprise UX, banking UX and design systems.", url: `${site.url}/work/` } };
export default function Page() { return <WorkPage />; }

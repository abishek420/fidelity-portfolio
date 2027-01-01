import type { Metadata } from "next";
import { site } from "@/content/site";
import { AboutPage } from "@/components/pages/about-page";
export const metadata: Metadata = { title: "About", description: "Senior Product Designer with 4.5+ years across enterprise UX, fintech and banking. From front-end developer to product designer: process, toolkit and how I work.", alternates: { canonical: `${site.url}/about/` }, openGraph: { title: "About — Abishek", description: "Senior Product Designer with 4.5+ years across enterprise UX, fintech and banking. From front-end developer to product designer: process, toolkit and how I work.", url: `${site.url}/about/` } };
export default function Page() { return <AboutPage />; }

import type { Metadata } from "next";
import { AboutPage } from "@/components/pages/about-page";
export const metadata: Metadata = { title: "About", description: "Senior Product Designer with 4.5+ years across enterprise UX, fintech and banking. From front-end developer to product designer: process, toolkit and how I work.", alternates: { canonical: "/about" }, openGraph: { title: "About — Abishek", description: "Senior Product Designer with 4.5+ years across enterprise UX, fintech and banking. From front-end developer to product designer: process, toolkit and how I work.", url: "/about" } };
export default function Page() { return <AboutPage />; }

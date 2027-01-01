import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { site } from "@/content/site";
import { Boot } from "@/components/boot";
import { MotionRuntime } from "@/components/motion-runtime";
import { PageTransition } from "@/components/pages/page-transition";
import { Venom } from "@/components/venom";
import { BackToTop } from "@/components/back-to-top";
import { LiquidImages } from "@/components/liquid-images";
import { ModeRemount } from "@/components/mode-remount";
import { PhoneImages } from "@/components/phone-images";

export const metadata: Metadata = {
  title: { default: `${site.name} — ${site.role}`, template: `%s — ${site.name}` },
  description: site.description,
  metadataBase: new URL(site.url),
  alternates: { canonical: `${site.url}/` },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  keywords: ["Senior Product Designer", "Product Designer India", "UX Designer Chennai", "Enterprise UX", "Fintech UX", "Banking UX", "Design Systems", "UX Strategy", "Information Architecture", "Figma"],
  authors: [{ name: site.name, url: site.url }],
  openGraph: { type: "website", url: site.url, siteName: `${site.name} · ${site.role}`, title: `${site.name} — ${site.role}`, description: site.description, locale: "en_IN" },
  twitter: { card: "summary_large_image", title: `${site.name} — ${site.role}`, description: site.description },
};

// Runs before first paint: restores theme, motion and recruiter mode, and decides whether the boot plays.
const prefs = `try{var d=document.documentElement,s=localStorage;var t=s.getItem('fx-theme');if(!t){t='blueprint'}d.dataset.theme=t;var m=s.getItem('fx-motion');if(!m){m=matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on'}d.dataset.motion=m;d.dataset.recruiter=s.getItem('fx-recruiter')==='on'?'on':'off';d.dataset.boot=(sessionStorage.getItem('fx-booted')||m==='off'||d.dataset.recruiter==='on')?'done':'pending'}catch(e){}`;

// phones: the browser bar matches the default Charcoal theme
export const viewport = { themeColor: "#121212", colorScheme: "dark" as const };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="blueprint" data-motion="on" data-recruiter="off" data-boot="pending" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prefs }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Boot />
        <MotionRuntime />
        <ModeRemount>{children}</ModeRemount>
        <PageTransition />
        <Venom />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: site.name, jobTitle: site.role, url: site.url, email: `mailto:${site.email}`, address: { "@type": "PostalAddress", addressLocality: "Chennai", addressCountry: "IN" }, knowsAbout: ["Product design", "Enterprise UX", "Fintech UX", "Banking UX", "Design systems", "UX strategy", "Information architecture"], sameAs: [site.linkedin, site.behance].filter(Boolean) }) }} />
      <BackToTop />
      <LiquidImages />
      <PhoneImages />
      </body>
    </html>
  );
}

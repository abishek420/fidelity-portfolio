import type { Metadata } from "next";
import { site } from "@/content/site";
import { ContactPage } from "@/components/pages/contact-page";
export const metadata: Metadata = { title: "Contact", description: "Hiring a Senior Product Designer? Contact Abishek for full-time roles or freelance projects. Based in Chennai, India; open to remote and relocation.", alternates: { canonical: `${site.url}/contact/` }, openGraph: { title: "Contact — Abishek", description: "Hiring a Senior Product Designer? Contact Abishek for full-time roles or freelance projects. Based in Chennai, India; open to remote and relocation.", url: `${site.url}/contact/` } };
export default function Page() { return <ContactPage />; }

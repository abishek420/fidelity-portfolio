import type { Metadata } from "next";
import { site } from "@/content/site";
import { notFound } from "next/navigation";
import { cases, getCase } from "@/content/cases";
import { CasePage } from "@/components/pages/case-page";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return cases.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCase((await params).slug);
  if (!c) return { title: "Case study" };
  const title = `${c.title} case study`, description = `${c.line} ${c.kicker.charAt(0) + c.kicker.slice(1).toLowerCase()}. Product design case study by Abishek, Senior Product Designer.`;
  return { title, description, alternates: { canonical: `${site.url}/work/${c.slug}/` }, openGraph: { type: "article", title: `${title} — Abishek`, description, url: `${site.url}/work/${c.slug}/`, images: [{ url: new URL(c.hero, site.url).href }] } };
}
export default async function Page({ params }: Props) {
  const slug = (await params).slug, i = cases.findIndex((c) => c.slug === slug);
  if (i < 0) notFound();
  return <CasePage c={cases[i]} next={cases[(i + 1) % cases.length]} />;
}

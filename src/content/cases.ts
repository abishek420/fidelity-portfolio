import { withBasePath } from "@/lib/base-path";
// Case study pages. Copy follows the live site; images are web-sized copies in /public/cs (originals untouched).
export type Page = { t: string; e: string; d: string; m?: string; h: number };
export type Block =
  | { k: "pages"; n: string; h: string; p: string; items: Page[] }
  | { k: "slides"; n: string; h: string; p?: string; items: string[] }
  | { k: "embed"; n: string; h: string; p: string; src: string; open?: string; tall?: boolean; poster?: string; count?: string }
  | { k: "compare"; n: string; h: string; p: string; before: string; after: string }
  | { k: "chips"; n: string; h: string; p: string; items: [string, string][] }
  | { k: "library"; n: string; h: string; p: string; lib: string }
  | { k: "dissolve"; n: string; h: string; p?: string; items: string[]; names: string[] };
export type Case = { slug: string; type: "Case study" | "Website redesign"; title: string; kicker: string; line: string; meta: [string, string][]; stat: [string, string]; hero: string; heroA: number; shrink?: boolean; blocks: Block[] };

const hk = (k: string, t: string, e: string, h: number) => ({ t, e, h, d: withBasePath(`/cs/citi-hk/${k}-d.webp`), m: withBasePath(`/cs/citi-hk/${k}-m.webp`) });
const xg = (k: string, t: string, e: string, h: number) => ({ t, e, h, d: withBasePath(`/cs/xerago/${k}-d.webp`) });
const UAS = withBasePath("/projects/universal-asset-case-study/");
const UAN = ["01 Hero", "02 The Problem", "03 The Opportunity", "04 Competitive Comparison", "05 Product Strategy", "06 The Solution", "07 Business Impact & Validation", "08 Closing Statement"];

export const cases: Case[] = [
  {
    slug: "hong-kong-website-revamp", type: "Website redesign", title: "Citi Hong Kong", kicker: "DIGITAL BANKING TRANSFORMATION · CITI",
    line: "One banking ecosystem, designed to feel consistent across every journey — wealth, cards, offers and applications.",
    meta: [["Role", "UX/UI design"], ["Scope", "10 page experiences + component library"], ["Platforms", "Desktop + mobile"], ["Client", "Citi Hong Kong"]],
    stat: ["53", "reusable components behind every page"], hero: withBasePath("/hero/shots/citi.webp"), heroA: 1.6,
    blocks: [
      { k: "pages", n: "01", h: "From entry point to product decision — one connected visual language.", p: "Open any page to scroll the full design. Switch between desktop and mobile.", items: [
        hk("home", "Hong Kong Homepage", "Digital banking entry point", 5151), hk("citigold", "Citigold", "Premium banking", 4052), hk("wealth", "Wealth Management", "Wealth discovery", 3137), hk("insights", "Global Wealth Insights", "Content & insights", 5635), hk("cards", "Cards Overview", "Product discovery", 7574),
        hk("premiermiles", "PremierMiles", "Card product experience", 6542), hk("rewards", "Rewards Credit Card", "Card product experience", 5546), hk("offers", "Exclusive Offers", "Offer discovery", 4363), hk("cpc", "CPC Offers", "Private client offers", 4108), hk("apply", "Citigold Application", "Application journey", 1686)] },
      { k: "library", n: "02", h: "A component library built to scale across products and journeys.", p: "11 component families with every variant. Desktop and mobile designed as one system.", lib: "citi-hk" },
    ],
  },
  {
    slug: "universal-asset", type: "Case study", title: "Universal Asset", kicker: "FIGMA PLUGIN · DESIGNED + BUILT",
    line: "Designers were hunting stock images across many sites and losing track of licences. One panel inside Figma fixes both.",
    meta: [["Role", "Product design + build"], ["Product", "Figma plugin"], ["Sources", "15 stock libraries"], ["Type", "Independent project"]],
    stat: ["15", "stock sources in one panel"], hero: withBasePath("/hero/shots/ua.webp"), heroA: 1.78,
    blocks: [{ k: "dissolve", n: "01", h: "The story, from problem to impact.", p: "Scroll through the case study, one chapter at a time.", names: UAN.map((s) => s.slice(3)), items: UAN.map((s) => UAS + encodeURIComponent(s) + ".webp") }, { k: "embed", n: "02", h: "Try the plugin.", p: "The interactive prototype: search, filter, check rights, insert into the frame and run the handoff check. Everything works; nothing is purchased.", src: withBasePath("/universal-asset/demo/index.html"), open: withBasePath("/universal-asset/demo/index.html"), tall: true }],
  },
  {
    slug: "media-optimizer", type: "Case study", title: "Media Optimizer", kicker: "ENTERPRISE PRODUCT · SOLE UX DESIGNER",
    line: "Sole UX designer for a nine-step tracking-tag migration flow with validation, mismatch checks, consent checkpoints and safe rollback. A pixel-centric model consolidated 77 tracking rules into 5 in a sample implementation.",
    meta: [["Role", "Sole UX designer"], ["Product", "Enterprise SaaS"], ["Flow", "9 guided steps"], ["Company", "Xerago"]],
    stat: ["77 → 5", "tracking rules, consolidated in a sample implementation"], hero: withBasePath("/home/mo.webp"), heroA: 1.6, shrink: true,
    blocks: [{ k: "embed", n: "01", h: "Walk through the case study.", p: "The full case study as an interactive Figma presentation. Use the arrows inside, or open it full screen.", poster: withBasePath("/home/mo.webp"), count: "25 slides", src: "https://embed.figma.com/proto/MX0U8BbYpYSjwuQsoCJnc1/Case-Studies?node-id=2754-2674&scaling=min-zoom&content-scaling=fixed&page-id=2712%3A21&embed-host=share", open: "https://www.figma.com/proto/MX0U8BbYpYSjwuQsoCJnc1/Case-Studies?node-id=2754-2674&scaling=min-zoom&content-scaling=fixed&page-id=2712%3A21" }],
  },
  {
    slug: "qiib-digital-banking", type: "Case study", title: "QIIB Digital Banking", kicker: "UX AUDIT · HOMEPAGE REDESIGN · QATAR",
    line: "A crowded banking homepage turned into a clearer, more confident path into everyday banking.",
    meta: [["Role", "UX audit + redesign"], ["Market", "Qatar · Arabic RTL"], ["Platforms", "Responsive web"], ["Company", "Xerago"]],
    stat: ["Task-first", "homepage, built around what customers came to do"], hero: withBasePath("/home/qiib-after.webp"), heroA: 1.6,
    blocks: [{ k: "embed", n: "01", h: "The full case study.", p: "Scroll it right here, or open it full screen in a new tab.", src: withBasePath("/projects/QIIB%20homepage%20case%20study/index.html"), open: withBasePath("/projects/QIIB%20homepage%20case%20study/index.html"), tall: true }],
  },
  {
    slug: "viewquest-fnl", type: "Case study", title: "ViewQwest Fibernet Lite", kicker: "B2B CONVERSION STRATEGY · SINGAPORE",
    line: "A product-heavy landing page turned into a guided conversion journey for small businesses.",
    meta: [["Role", "UX strategy + design"], ["Scope", "Landing page audit + redesign"], ["Market", "Singapore SME broadband"], ["Company", "Xerago"]],
    stat: ["5-field", "lead form, down from a long enquiry"], hero: withBasePath("/home/vq-fnl.webp"), heroA: 1.6,
    blocks: [
      { k: "slides", n: "01", h: "Audit, strategy and redesign.", items: [withBasePath("/projects/viewquest-fnl/fnl-case-study.webp"), withBasePath("/projects/viewquest-fnl/fnl-redesign.webp")] },
      { k: "embed", n: "02", h: "The redesigned page, live.", p: "The coded landing page. Scroll it here, or open it full screen.", src: withBasePath("/projects/viewquest-fnl/viewquest-fnl-live.html"), open: withBasePath("/projects/viewquest-fnl/viewquest-fnl-live.html"), tall: true },
    ],
  },
  {
    slug: "xerago-ai-website-revamp", type: "Website redesign", title: "Xerago.ai", kicker: "WEBSITE TRANSFORMATION · UX STRATEGY + IA",
    line: "A connected website, product and component-system transformation for an AI marketing company.",
    meta: [["Role", "UX strategy, IA + UI"], ["Scope", "Website + TrueMeasure product site"], ["System", "12 component families"], ["Company", "Xerago"]],
    stat: ["14", "pages redesigned across two sites"], hero: withBasePath("/home/xerago-before.webp"), heroA: 1.78,
    blocks: [
      { k: "compare", n: "01", h: "Before and after.", p: "The old homepage, and the new one in motion.", before: withBasePath("/home/xerago-before.webp"), after: withBasePath("/home/xerago-after.mp4") },
      { k: "pages", n: "02", h: "The Xerago.ai website.", p: "Open any page to scroll the full design.", items: [
        xg("home-new-approch", "Homepage", "Website transformation", 14930), xg("functions-new-approach", "Functions", "Capability discovery", 7351), xg("digital-os", "Digital OS", "Platform story", 10284), xg("new-approach-cja-customer-experience", "Customer Experience", "Journey analytics", 9430),
        xg("managed-services-page", "Managed Services", "Service experience", 7046), xg("bootcamp", "Bootcamp", "Learning experience", 6166), xg("resource", "Resources", "Content discovery", 3834), xg("contact-us", "Contact", "Conversion experience", 3847)] },
      { k: "pages", n: "03", h: "TrueMeasure, the product site.", p: "Landing, industry use cases, pricing and demo booking.", items: [
        xg("truemeasure--landing", "TrueMeasure", "Product landing", 9160), xg("truemeasure--banking", "Banking", "Industry use case", 7518), xg("use-case-page", "Use Cases", "Product storytelling", 7018), xg("truemeasure--pricing", "Pricing", "Conversion experience", 4148), xg("truemeasure--teams", "Teams", "Audience experience", 6031), xg("truemeasure--book-a-demo", "Book a Demo", "Lead conversion", 2593)] },
      { k: "library", n: "04", h: "A reusable system underneath the screens.", p: "13 component families keep both sites consistent. Pick a family to browse its variants.", lib: "xerago" },
    ],
  },
];
export const getCase = (s: string) => cases.find((c) => c.slug === s);

/** Button label for a link to a project, from what the project really is. */
export const ctaFor = (href: string, arrow = "→") => {
  if (href.startsWith("/creative")) return `View campaign ${arrow}`;
  const c = cases.find((x) => href.endsWith(`/work/${x.slug}`));
  return c?.type === "Website redesign" ? `View website redesign ${arrow}` : `Read case study ${arrow}`;
};

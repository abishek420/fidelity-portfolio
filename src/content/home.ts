import { withBasePath } from "@/lib/base-path";
// Homepage content. Every image is one of the existing files in /public, used as it is.
export const img = (p: string) => encodeURI(p).replace(/:/g, "%3A");

const lib = withBasePath("/projects/citi-hk/Citi HK - Components library /");
export const systemTiles = [
  `${lib}Offer Carousel/Offer Carousel 1.2.webp`,
  `${lib}Product CVP/Product CVP 1.2.webp`,
  `${lib}Product comparison/Product comparison 1.0.webp`,
  `${lib}Product listing/Cards Listing.webp`,
  `${lib}Referral Offer/CG - Referral Offer.webp`,
  `${lib}Data : Fee : Rates table/Rates table 1.0.webp`,
  `${lib}Other Services/Quick links.webp`,
  `${lib}Welcome Offer and Requirement/Welcome Offer and Requirement 1.0.webp`,
  `${lib}GIF Tutorial/Content Module - 1.5 - 4 Col Icon Cards.webp`,
  `${lib}Other Services/Sticky panel.webp`,
  `${lib}Product CVP/Product CVP 1.6.webp`,
  `${lib}Offer Carousel/Offer Carousel 1.0.webp`,
].map(img);

export type Flagship = {
  n: string; client: string; title: string; kind: string; line: string; chips: string[];
  image: string; tall?: boolean; href: string; frame: string;
};

export const flagships: Flagship[] = [
  {
    n: "01", client: "Citi", title: "Citi Hong Kong", kind: "Digital banking transformation",
    line: "A multi-page digital banking transformation across wealth, cards, offers and application journeys, carried by one reusable component system.",
    chips: ["Enterprise banking UX", "53 components", "Dev-ready handoff"],
    image: withBasePath("/home/citi-page.webp"), tall: true,
    href: "/work/hong-kong-website-revamp", frame: "P.01 / CITI HK / 1440",
  },
  {
    n: "02", client: "Own product", title: "Universal Asset", kind: "Figma plugin · AI-assisted workflow",
    line: "A Figma plugin that searches stock images across sources and keeps each licence attached to its layer, from problem framing to a shipped, working product.",
    chips: ["Designed + built", "Figma plugin", "Licence states"],
    image: img(withBasePath("/projects/universal-asset-case-study/01 Hero.webp")),
    href: "/work/universal-asset", frame: "P.02 / UNIVERSAL ASSET / PLUGIN",
  },
  {
    n: "03", client: "Enterprise SaaS", title: "Media Optimizer", kind: "Enterprise migration · sole UX designer",
    line: "Sole UX designer for a nine-step tracking-tag migration flow, with validation and safe rollback built in.",
    chips: ["9-step migration flow", "77 → 5 tracking rules (sample)", "Safe rollback"],
    image: withBasePath("/home/mo.webp"),
    href: "/work/media-optimizer", frame: "P.03 / MEDIA OPTIMIZER / APP",
  },
  {
    n: "04", client: "QIIB", title: "QIIB Digital Banking", kind: "UX audit · homepage redesign",
    line: "A UX audit and task-first homepage redesign for QIIB Qatar, turning a crowded banking homepage into a clearer, more confident path into everyday banking.",
    chips: ["UX audit", "Card discovery", "Arabic RTL"],
    image: withBasePath("/home/qiib-thumb.webp"),
    href: "/work/qiib-digital-banking", frame: "P.04 / QIIB / 1440",
  },
  {
    n: "05", client: "ViewQwest", title: "ViewQwest Fibernet Lite", kind: "B2B UX · conversion strategy",
    line: "An SME acquisition funnel audit with clearer plan comparison and a lighter lead form.",
    chips: ["SME funnel audit", "Plan comparison", "5-field lead form"],
    image: withBasePath("/home/vq-fnl.webp"),
    href: "/work/viewquest-fnl", frame: "P.05 / VIEWQWEST FNL / 1440",
  },
];

export const uaStages = [
  { key: "sketch", label: "SKETCH", note: "The problem: images scattered across sources, licences lost on the way into Figma." },
  { key: "wireframe", label: "WIREFRAME", note: "The decision: one search panel, with the licence kept on the layer itself." },
  { key: "ui", label: "UI", note: "The product: filters for platform, colour, size and type, inside Figma." },
  { key: "live", label: "LIVE", note: "Shipped: insert, and the licence travels with the image." },
];
export const uaImages = { search: img(withBasePath("/universal-asset/screens/01-search.webp")), inserted: img(withBasePath("/universal-asset/screens/07-inserted.webp")) };

export const howIWork = [
  { verb: "Frame", line: "Audit what exists and name the real problem.", eg: "QIIB: UX audit before any pixels" },
  { verb: "Map", line: "Turn business rules into a system of parts.", eg: "Citi HK: 53 components, 11 families" },
  { verb: "Design", line: "Prototype the decisions, test, refine.", eg: "Xerago.ai: before and after" },
  { verb: "Ship", line: "Build it with engineering and keep it alive.", eg: "Universal Asset: a working plugin" },
];

export const moreWork = [
  { title: "ViewQwest FNL", line: "A UX-led redesign turning usability findings into a clearer, conversion-focused journey.", tag: "Experience redesign", image: img(withBasePath("/projects/viewquest-fnl/Thumnail Banner.webp")), href: "/work/viewquest-fnl" },
  { title: "Xerago.ai", line: "A connected website, product and component-system transformation.", tag: "Website transformation", image: img(withBasePath("/projects/xerago/before-home.webp")), href: "/work/xerago-ai-website-revamp" },
];

export const recognition = {
  title: "MARKies Awards Singapore 2026",
  line: "Finalist, Most Creative, Gamification Campaign, for the Citi SMRT Card.",
  role: "Visual design, prototyping, execution quality and creative consistency.",
  href: "https://awards.marketing-interactive.com/markies-sg/2026-finalists/",
  images: [withBasePath("/recognition/citi-smrt/animate-start.webp"), withBasePath("/recognition/citi-smrt/map-fullscreen-girlbike.webp"), withBasePath("/recognition/citi-smrt/instructions.webp")].map(img),
};

export const creative = [
  { title: "Citi ULTIMA EDM", tag: "Citi · EDM", image: img(withBasePath("/projects/citi-creative/Citi SG - EDM Warmest Greetings from Citi ULTIMA .webp")), href: "/creative#citi" },
  { title: "Citi campaign set", tag: "Citi · Campaign", image: img(withBasePath("/projects/citi-creative/campaign set 1.webp")), href: "/creative#citi" },
  { title: "Performance Maximiser", tag: "ViewQwest · 10Gbps", image: img(withBasePath("/projects/viewquest/Performance Maximiser.webp")), href: "/creative#viewqwest" },
  { title: "Top of funnel", tag: "ViewQwest · Campaign", image: img(withBasePath("/projects/viewquest/V1_ (ToFU).webp")), href: "/creative#viewqwest" },
  { title: "Billboard campaign", tag: "UDB · Out of home", image: img(withBasePath("/projects/udb/Bill Board campaign.webp")), href: "/creative#udb" },
  { title: "Pole banners", tag: "UDB · Approach 01", image: img(withBasePath("/projects/udb/Approach 1.webp")), href: "/creative#udb" },
];

export const portrait = img(withBasePath("/hero/abishek-back-pose.webp"));

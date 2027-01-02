import { withBasePath } from "@/lib/base-path";
// Content for the Work, About, Creative and Contact pages: short, recruiter-first, from the resume and live site.
export const workProjects = [
  { slug: "hong-kong-website-revamp", n: "01", title: "Citi Hong Kong", client: "Citi", kind: "Digital banking revamp", role: "UX/UI · component system", tags: ["Banking", "Enterprise"],
    chips: ["Enterprise banking UX", "53 components", "Dev-ready handoff"], images: [withBasePath("/home/citi-page.webp"), withBasePath("/hero/pieces/01.webp"), withBasePath("/hero/pieces/03.webp")], tall: true },
  { slug: "universal-asset", n: "02", title: "Universal Asset", client: "Own product", kind: "Figma plugin", role: "Designed + built", tags: ["Product"],
    chips: ["Figma plugin", "15 sources", "Licence on the layer"], images: [withBasePath("/hero/shots/ua.webp"), withBasePath("/universal-asset/screens/01-search.webp"), withBasePath("/universal-asset/screens/09-handoff.webp")] },
  { slug: "media-optimizer", n: "03", title: "Media Optimizer", client: "Enterprise SaaS", kind: "Enterprise migration", role: "Sole UX designer", tags: ["Enterprise", "Product"],
    chips: ["9-step migration flow", "77 → 5 tracking rules (sample)", "Safe rollback"], images: [withBasePath("/home/mo.webp")] },
  { slug: "qiib-digital-banking", n: "04", title: "QIIB Digital Banking", client: "QIIB · Qatar", kind: "UX audit + redesign", role: "UX audit · redesign", tags: ["Banking"],
    chips: ["Card discovery", "Task-based shortcuts", "Arabic RTL"], images: [withBasePath("/home/qiib-thumb.webp"), withBasePath("/home/qiib-after.webp")] },
  { slug: "viewquest-fnl", n: "05", title: "ViewQwest Fibernet Lite", client: "ViewQwest · Singapore", kind: "B2B conversion strategy", role: "UX audit · landing redesign", tags: ["Web"],
    chips: ["SME funnel audit", "Plan comparison", "5-field lead form"], images: [withBasePath("/home/vq-fnl.webp")] },
  { slug: "xerago-ai-website-revamp", n: "06", title: "Xerago.ai", client: "Xerago", kind: "Website revamp", role: "UX strategy · IA", tags: ["Web"],
    chips: ["UX strategy & IA", "AI messaging", "Responsive revamp"], images: [withBasePath("/home/xerago-before.webp")], video: withBasePath("/home/xerago-after.mp4") },
] as const;

export const creativeChapters = [
  { key: "citi", n: "01", client: "Citi", title: "Premium banking, in four moments of value.", tags: ["EDM", "Motion EDM", "Campaign"],
    brief: [
      ["Challenge", "Make premium banking communication feel personal, across very different occasions."],
      ["Idea", "One premium visual discipline, four expressions: festive gifting, an editorial dining invite, a dark investment world and a warm Wealth First story."],
      ["My role", "Visual design, layout and campaign creative."],
    ],
    media: [
      { kind: "scroll", src: withBasePath("/home/edm-greetings.webp"), cap: "Citi ULTIMA · festive gifting EDM" },
      { kind: "video", src: withBasePath("/projects/citi-creative/EDM%20Video%20Citi%20SG%20-%20EDM%20Warmest%20Greetings%20from%20Citi%20ULTIMA%20.mp4"), cap: "Citi ULTIMA · motion EDM", ratio: 1198 / 1800 },
      { kind: "scroll", src: withBasePath("/home/edm-altitude.webp"), cap: "Citi ULTIMA · Altitude on Plates EDM" },
      { kind: "img", src: withBasePath("/home/campaign-1.webp"), cap: "Citi · investment campaign", ratio: 1 },
      { kind: "img", src: withBasePath("/home/campaign-2.webp"), cap: "Citi · Wealth First campaign", ratio: 1 },
    ] },
  { key: "viewqwest", n: "02", client: "ViewQwest", title: "When Singapore races, connectivity takes the grid.", tags: ["Social ads", "Retargeting", "Performance"],
    brief: [
      ["Challenge", "Move a broadband offer from technical speed to the moments people actually care about."],
      ["Idea", "Use Singapore's F1 season as the hook, then give every creative a job: awareness, retargeting with a clear offer, then conversion."],
      ["My role", "Campaign concept and visual direction."],
    ],
    media: [
      { kind: "img", src: withBasePath("/home/vq-tofu.webp"), cap: "Awareness · top of funnel", ratio: 1 },
      { kind: "img", src: withBasePath("/home/vq-performance.webp"), cap: "Consideration · Performance Maximiser", ratio: 1 },
      { kind: "img", src: withBasePath("/home/vq-retarget.webp"), cap: "Conversion · offer retargeting", ratio: 1 },
    ] },
  { key: "udb", n: "03", client: "Union Digital Bank", title: "Three executions, one banking language.", tags: ["Billboard", "Pole banners", "OOH"],
    brief: [
      ["Challenge", "Say savings and digital banking in the few seconds people give outdoor media."],
      ["Idea", "Bold savings hierarchy, a QR-led acquisition message, and a convenience story about money wherever you are."],
      ["My role", "Concept exploration and visual direction."],
    ],
    media: [
      { kind: "img", src: withBasePath("/home/udb-billboard.webp"), cap: "Billboard campaign", ratio: 640 / 1137 },
      { kind: "img", src: withBasePath("/home/udb-approach.webp"), cap: "Pole banners · approach 01", ratio: 1600 / 547 },
      { kind: "img", src: withBasePath("/home/udb-approach-2.webp"), cap: "Pole banners · approach 02", ratio: 1600 / 547 },
    ] },
  { key: "smrt", n: "04", client: "Citi × SMRT", title: "A gamified card launch, MARKies 2026 finalist.", tags: ["Gamification", "Prototype", "Mobile"],
    brief: [
      ["Challenge", "Make a transit co-brand card launch something people want to play, not just read."],
      ["Idea", "A map-based ride game where commuters collect rewards along the route."],
      ["My role", "Visual design, prototyping, execution quality and creative consistency."],
    ],
    media: [
      { kind: "img", src: withBasePath("/home/smrt-animate-start.webp"), cap: "Start", ratio: 520 / 1130 },
      { kind: "img", src: withBasePath("/home/smrt-instructions.webp"), cap: "How to play", ratio: 520 / 1130 },
      { kind: "img", src: withBasePath("/home/smrt-map-fullscreen-girlbike.webp"), cap: "The ride", ratio: 520 / 1130 },
      { kind: "img", src: withBasePath("/home/smrt-map-fullscreen-girlbike-3.webp"), cap: "Rewards on the route", ratio: 520 / 1130 },
    ] },
] as const;

export const journey = [
  { years: "2025 — now", org: "Xerago", role: "UX/UI Designer · Senior Executive", points: ["Universal Asset Figma plugin, designed + built", "Sole UX on Media Optimizer: 77 → 5 tracking rules (sample)", "QIIB and Absa Kenya UX audits", "Citi digital initiatives"] },
  { years: "2024 — 2025", org: "GNXTACE", role: "UI Designer · Web Developer", points: ["Responsive client experiences", "eCommerce navigation and checkout", "Mobile behaviour"] },
  { years: "2021 — 2024", org: "Purplesoft → RVM Digital", role: "Web Developer → UI/UX Designer", points: ["From front-end code into UX", "Checkout UX: contributed to +25% clicks, +33% purchases", "IA, navigation, hierarchy"] },
  { years: "2017 — 2021", org: "Madha Engineering College", role: "BE · Computer Science", points: ["Where the code came from"] },
] as const;

export const skills = [
  ["Product design", ["UX strategy", "Information architecture", "UX audits", "Heuristic evaluation", "User flows", "Journey mapping", "Interaction design", "Prototyping", "Responsive design"]],
  ["Enterprise UX", ["Complex workflows", "System states", "Validation logic", "Error & recovery flows", "Design systems", "Component libraries", "Accessibility", "Developer handoff"]],
  ["Tools & technical", ["Figma", "FigJam", "Photoshop", "Illustrator", "HTML", "CSS", "JavaScript", "WordPress", "ChatGPT", "Claude"]],
] as const;

export const howIWork = [
  ["Frame", "The problem, people, constraints and business context."],
  ["Map", "Complexity into clear flows, states and IA."],
  ["Explore", "Several directions before committing."],
  ["Shape", "Interaction, visual language, reusable system."],
  ["Validate", "Against requirements, states and user needs."],
  ["Deliver", "Polished, documented, ready to build."],
] as const;

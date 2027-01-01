import { withBasePath } from "@/lib/base-path";
// Before → after, creative, recognition. Light copies of your assets live in /public/home.
export const beforeAfter = [
  { key: "qiib", tab: "QIIB Digital Banking", title: "QIIB", kws: ["Simplified navigation", "Task-based shortcuts", "Campaign hierarchy"], before: withBasePath("/home/qiib-before.webp"), after: withBasePath("/home/qiib-after.webp"), video: null, href: "/work/qiib-digital-banking" },
  { key: "xerago", tab: "Xerago.ai", title: "Xerago.ai", kws: ["UX strategy & IA", "AI messaging", "Responsive revamp"], before: withBasePath("/home/xerago-before.webp"), after: null, video: withBasePath("/home/xerago-after.mp4"), href: "/work/xerago-ai-website-revamp" },
] as const;

export const creative = {
  edm: { src: withBasePath("/home/edm-greetings.webp"), cap: "Citi SG · Ultima EDM" },
  video: { src: withBasePath("/projects/citi-creative/EDM%20Video%20Citi%20SG%20-%20EDM%20Warmest%20Greetings%20from%20Citi%20ULTIMA%20.mp4"), cap: "Citi SG · EDM motion" },
  squares: [
    { src: withBasePath("/home/campaign-1.webp"), cap: "Citi · Campaign set" },
    { src: withBasePath("/home/vq-performance.webp"), cap: "ViewQwest · Performance Maximiser" },
    { src: withBasePath("/home/vq-tofu.webp"), cap: "ViewQwest · Top of funnel" },
  ],
  wide: { src: withBasePath("/home/udb-approach.webp"), cap: "UDB · Campaign approach" },
  last: { src: withBasePath("/home/vq-retarget.webp"), cap: "ViewQwest · Retargeting" },
};

export const recognition = {
  award: "MARKies Awards Singapore 2026",
  status: "Finalist",
  category: "Most Creative · Gamification Campaign",
  project: "Citi SMRT Card",
  role: "Visual design, prototyping, execution quality and creative consistency.",
  href: "https://awards.marketing-interactive.com/markies-sg/2026-finalists/",
  phones: ["smrt-animate-start", "smrt-instructions", "smrt-map-fullscreen-girlbike", "smrt-map-fullscreen-girlbike-1", "smrt-map-fullscreen-girlbike-2", "smrt-animate-start-1", "smrt-map-fullscreen-girlbike-3", "smrt-map-fullscreen-girlbike-4", "smrt-map-fullscreen-girlbike-5"].map((n) => withBasePath(`/home/${n}.webp`)),
};

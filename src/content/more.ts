// Before → after, creative, recognition. Light copies of your assets live in /public/home.
export const beforeAfter = [
  { key: "qiib", tab: "QIIB Digital Banking", title: "QIIB", kws: ["Simplified navigation", "Task-based shortcuts", "Campaign hierarchy"], before: "/home/qiib-before.webp", after: "/home/qiib-after.webp", video: null, href: "/work/qiib-digital-banking" },
  { key: "xerago", tab: "Xerago.ai", title: "Xerago.ai", kws: ["UX strategy & IA", "AI messaging", "Responsive revamp"], before: "/home/xerago-before.webp", after: null, video: "/home/xerago-after.mp4", href: "/work/xerago-ai-website-revamp" },
] as const;

export const creative = {
  edm: { src: "/home/edm-greetings.webp", cap: "Citi SG · Ultima EDM" },
  video: { src: "/projects/citi-creative/EDM%20Video%20Citi%20SG%20-%20EDM%20Warmest%20Greetings%20from%20Citi%20ULTIMA%20.mp4", cap: "Citi SG · EDM motion" },
  squares: [
    { src: "/home/campaign-1.webp", cap: "Citi · Campaign set" },
    { src: "/home/vq-performance.webp", cap: "ViewQwest · Performance Maximiser" },
    { src: "/home/vq-tofu.webp", cap: "ViewQwest · Top of funnel" },
  ],
  wide: { src: "/home/udb-approach.webp", cap: "UDB · Campaign approach" },
  last: { src: "/home/vq-retarget.webp", cap: "ViewQwest · Retargeting" },
};

export const recognition = {
  award: "MARKies Awards Singapore 2026",
  status: "Finalist",
  category: "Most Creative · Gamification Campaign",
  project: "Citi SMRT Card",
  role: "Visual design, prototyping, execution quality and creative consistency.",
  href: "https://awards.marketing-interactive.com/markies-sg/2026-finalists/",
  phones: ["smrt-animate-start", "smrt-instructions", "smrt-map-fullscreen-girlbike", "smrt-map-fullscreen-girlbike-1", "smrt-map-fullscreen-girlbike-2", "smrt-animate-start-1", "smrt-map-fullscreen-girlbike-3", "smrt-map-fullscreen-girlbike-4", "smrt-map-fullscreen-girlbike-5"].map((n) => `/home/${n}.webp`),
};

import { withBasePath } from "@/lib/base-path";
// Universal Asset spotlight — copy is kept word for word from the live site's section.
export const UA = withBasePath("/universal-asset");
export const uaTiles = Array.from({ length: 16 }, (_, i) => `${UA}/intro-sm/flow-${String(i + 1).padStart(2, "0")}.webp`);
export const uaChapters = [
  { key: "discover", n: "01", label: "Discover", title: ["One search. ", "Every source."], shots: [["01-search", "Photos · 4 platforms"], ["12-videos", "Videos from the same search"]] },
  { key: "refine", n: "02", label: "Refine", title: ["", "Filter", " the workflow, not the web."], shots: [["03-color", "Colour filter"], ["05-more-filters", "Licence filter"], ["04-platforms", "Choose platforms"]] },
  { key: "insert", n: "03", label: "Insert", title: ["", "Rights", " you can see before you place."], shots: [["06-details", "Preview · not licensed"], ["07-inserted", "Filled the selected layer"]] },
  { key: "deliver", n: "04", label: "Deliver", title: ["", "Handoff", " with confidence."], shots: [["08-premium", "Premium = watermarked previews"], ["09-handoff", "Handoff check"], ["10-settings", "Licence limits per day"]] },
] as const;
export const uaShots = uaChapters.flatMap((c, ci) => c.shots.map(([img, cap], si) => ({ src: `${UA}/screens/${img}.webp`, cap, ci, si, n: c.shots.length })));
export const uaBadges = ["Preview", "Credit", "Free", "Licensed"] as const;
export const uaPains = [
  ["Scattered search", ["One more tab for ", "every stock site", "."]],
  ["Lost licences", ["", "Credit and terms", " stay on the website."]],
  ["Risky handoffs", ["", "Watermarked previews", " slip into final files."]],
] as const;
export const uaRivals = [["Unsplash", "Free · one library"], ["Pexels", "Free · one library"], ["Magnific", "Credits · licence PDF elsewhere"], ["Bridgeman", "Previews · one archive"]] as const;
export const uaCaseStudy = "/work/universal-asset";
export const uaDemo = withBasePath("/universal-asset/demo/index.html");

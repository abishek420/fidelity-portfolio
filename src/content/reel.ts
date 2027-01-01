import { flagships, moreWork } from "@/content/home";

export type ReelProject = { n: string; title: string; client: string; kind: string; line: string; chips: string[]; image: string; href: string; frame: string; tier: "Flagship" | "More work" };

// Priority order: the four flagships, then two more projects.
export const reelProjects: ReelProject[] = [
  ...flagships.map((f) => ({ n: f.n, title: f.title, client: f.client, kind: f.kind, line: f.line, chips: f.chips, image: f.image, href: f.href, frame: f.frame, tier: "Flagship" as const })),
  ...moreWork.map((m, i) => ({ n: `0${5 + i}`, title: m.title, client: m.title === "Xerago.ai" ? "Xerago" : "ViewQwest", kind: m.tag, line: m.line, chips: [m.tag], image: m.image, href: m.href, frame: `P.0${5 + i} / ${m.title.toUpperCase()} / 1440`, tier: "More work" as const })),
];

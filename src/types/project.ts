export type CaseStudySection = { id: string; title: string; body: string };
export type PreviewAsset = { id: string; label: string; src: string | null; alt: string; video?: string };
export type ProjectVisual = {
  kind: "single" | "comparison" | "screens" | "board" | "editorial" | "approaches";
  assets: readonly PreviewAsset[];
  technical?: boolean;
  video?: string;
};
export type PreviewItem = {
  number: string; slug: string; title: string; category: string; disciplines: string;
  visual: ProjectVisual; action?: string; href?: string;
};
export type Project = PreviewItem & { caseStudy: "complete" | "project" } & (
  | { status: "placeholder" }
  | { status: "published"; summary: string; sections: readonly CaseStudySection[] }
);

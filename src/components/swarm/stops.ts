// Scroll map for the homepage, in screen heights. One full screen of scroll per section keeps it calm.
// 0 hero · 1 trusted by · 2 about me · 3 Citi HK
// 4 UA intro · 5 UA swirl · 6 UA turn · 7 UA product · 8 UA proof · 9 UA exit
// 10 Media Optimizer · 11 QIIB · 12 ViewQwest FNL
// 13 before→after Xerago · 14 creative · 15 recognition · 16 archive · 17 contact
export const STOPS = [0, 1, 2, 3, 4, 5, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5, 12.5, 13.5, 14.5, 15.5, 16.5, 17.5];
export const END = 18.1;
export const SWIRL: [number, number] = [4.75, 6.25]; // the spiral turns over this range, then folds in
export const SCENE = { hero: 0, proof: 1, intro: 2, uaIntro: 4, uaBase: 5, uaExit: 9, ba: 13, creative: 14, arena: 15, archive: 16, contact: 17 } as const;
export const WORK_SCENE = [3, 5, 10, 11, 12];         // where each flagship starts
export const WORK_OF: Record<number, number> = { 3: 0, 10: 2, 11: 3, 12: 4 };
export const go = (i: number) => {
  // recruiter mode / motion off: sections are a normal page, so scroll to the section itself
  const el = document.querySelector(`.sw-static [data-scene="${i}"]`);
  if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
  window.scrollTo({ top: STOPS[i] * window.innerHeight, behavior: "smooth" });
};

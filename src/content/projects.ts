import { withBasePath } from "@/lib/base-path";
import type { PreviewAsset, PreviewItem, Project } from "@/types/project";

// Assign real /projects/... exports only when supplied. Null renders a labelled slot.
const asset = (id: string, label: string, alt: string, src: string | null = null): PreviewAsset => ({ id, label, alt, src });

export const projects: readonly Project[] = [
  {
    number: "01", slug: "hong-kong-website-revamp", title: "Citi Hong Kong",
    category: "Digital Banking Transformation", disciplines: "Component Library · Multi-page Experience",
    caseStudy: "complete", status: "published", action: "Explore transformation", href: "/work/hong-kong-website-revamp",
    summary: "A multi-page digital banking transformation across wealth, cards, offers and application journeys, supported by a reusable component system.", sections: [],
    visual: { kind: "screens", assets: [
      asset("citi-hk-screen-01", "Homepage", "Citi Hong Kong homepage", withBasePath("/projects/citi-hk/HK%20-%20Home%20page/HK%20-%20Home%20page%20Option%201%20-%20final.webp")),
      asset("citi-hk-screen-02", "Citigold", "Citi Hong Kong Citigold experience", withBasePath("/projects/citi-hk/HK%20-%20Citigold/HK%20-%20Citigold.webp")),
      asset("citi-hk-screen-03", "Cards", "Citi Hong Kong cards overview", withBasePath("/projects/citi-hk/HK%20-%20Cards%20Overview/HK%20-%20Cards%20Overview.webp"))
    ] },
  },
  {
    number: "02",
    slug: "qiib-digital-banking",
    title: "QIIB Digital Banking",
    category: "UX Audit · Homepage Redesign",
    disciplines: "Digital Banking · UX Strategy · Responsive Design",
    caseStudy: "complete",
    status: "published",
    action: "View case study",
    href: "/work/qiib-digital-banking",
    summary: "A UX audit and task-first homepage redesign for QIIB Qatar, turning a crowded banking homepage into a clearer, more confident path into everyday banking.",
    sections: [],
    visual: {
      kind: "single",
      assets: [
        asset(
          "qiib-homepage-thumbnail",
          "QIIB UX Audit",
          "QIIB Qatar UX audit and homepage redesign",
          withBasePath("/projects/QIIB%20homepage%20case%20study/assets/thumbnail.webp")
        )
      ]
    },
  },
  {
    number: "03",
    slug: "viewquest-fnl",
    title: "ViewQwest FNL",
    category: "Experience Redesign",
    disciplines: "UX Audit · Product Design · Website Experience",
    caseStudy: "complete",
    status: "published",
    action: "View case study",
    href: "/work/viewquest-fnl",
    summary: "A UX-led redesign of the ViewQwest FNL experience, turning usability findings into a clearer and more conversion-focused digital journey.",
    sections: [],
    visual: {
      kind: "single",
      assets: [
        asset(
          "viewquest-fnl-thumbnail",
          "ViewQwest FNL",
          "ViewQwest FNL experience redesign",
          withBasePath("/projects/viewquest-fnl/Thumnail%20Banner.webp")
        )
      ]
    },
  },
  {
    number: "04", slug: "media-optimizer", title: "Media Optimizer",
    category: "Product Design", disciplines: "Enterprise SaaS · UX System",
    caseStudy: "complete", status: "published", action: "View case study", href: "/work/media-optimizer",
    summary: "Media Optimizer case study.", sections: [],
    visual: { kind: "single", technical: true, assets: [asset("media-optimizer-home-preview", "Product UI imagery", "Media Optimizer product interface", withBasePath("/projects/media-optimizer/home-preview.webp"))] },
  },
  {
    number: "05", slug: "xerago-ai-website-revamp", title: "Xerago.ai",
    category: "Website Transformation", disciplines: "Component System · Product Experience",
    caseStudy: "complete", status: "published", action: "Explore transformation", href: "/work/xerago-ai-website-revamp",
    summary: "A connected website, product and component-system transformation for Xerago.ai.", sections: [],
    visual: { kind: "comparison", assets: [asset("xerago-before-home", "Before", "Xerago.ai website before transformation", withBasePath("/projects/xerago/before-home.webp")), asset("xerago-after-home", "After", "Xerago.ai website after transformation", withBasePath("/home/xerago-after.mp4"))] },
  },

];

export const creativeWork: readonly PreviewItem[] = [
  {
    number: "01", slug: "citi", title: "Citi", category: "Premium Banking Experiences", disciplines: "EDM · Campaign Creative · Visual Direction",
    action: "Explore creative", href: "/creative#citi",
    visual: { kind: "editorial", assets: [
      {
        ...asset("citi-creative-primary", "Citi ULTIMA EDM", "Citi ULTIMA festive gifting EDM", withBasePath("/projects/citi-creative/Citi%20SG%20-%20EDM%20Warmest%20Greetings%20from%20Citi%20ULTIMA%20.webp")),
        video: withBasePath("/projects/citi-creative/EDM%20Video%20Citi%20SG%20-%20EDM%20Warmest%20Greetings%20from%20Citi%20ULTIMA%20.mp4")
      },
      asset("citi-creative-detail", "Campaign", "Citi campaign creative", withBasePath("/projects/citi-creative/campaign%20set%201.webp"))
    ] },
  },
  {
    number: "02", slug: "viewquest", title: "ViewQuest", category: "10Gbps Broadband Campaign", disciplines: "Campaign Concept · Visual Direction",
    action: "Explore creative", href: "/creative#viewqwest",
    visual: { kind: "board", assets: [
      asset("viewquest-creative-01", "Performance Maximiser", "ViewQwest Performance Maximiser creative", withBasePath("/projects/viewquest/Performance%20Maximiser.webp")),
      asset("viewquest-creative-02", "ToFU Campaign", "ViewQwest ToFU campaign creative", withBasePath("/projects/viewquest/V1_%20(ToFU).webp")),
      asset("viewquest-creative-03", "Retargeting", "ViewQwest retargeting campaign creative", withBasePath("/projects/viewquest/Retargeting%20Banner%20(Middle%20of%20Funnel).webp"))
    ] },
  },
  {
    number: "03", slug: "udb", title: "UDB", category: "Digital Banking Campaign", disciplines: "Concept Exploration · Visual Direction",
    action: "Explore creative", href: "/creative#udb",
    visual: { kind: "approaches", assets: [
      asset("udb-billboard", "Billboard Campaign", "UDB digital banking billboard campaign", withBasePath("/projects/udb/Bill%20Board%20campaign.webp")),
      asset("udb-approach-01", "Approach 01", "UDB digital banking pole banner campaign", withBasePath("/projects/udb/Approach%201.webp")),
      asset("udb-approach-02", "Approach 02", "UDB digital banking pole banner campaign", withBasePath("/projects/udb/Approach%202.webp"))
    ] },
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

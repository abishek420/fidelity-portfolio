import { withBasePath } from "@/lib/base-path";
export const archive = [
  {
    number: "01",
    title: "Xerago Enterprise Microsite",
    category: "Enterprise",
    image: withBasePath("/archive/xerago-enterprise.jpg"),
    href: "https://www.behance.net/gallery/248231305/Xerago-Enterprise-Micro-site",
  },
  {
    number: "02",
    title: "Lya Digital Transformation",
    category: "Mobile",
    image: withBasePath("/archive/lya-digital.jpg"),
    href: "https://www.behance.net/gallery/248229815/Lya-Mobile-Digital-Transformation",
  },
  {
    number: "03",
    title: "SaaS Homepage",
    category: "Product",
    image: withBasePath("/archive/saas-homepage.webp"),
    href: "https://www.behance.net/gallery/218089353/SAAS-Home-page",
  },
  {
    number: "04",
    title: "Luxury Apartments",
    category: "Web",
    image: withBasePath("/archive/luxury-apartments.jpg"),
    href: "https://www.behance.net/gallery/193764137/luxury-apartments-website-design-layout",
  },
  {
    number: "05",
    title: "Hospital Experience",
    category: "Healthcare",
    image: withBasePath("/archive/hospital-experience.jpg"),
    href: "https://www.behance.net/gallery/193761429/hospital-home-page-layout-design",
  },
  {
    number: "06",
    title: "Ology Tech School",
    category: "Education",
    image: withBasePath("/archive/ology-tech-school.webp"),
    href: "https://www.behance.net/gallery/186588265/Ology-Tech-School-Design-Layout",
  },
] as const;

export const archiveHref =
  "https://www.behance.net/abishekabishek16";

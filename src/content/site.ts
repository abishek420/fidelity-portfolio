export const site = {
  name: "Abishek",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://abeeshek.netlify.app", // the live address; change here if a custom domain is added
  role: "Senior Product Designer",
  description: "Abishek is a Senior Product Designer in Chennai, India, designing enterprise UX, fintech and banking products and design systems for Citi, QIIB, ViewQwest and Xerago. Open to remote and relocation.",
  hero: ["Product design.", "Human perspective."],
  supportingStatement: "Designing complex digital products, systems and experiences with clarity.",
  disciplines: ["Enterprise Products", "AI Experiences", "Digital Transformation"],
  positioning: {
    title: "I work between systems and stories.",
    body: "I design complex digital products and scalable experiences while exploring how strong ideas can extend across websites, campaigns and customer touchpoints.",
  },
  // Add verified contact details when ready. No fabricated email or social links.
  email: "abeeshek169@gmail.com",
  biography: null as string | null,
  linkedin: "https://www.linkedin.com/in/abishek-a-17029b23b",
  behance: "https://www.behance.net/abishekabishek16",
} as const;

export const navigation = [
  { href: "/", label: "Home" },
  { href: "/#selected-work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
] as const;

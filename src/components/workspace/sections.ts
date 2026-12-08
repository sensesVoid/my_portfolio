export type SectionId = "overview" | "work" | "services" | "playground" | "about" | "contact";
export type ChatMode = "explore" | "build";

export const SECTIONS: { id: SectionId; label: string; href: string }[] = [
  { id: "overview", label: "Overview", href: "/" },
  { id: "work", label: "Work", href: "/work/" },
  { id: "services", label: "Services", href: "/services/" },
  { id: "playground", label: "Playground", href: "/playground/" },
  { id: "about", label: "About", href: "/about/" },
  { id: "contact", label: "Contact", href: "/contact/" },
];

export const SECTION_LABEL = Object.fromEntries(
  SECTIONS.map((section) => [section.id, section.label]),
) as Record<SectionId, string>;
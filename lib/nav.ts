import type { Dictionary } from "@/content/i18n/en";

/** Primary navigation, in display order. Labels come from the dictionary. */
export const navItems = [
  { key: "collection", path: "/collection" },
  { key: "regions", path: "/regions" },
  { key: "advisory", path: "/advisory" },
  { key: "about", path: "/about" },
  { key: "journal", path: "/journal" },
  { key: "contact", path: "/contact" },
] as const satisfies readonly { key: keyof Dictionary["nav"]; path: string }[];

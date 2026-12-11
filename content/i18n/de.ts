/** German: partial. Missing keys fall back to English. Translation to be reviewed by a native editor. */
import type { Dictionary } from "./en";
import type { DeepPartial } from "@/lib/i18n";

export const de: DeepPartial<Dictionary> = {
  a11y: { skip: "Zum Inhalt", menuOpen: "Menü öffnen", menuClose: "Menü schliessen", language: "Sprache" },
  nav: {
    collection: "Kollektion",
    regions: "Regionen",
    advisory: "Beratung",
    about: "Über uns",
    journal: "Journal",
    contact: "Kontakt",
    menu: "Menü",
    close: "Schliessen",
    milan: "Mailand",
  },
  footer: {
    offices: "Büros",
    legal: "Rechtliches",
    imprint: "Impressum",
    privacy: "Datenschutz",
    terms: "AGB",
    cookies: "Cookies",
    endorsement: "Ein Unternehmen der LegaC",
    top: "Nach oben",
  },
  hero: { lines: ["Ein bedachter", "Blick."] },
};

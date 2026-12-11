/** French: partial. Missing keys fall back to English. Translation to be reviewed by a native editor. */
import type { Dictionary } from "./en";
import type { DeepPartial } from "@/lib/i18n";

export const fr: DeepPartial<Dictionary> = {
  a11y: { skip: "Aller au contenu", menuOpen: "Ouvrir le menu", menuClose: "Fermer le menu", language: "Langue" },
  nav: {
    collection: "Collection",
    regions: "Régions",
    advisory: "Conseil",
    about: "À propos",
    journal: "Journal",
    contact: "Contact",
    menu: "Menu",
    close: "Fermer",
    milan: "Milan",
  },
  footer: {
    offices: "Bureaux",
    legal: "Mentions légales",
    imprint: "Mentions légales",
    privacy: "Confidentialité",
    terms: "Conditions",
    cookies: "Cookies",
    endorsement: "Une société LegaC",
    top: "Haut de page",
  },
  hero: { lines: ["Une vue", "réfléchie."] },
};

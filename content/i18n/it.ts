/** Italian: partial. Missing keys fall back to English. Translation to be reviewed by a native editor. */
import type { Dictionary } from "./en";
import type { DeepPartial } from "@/lib/i18n";

export const it: DeepPartial<Dictionary> = {
  a11y: { skip: "Vai al contenuto", menuOpen: "Apri menu", menuClose: "Chiudi menu", language: "Lingua" },
  nav: {
    collection: "Collezione",
    regions: "Regioni",
    advisory: "Consulenza",
    about: "Chi siamo",
    journal: "Journal",
    contact: "Contatti",
    menu: "Menu",
    close: "Chiudi",
    milan: "Milano",
  },
  footer: {
    offices: "Uffici",
    legal: "Note legali",
    imprint: "Impressum",
    privacy: "Privacy",
    terms: "Condizioni",
    cookies: "Cookie",
    endorsement: "Una società LegaC",
    top: "Torna su",
  },
  hero: { lines: ["Uno sguardo", "ponderato."] },
};

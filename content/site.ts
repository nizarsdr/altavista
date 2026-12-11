/**
 * Company facts. EVERY value marked PLACEHOLDER must be replaced with verified
 * information before launch. Do not publish invented registration numbers.
 */
export const company = {
  name: "Alta Vista Properties", // PLACEHOLDER legal entity name, e.g. "Alta Vista Properties AG"
  endorsement: { label: "A LegaC company", url: "https://legac.capital" },
  offices: {
    zug: {
      // PLACEHOLDER address
      lines: ["[Street and number]", "6300 Zug", "Switzerland"],
      phone: "+41 00 000 00 00", // PLACEHOLDER
    },
    milan: {
      // PLACEHOLDER address
      lines: ["[Via e numero civico]", "20121 Milano", "Italia"],
      phone: "+39 00 0000 0000", // PLACEHOLDER
    },
  },
  email: "office@altavista.example", // PLACEHOLDER domain
  regulatory: {
    // PLACEHOLDERS: Italian agency registration and Swiss company data
    rea: "REA MI-[0000000]",
    chamber: "Camera di Commercio di Milano Monza Brianza Lodi",
    mediatore: "Agente d'affari in mediazione — iscrizione n. [00000]",
    piva: "P.IVA IT[00000000000]",
    uid: "UID CHE-[000.000.000]",
    insurance: "Professional liability insurance: [Insurer], policy n. [0000000]",
  },
  milan: { lat: 45.4642, lon: 9.19, tz: "Europe/Rome" },
  formspreeEndpoint: "https://formspree.io/f/PLACEHOLDER", // PLACEHOLDER
  siteUrl: "https://www.altavista.example", // PLACEHOLDER production URL
};

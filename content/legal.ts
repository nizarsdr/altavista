/**
 * PLACEHOLDER LEGAL TEXTS (EN). Structure follows Swiss and Italian/GDPR
 * requirements, but every text must be reviewed by counsel and every bracketed
 * value completed before publication. Do not invent registration numbers.
 */
import { company } from "./site";

export type LegalDoc = { id: "imprint" | "privacy" | "terms" | "cookies"; title: string; sections: { heading: string; text: string }[] };

const r = company.regulatory;

export const legal: LegalDoc[] = [
  {
    id: "imprint",
    title: "Imprint",
    sections: [
      { heading: "Operator", text: `${company.name}, ${company.offices.zug.lines.join(", ")}. Email ${company.email}. Telephone ${company.offices.zug.phone}.` },
      { heading: "Swiss company data", text: `Commercial register of the Canton of Zug. ${r.uid}. Authorised representatives: [names].` },
      { heading: "Italian presence", text: `Representative office: ${company.offices.milan.lines.join(", ")}. ${r.chamber}, ${r.rea}. ${r.piva}. ${r.mediatore}.` },
      { heading: "Professional liability", text: r.insurance + "." },
      { heading: "Group", text: "Alta Vista Properties is a LegaC company. LegaC Capital AG, Zug. The website is operated by Alta Vista Properties and is separate from the investment activities of LegaC Capital AG." },
      { heading: "Disclaimer", text: "The information on this website is for general purposes only and is not an offer, nor legal, tax or financial advice. Property information is indicative and subject to verification. Listings, images and prices shown are subject to change and prior sale." },
    ],
  },
  {
    id: "privacy",
    title: "Privacy notice",
    sections: [
      { heading: "Controller", text: `${company.name}, ${company.offices.zug.lines.join(", ")}, ${company.email}. This notice follows the Swiss Federal Act on Data Protection (revFADP) and, where applicable, the EU General Data Protection Regulation (GDPR).` },
      { heading: "What we process", text: "Details you send us through the enquiry form or by email: name, email, telephone (optional), country of residence, interest, budget band and message. Technical server logs (IP address, time, page) are kept by our hosting provider for security for a limited period." },
      { heading: "Purpose and legal basis", text: "To answer your enquiry and, if you instruct us, to provide our services (pre-contractual and contractual measures, Art. 6(1)(b) GDPR); to keep the site secure (legitimate interest, Art. 6(1)(f) GDPR). We do not use your data for advertising." },
      { heading: "Processors", text: "Form delivery: Formspree Inc. (USA), under standard contractual clauses. Hosting: [hosting provider]. A list of processors is available on request." },
      { heading: "Retention", text: "Enquiries that do not lead to a mandate are deleted after [24] months. Mandate records are kept for the periods required by law." },
      { heading: "Your rights", text: `You may request access, correction, deletion, restriction, portability and object to processing at any time by writing to ${company.email}. You may lodge a complaint with the Swiss FDPIC or your local data protection authority.` },
    ],
  },
  {
    id: "terms",
    title: "Terms of use",
    sections: [
      { heading: "Use of this website", text: "The content of this website is provided for information. It may be changed at any time without notice." },
      { heading: "No offer", text: "Nothing on this website constitutes an offer or a binding representation. All property data, including areas, dates, energy classes and prices, is indicative and must be verified before any transaction." },
      { heading: "No advice", text: "Alta Vista Properties does not provide legal, tax or financial advice. Information about tax or residency is general and does not replace advice from independent professionals." },
      { heading: "Intellectual property", text: "Texts, images, plans and the Alta Vista marks are protected. Reproduction requires prior written consent." },
      { heading: "Liability", text: "To the extent permitted by law, liability for the accuracy and completeness of information on this website is excluded." },
      { heading: "Law and jurisdiction", text: "Swiss law applies. Place of jurisdiction is Zug, subject to mandatory consumer provisions." },
    ],
  },
  {
    id: "cookies",
    title: "Cookie notice",
    sections: [
      { heading: "Essential storage", text: "We store your cookie choice and whether the introduction animation has been shown in your browser's local and session storage. This is necessary for the site to work as you expect and does not identify you." },
      { heading: "Measurement (with consent)", text: "If you accept, we may in future measure visits with a privacy-friendly, cookie-less analytics tool. No such tool is active at present. No advertising or social media cookies are used." },
      { heading: "Changing your choice", text: "You can change your choice at any time by clearing this site's storage in your browser; the banner will then appear again." },
    ],
  },
];

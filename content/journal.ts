/** PLACEHOLDER journal articles — editorial copy for design purposes, to be replaced or reviewed. */
import type { Article } from "./types";

export const articles: Article[] = [
  {
    slug: "reading-a-lake-shore",
    title: "Reading a lake shore",
    dek: "On Lake Como, orientation decides more than square metres. A note on light, shade and the two shores.",
    category: "Region",
    date: "2026-11-18",
    readMinutes: 6,
    plate: { scene: "lake", seed: 301 },
    body: [
      { text: "A villa on the western shore of Lake Como receives the sun early and loses it early. In December, parts of the eastern shore lie in the shadow of the mountains for most of the day. Neither is better; they are different houses." },
      { heading: "Morning and evening", text: "Western-shore houses, from Cernobbio to Tremezzina, face south-east. Their loggias were built for breakfast. Eastern-shore houses near Varenna face west and hold the evening. Before a visit we model both seasons for each property; the light study on our property pages shows the result." },
      { heading: "The water line", text: "Direct lake frontage with a mooring is rare and protected. A house set back one terrace higher often has the better view and more privacy, at the cost of a walk down to the water." },
      { text: "We recommend visiting twice: once in summer and once in the low sun of winter." },
    ],
  },
  {
    slug: "rationalist-milan",
    title: "Rationalist Milan, upstairs",
    dek: "The buildings of the 1930s hold some of the city's most generous apartments. What to look for, and what to leave alone.",
    category: "Architecture",
    date: "2026-10-02",
    readMinutes: 8,
    plate: { scene: "city", seed: 302 },
    body: [
      { text: "Between 1926 and 1940 Milan built a generation of residential buildings with clear plans, high ceilings and fine stone. Their upper floors, often with terraces, are among the most sought-after apartments in the city." },
      { heading: "Plan before finish", text: "The value of these apartments lies in their proportions: rooms of 4 to 6 metres, ceilings above 3.2 metres and windows aligned on a strict grid. A good renovation keeps the plan legible and renews the services." },
      { heading: "Protected elements", text: "Stairs, lobbies and facades are frequently protected. Interior changes may also need consent. Our architect partners prepare a feasibility note before any offer." },
    ],
  },
  {
    slug: "buying-land-in-the-dolomites",
    title: "Building in the Dolomites",
    dek: "Plots with consent are scarce in Alta Badia and Cortina. A short guide to the process, from municipal plan to completion.",
    category: "Region",
    date: "2026-08-21",
    readMinutes: 7,
    plate: { scene: "alpine", seed: 303 },
    body: [
      { text: "In South Tyrol, new residential volume is allocated by the municipal plan and often reserved for residents. Plots available to non-residents with existing consent are therefore rare." },
      { heading: "Due diligence", text: "Before an offer we confirm the zoning, the permitted volume, the energy standard required (CasaClima in South Tyrol) and any obligations attached to the consent." },
      { heading: "Time", text: "From purchase to completion, allow two to three years. Building seasons are short at altitude." },
    ],
  },
  {
    slug: "a-note-on-indicative-information",
    title: "A note on indicative information",
    dek: "Why every figure on this site is marked as indicative, and how we verify it before a transaction.",
    category: "Market",
    date: "2026-06-30",
    readMinutes: 4,
    plate: { scene: "hills", seed: 304 },
    body: [
      { text: "Areas, dates and energy classes come from sellers, land registries and technical reports. They can differ. Italian cadastral areas, for example, are calculated differently from net living areas." },
      { heading: "Verification", text: "Before signing a preliminary contract, we commission a technical survey and the notary checks title, mortgages and urban compliance. We coordinate this work with partner firms; we do not give legal or tax advice ourselves." },
      { text: "We do not publish valuation forecasts or return expectations. A residence is bought to be lived in." },
    ],
  },
];

/**
 * Regions. Essays are PLACEHOLDER editorial copy, to be reviewed by an editor.
 * Facts are general geography, not market data.
 */
import type { Region } from "./types";

export const regions: Region[] = [
  {
    id: "como",
    name: "Lake Como",
    short: "Lake Como",
    coords: { lat: 46.0, lon: 9.26 },
    essay: [
      "A deep glacial lake between the Alps and the Lombard plain, shaped like an inverted Y. The villas of the western shore face south-east and take the morning; those on the eastern shore hold the evening light.",
      "Building land is scarce and protected. Most residences change hands within families or privately, and many of the best are never advertised.",
    ],
    facts: [
      { label: "Lake surface", value: "198 m a.s.l." },
      { label: "Maximum depth", value: "410 m" },
      { label: "From Milan", value: "50–60 min" },
      { label: "Nearest airports", value: "Lugano · Malpensa · Linate" },
    ],
  },
  {
    id: "milan",
    name: "Milan",
    short: "Milan",
    coords: { lat: 45.4642, lon: 9.19 },
    essay: [
      "Italy's financial and design capital. Residential value concentrates in a few districts: Brera, Magenta, the Quadrilatero, Porta Nuova and the streets around the Giardini Pubblici.",
      "The city's best apartments sit behind closed courtyards, often on the upper floors of rationalist and Liberty buildings, with terraces that look across the rooftops to the Alps.",
    ],
    facts: [
      { label: "Altitude", value: "122 m a.s.l." },
      { label: "Rail", value: "Zurich 3 h 20 · Rome 2 h 55" },
      { label: "Airports", value: "Linate · Malpensa" },
      { label: "Flat-tax regime", value: "See advisory partners" },
    ],
  },
  {
    id: "tuscany",
    name: "Tuscany",
    short: "Tuscany",
    coords: { lat: 43.35, lon: 11.3 },
    essay: [
      "Land rather than houses defines Tuscany. Estates are measured in hectares of vineyard, olive grove and woodland, and in the openness of the view.",
      "Most farmhouses date from the sixteenth to the nineteenth century and are protected. Renovation requires patience and the right local architect; we coordinate both.",
    ],
    facts: [
      { label: "Typical altitude", value: "250–600 m a.s.l." },
      { label: "Airports", value: "Florence · Pisa" },
      { label: "Protected areas", value: "Val d'Orcia UNESCO" },
      { label: "Agricultural land", value: "Specific transfer rules" },
    ],
  },
  {
    id: "liguria",
    name: "Liguria",
    short: "Liguria",
    coords: { lat: 44.3, lon: 9.2 },
    essay: [
      "A narrow strip of coast where the Apennines fall straight into the sea. Villas sit on terraces above the water, reached by private roads and footpaths.",
      "On the Portofino promontory new construction is effectively impossible. Supply is fixed; properties appear rarely.",
    ],
    facts: [
      { label: "Coastline", value: "350 km" },
      { label: "Airport", value: "Genoa" },
      { label: "From Milan", value: "2 h 15" },
      { label: "Regional park", value: "Portofino, since 1935" },
    ],
  },
  {
    id: "sardinia",
    name: "Sardinia",
    short: "Sardinia",
    coords: { lat: 40.9, lon: 9.5 },
    essay: [
      "Granite coast, juniper and clear water. Residential demand gathers in the north-east, around Porto Cervo and Porto Rotondo, and increasingly on quieter stretches of the south and west.",
      "Coastal building is tightly regulated. We currently advise on off-market enquiries only.",
    ],
    facts: [
      { label: "Coastline", value: "1,900 km" },
      { label: "Airports", value: "Olbia · Cagliari · Alghero" },
      { label: "Coastal setback", value: "300 m (regional law)" },
      { label: "Current listings", value: "On request" },
    ],
  },
  {
    id: "puglia",
    name: "Puglia",
    short: "Puglia",
    coords: { lat: 40.8, lon: 17.3 },
    essay: [
      "White towns, masserie and olive groves running to two seas. The Itria valley and the Salento coast offer fortified farmhouses on large plots, often with original vaulted interiors.",
      "We advise selectively here, mostly on masserie with land.",
    ],
    facts: [
      { label: "Coastline", value: "865 km" },
      { label: "Airports", value: "Bari · Brindisi" },
      { label: "Typical plot", value: "2–20 ha" },
      { label: "Current listings", value: "On request" },
    ],
  },
  {
    id: "dolomites",
    name: "Dolomites & Cortina",
    short: "Dolomites",
    coords: { lat: 46.5, lon: 11.95 },
    essay: [
      "Pale limestone towers over high meadows. Cortina d'Ampezzo and the Ladin valleys of Alta Badia and Val Gardena combine Alpine skiing with Italian town life.",
      "Building rights are limited and closely held. Chalets and plots with consent are among the scarcest assets in the Alps.",
    ],
    facts: [
      { label: "Cortina", value: "1,224 m a.s.l." },
      { label: "Corvara", value: "1,568 m a.s.l." },
      { label: "Airports", value: "Venice · Innsbruck · Bolzano" },
      { label: "UNESCO", value: "World Heritage since 2009" },
    ],
  },
];

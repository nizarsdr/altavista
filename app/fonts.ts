import localFont from "next/font/local";

/**
 * Typefaces. The brand face is Neue Haas Grotesk (licensed separately).
 * Until the licence is in place we self-host Inter Tight (OFL) as the
 * nearest open fallback. To switch: add the licensed NHG woff2 files to
 * /fonts and point `grotesk` at them; nothing else changes.
 */
export const grotesk = localFont({
  src: [
    { path: "../fonts/inter-tight-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../fonts/inter-tight-latin-ext-wght-normal.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-grotesk",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const plexMono = localFont({
  src: [
    { path: "../fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "Menlo", "monospace"],
});

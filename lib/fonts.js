// The studio's two typefaces, loaded once here and applied by both root
// layouts (app/(en)/layout.jsx and app/(do)/layout.jsx).
//
// next/font/google downloads the files during the build and serves them from
// this site's own origin, so no page asks a font host for anything. That is
// the kit's rule in glaze.md: a build-time download is fine, a runtime <link>
// to a font host is not.
//
// Bricolage Grotesque carries headings, the wordmark, buttons and prices.
// Hanken Grotesk carries everything else. Chosen 2026-12-23 from eight
// candidates rendered on the real homepage: Bricolage has the most character
// at headline size and its soft, slightly lumpy bowls sit well beside the
// donut, but as body text it is too wide and too quirky to read for long, so
// the body is a plain grotesque. The others, for the record: Figtree, Onest
// and Schibsted Grotesk on their own, Gabarito over Figtree (the runner-up,
// friendlier and rounder but with less weight in a headline), Familjen
// Grotesk over Hanken (stops at 700, too light for the h1).
//
// Both are variable, so one file each covers every weight: the wordmark alone
// uses 800 for "glazed" and 350 for "web". opsz is Bricolage's optical size
// axis; with it the browser draws the headline cut at 60px and the text cut at
// 14px from the same file. Leave it on: without it every size gets the small
// text cut and the headline loses its shape.
//
// Latin only. It covers the Spanish page (the accents, ñ, ¿ and ¡ are all in
// the latin subset).
import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";

export const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});

export const body = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
});

// The two variable classes, for <html className>. They only define
// --font-bricolage and --font-hanken; app/globals.css decides where each is
// used.
export const fontVars = `${display.variable} ${body.variable}`;

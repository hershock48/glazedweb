// The studio's two typefaces, loaded once here and applied by both root
// layouts (app/(en)/layout.jsx and app/(do)/layout.jsx).
//
// The font files are in the repo, in app/fonts/, and next/font/local serves
// them from this site's own origin. Nothing is downloaded, at build time or
// when a page loads, so a build works with no internet. The first version of
// this file (same day, 2026-12-23) used next/font/google, which fetches the
// files from Google during every build; the kit's own code card warns that
// such a build fails offline, and Kevin builds offline from the local kit.
// The two files here are the ones that build fetched: the latin subsets.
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
// uses 800 for "glazed" and 350 for "web". The weight ranges below are what
// each file holds. The Bricolage file also holds an optical size axis, which
// the browser applies by itself: the headline cut at 60px and the text cut at
// 14px come from the same file.
//
// Latin only. It covers the Spanish page (the accents, ñ, ¿ and ¡ are all in
// the latin subset). A character outside it falls back to the system font.
import localFont from "next/font/local";

export const display = localFont({
  src: "../app/fonts/bricolage-grotesque-latin.woff2",
  weight: "200 800",
  style: "normal",
  variable: "--font-bricolage",
  display: "swap",
});

export const body = localFont({
  src: "../app/fonts/hanken-grotesk-latin.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-hanken",
  display: "swap",
});

// The two variable classes, for <html className>. They only define
// --font-bricolage and --font-hanken; app/globals.css decides where each is
// used.
export const fontVars = `${display.variable} ${body.variable}`;

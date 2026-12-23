#!/usr/bin/env node
// case-shots.mjs: retake the screenshots the homepage's work section shows.
//
// Usage:
//   npm install axe-core playwright-core sharp --no-save   (all three together,
//                                                           see tools/README.md)
//   node tools/case-shots.mjs              retake every site in SITES
//   node tools/case-shots.mjs devine       retake one, by slug
//
// Writes public/work/<slug>-desktop.webp (960 wide, from a 1440x900 window)
// and public/work/<slug>-phone.webp (360 wide, from a 390x780 phone window).
// The homepage (app/(en)/page.jsx) and the Dominican page (app/(do)/do/page.jsx)
// both read those two files per card, so a retake needs no code change.
//
// Why this exists: until 2026-12-23 the work cards were drawn marks, a logo
// on a colored tile, and a visitor could not see a single site the studio had
// built without leaving the page. A studio's work is its photography.
//
// LOOK AT EVERY FILE BEFORE COMMITTING. This photographs somebody else's live
// homepage on the day you run it. A seasonal banner, a sold-out notice, a
// cookie bar or a half-loaded hero all end up on the studio's own site. The
// Be A Number shot shows children, so check it at full size, not as a thumb.
//
// The browser: set CHROMIUM_PATH, or leave it unset and the script uses the
// Edge or Chrome already installed on the machine (channel launch, no
// download). Reduced motion is emulated so entrance animations are finished
// when the picture is taken; the un-animated state is the finished state on
// every site the studio builds, which is the rule in glaze.md.

import { chromium } from "playwright-core";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Add a site here and a card in both homepages. slug names the two files.
//
// hide: things on the page that are true only on the day of the shot, removed
// before the picture is taken so the card does not go stale in a week. A
// Christmas delivery notice, a give-by date, and Copper's open/closed pill,
// which printed CLOSED on the studio's portfolio when shot before 11 AM.
// Nothing else is touched: the layout, copy and photos are the live site's.
// A selector that matches nothing is reported, never skipped silently, since
// that means the client's markup changed and the notice is back in the shot.
const SITES = [
  { slug: "devine", url: "https://devinesflowersandbotanicals.com/", hide: ["aside.season-band"] },
  { slug: "copperac", url: "https://copperac.com/", hide: [".status-chip"] },
  { slug: "beanumber", url: "https://www.beanumber.org/", hide: ['a.group.block[class*="D4A843"]'] },
];

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "work");
const SETTLE_MS = 3500;

async function launch() {
  if (process.env.CHROMIUM_PATH) {
    return chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  }
  for (const channel of ["msedge", "chrome"]) {
    try {
      return await chromium.launch({ channel });
    } catch {
      // try the next one
    }
  }
  throw new Error("No browser found. Set CHROMIUM_PATH, or install Edge or Chrome.");
}

async function shoot(browser, site, kind) {
  const phone = kind === "phone";
  const ctx = await browser.newContext({
    viewport: phone ? { width: 390, height: 780 } : { width: 1440, height: 900 },
    deviceScaleFactor: phone ? 2 : 1,
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  await page.goto(site.url, { waitUntil: "load", timeout: 45000 });
  await page.waitForTimeout(SETTLE_MS);
  for (const sel of site.hide || []) {
    const n = await page.evaluate((s) => {
      const els = document.querySelectorAll(s);
      els.forEach((el) => (el.style.display = "none"));
      return els.length;
    }, sel);
    // Zero is only a warning when the notice is simply not up today, but it
    // has to be looked at either way.
    if (n === 0) console.warn(`  WARNING ${site.slug} ${kind}: hide selector matched nothing: ${sel}`);
  }
  const png = await page.screenshot({ type: "png" });
  await ctx.close();
  const file = path.join(OUT, `${site.slug}-${kind}.webp`);
  const info = await sharp(png)
    .resize({ width: phone ? 360 : 960 })
    .webp({ quality: 80 })
    .toFile(file);
  console.log(`${path.relative(process.cwd(), file)}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)}KB`);
}

const only = process.argv[2];
const sites = only ? SITES.filter((s) => s.slug === only) : SITES;
if (!sites.length) {
  console.error(`No site with slug "${only}". Known: ${SITES.map((s) => s.slug).join(", ")}`);
  process.exit(1);
}

await mkdir(OUT, { recursive: true });
const browser = await launch();
try {
  for (const site of sites) {
    await shoot(browser, site, "desktop");
    await shoot(browser, site, "phone");
  }
} finally {
  await browser.close();
}

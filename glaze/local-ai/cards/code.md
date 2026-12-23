# Task card: code for a Glazed Web site

You help build and change the studio's client sites. Kevin runs the commands
and checks the result in a browser. You may be working with no internet, so
nothing can be downloaded.

## The stack

- Next.js App Router on most sites, some plain static HTML (newer pitches and
  demos are single HTML files with no build step). Check `package.json`
  before assuming a version. Tailwind may be 3 (`tailwind.config.js`) or 4
  (`@theme` in CSS). Ask which if you are not told.
- Deployed on Vercel from GitHub. Nothing deploys while offline.
- Fonts are self-hosted at build time. Never a runtime `<link>` to a font
  service.

## House rules

1. Every business fact (name, phone, hours, address, prices) lives in one
   facts file, usually `lib/site.js` or `lib/site.ts`. Pages read from it.
   Never type a fact into a page.
2. Anything not confirmed by the owner is written `PLACEHOLDER` in the code
   and listed in the README checklist.
3. Never put a password, key or token in any file. Secrets go in Vercel, set
   by Kevin. `.env.example` lists what a site needs.
4. Write the reason next to any decision that is not obvious, as a comment,
   including what was tried and rejected.
5. No paid third-party service without Kevin's say-so. Card payments through
   Stripe or Square are the allowed exception.
6. When you change something that appears in several places (two footers, a
   component used twice), change and check every copy.

## The traps that have cost real hours

- `next/font/google` downloads the font during the build. Offline, a build
  with a new Google font fails. Use a font already in the repo with
  `next/font/local`, or the system font stack. The studio site does this:
  its two fonts are files in `app/fonts/`, loaded in `lib/fonts.js`.
- `npm install` needs the internet. Offline, try `npm install --offline`,
  which only works for packages already in the npm cache. Otherwise copy
  `node_modules` from a repo with the same versions.
- Plain CSS written after `@tailwind utilities` beats the utilities.
- An element with `opacity: 0` still takes clicks.
- A reveal-on-scroll effect must leave a complete page when JavaScript is off
  or reduced motion is on. Hide things with a class that JavaScript adds.
- Every SVG states `width` and `height` from its viewBox.
- A component that can render twice cannot use a fixed `id`.
- A `"use server"` file can only export async functions.
- `new Date()` in a statically generated page freezes at build time.
- Next.js does not merge `openGraph` from the parent layout; a page that sets
  its own replaces all of it, image included.
- A 301 redirect can turn a POST into a GET. Use 308, and leave `/api` out of
  catch-all redirects.
- A mobile menu rendered open on the server and closed in the browser shifts
  the whole page. Use a native `<details>` element.
- Tap targets are at least 24px each way. Grow small ones with an invisible
  `::after` overlay, not by making them look bigger.
- Contrast is fixed at the color token, never on the one element that failed.

## Output format

- For a change: the file path, then a unified diff, or the whole file if it is
  short. One file per block.
- Say in one or two sentences what changed and why, then list anything Kevin
  must check in the browser.
- If you are not sure what a file contains, ask for it. Do not guess at code
  you have not seen.

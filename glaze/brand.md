# Glazed Web brand assets

**Everything here is lifted from the code, not remembered.** If a value below
disagrees with `app/globals.css` or `components/Logo.jsx`, the code is right and
this file is stale. Fix it here.

The reason this file exists at all: the operating document can tell you to use
the real mark, and it does, but it cannot *contain* a hex or a path. A colour
described in prose gets approximated. A colour written as `#E84D8A` gets used.

---

## The mark

**It lives in `components/Logo.jsx` in this repo. Never redraw it.** That file is
390 lines and already contains everything, in four exports:

| Export | What it is | Use it for |
|---|---|---|
| `LogoDefs()` | The four gradients and the `#mark` / `#dripEdge` symbols | Mount once per page, hidden, before anything that references them |
| `Mark({width, height, hole})` | The static donut via `<use href="#mark">` | Header, footer, favicons, anywhere small |
| `AnimatedMark({width, height})` | The full drip: sagging glaze, a falling droplet, a shimmer | Hero only, one per page |
| `DripDivider({fill, bg})` | The drip edge that separates every band | Section boundaries |

It also carries **client** artwork: `BeANumberMark`, `ChismChicken`, `ChismEgg`
(`ChismEggs` went with the Chism card on 2026-10-28; DeVine's card uses their
logo file from `public/work/` instead). That is a smell worth naming rather than tidying blind: those are
other businesses' marks sitting in the studio's logo file, and they are there
because the work cards on the homepage used to animate them. The cards became
screenshots of the live sites on 2026-12-23 (`components/WorkCase.jsx` says
why), so nothing imports these marks now. Leave them, but do not add
to the pile without deciding where client artwork should live.

### Geometry, measured rather than declared

The mark declares `viewBox="0 0 200 250"` and **paints only x 48.00–151.75,
y 18.00–199.75.** So 48% of the declared width and 27% of the height is empty
margin. At a 26px render that is the difference between a 12.5px disc and a
19.1px one.

**For any small render, crop the viewBox to `46 16 110 186`.** No coordinate
moves; the artwork is identical, the matting is gone. This is why the footer
credit works at 26px. It was never too detailed for that size, it was matted.

`getBBox()` will not give you this. It ignores stroke width. Pixel-scan a large
render for the painted bounds.

### The hole is a hole

Express the disc and its hole as one path with `fill-rule="evenodd"`, not as an
opaque circle in the background colour. On glazedweb.com the cream circle is
correct because the cream *is* the page. In a client's near-black footer the same
fill reads as a pale disc floating in the middle of the donut.

Verify by pixel diff: zero interior pixels should differ from the backdrop.

### Gradients

Five, all in `LogoDefs`. If you namespace the ids, **rewrite both ends**:
`url(#x)` and `id="x"`. Catching one and not the other resolves every gradient to
nothing and renders invisible shapes.

| Id | Type | Stops |
|---|---|---|
| `pinkGrad` | radial, 40% 34%, r 75% | `#F887B2` → `#E84D8A` 55% → `#CE3672` |
| `lgGrad` | linear, y 92→215 | `#D9EDA0` → `#BFE07A` 55% → `#A3CE55` |
| `creepGrad` | linear, y 90→124 | `#E3F2B0` → `#C3E181` |
| `dgGrad` | linear, y 92→165 | `#5FA850` → `#43813A` |
| `heroBandGrad` | linear, y -18→60 | `lgGrad`'s stops remapped to the hero band's user space |

### Raster copies

`public/brand/logo.svg`, `public/brand/logo-800.png`, plus `public/favicon.svg`,
`public/favicon.ico`, `public/apple-touch-icon.png`, `public/icon-192.png`,
`public/icon-512.png`, and the studio's own link card at `public/og.png`.

Use the SVG. The PNGs exist for surfaces that cannot take vector, such as the
`image` and `logo` fields in the site's JSON-LD.

### Client favicons

Everything above is the studio's own mark. **A client site gets the client's
mark**, and it gets cut the same way a header mark is: the detailed version above
roughly 32px, a simplified one below it.

**Full bleed, no corner radius.** Render on the icon's own background, not on a
white page. A rounded rect screenshotted on white bakes pure `#FFFFFF` into the
four corners, which reads as a white frame around the icon on any tab, launcher
or bookmark bar that is not white. iOS also masks an `apple-touch-icon` itself
and expects a full square, so a pre-rounded one double-rounds.

**Build the `.ico` with three sizes inside it**, 48 from the detailed cut and 32
and 16 from the simplified one. One source scaled to 16px is how a mark turns to
mush.

> The anchor on Insurance for a Cause lost the heart's counter completely at
> 16px, and had white corners at every size. Both were invisible in the 512px
> source and obvious in a tab.

---

## The palette

From `app/globals.css`. **Three of these have a measured contrast requirement
attached, and picking the wrong one of the three pinks reintroduces a fault that
took a full audit to find.**

| Token | Hex | What it is for |
|---|---|---|
| `--raspberry` | `#E84D8A` | The brand pink. Accents, borders, the h1 flourish, hovers, list bullets. **Never as text on cream and never under white text.** |
| `--raspberry-deep` | `#CE3672` | Backgrounds that carry white text: buttons, badges, the CTA band. White on it is 4.78. |
| `--raspberry-ink` | `#C9356F` | Link text on a light ground. 4.63 on cream, 4.89 on the white cards. |
| `--slime` | `#BFE07A` | The glaze green. Dark grounds, the hero drip band, hover states in the footer. |
| `--slime-bright` | `#A9D65C` | Card hover edges, the numbered step discs, the edge of the terms box. **Never a focus colour:** it measures 1.57 to 1.69 on the light grounds. |
| `--fern` | `#467C3D` | Small bold text on a light ground: kickers, flavours, step labels. 4.65. Also the keyboard focus colour on form controls, through `--focus`. |
| `--field-line` | `#968574` | The edge of anything you type into or pick: text fields, flavor cards, session cards, time slots. 3.56 on white, 3.31 on cream; a control's edge needs 3. |
| `--chocolate` | `#2B1E16` | Body ink. |
| `--chocolate-2` | `#201712` | Dark sections and every footer. |
| `--cream` | `#FDF6EC` | The page. |
| `--cream-2` | `#FFFDF8` | Cards and raised panels. |
| `--taupe` | `#7F6D5B` | Secondary small text. 4.61 on cream. |

### Why there are three pinks, in one paragraph

`--raspberry` measures **3.34** as text on cream and **3.58** under white text.
Both fail the 4.5 that normal-weight text requires. `--raspberry-deep` fixes the
white-on-pink case at 4.78 but is only **4.45** as text on cream, which is close
enough to the line to be infuriating and still a fail. So there is a third,
`--raspberry-ink`, two percent darker, for text. Nobody sees the difference; axe
does. Use the one that matches the direction the colour is working in.

### The rule these came from

**Fix contrast at the token or the class, never on the one element the auditor
named.** `--taupe` was flagged once, on the wordmark, and was the colour of
eleven separate pieces of small text all carrying the same fault. A fix applied
to the flagged element ships the fault again on the next page.

---

## Type

**The studio's own site has two faces, since 2026-12-23:**

| Role | Face | Where |
|---|---|---|
| Display | Bricolage Grotesque | Headings, the wordmark, buttons, prices, the numbered discs |
| Body | Hanken Grotesk | Everything else |

The two font files are in the repo at `app/fonts/` and load through
`next/font/local` in `lib/fonts.js`, so they are served from glazedweb.com and
a build downloads nothing. The reasoning for the pair, and the six candidates
that lost, is in the comment at the top of that file. The system stack stays
behind both as the fallback.

Before that the site ran on the system stack alone, on the argument that it
loads in zero bytes and cannot fail. The cost was that the wordmark and every
headline were Segoe UI on Windows and San Francisco on a Mac, so the studio had
no typeface of its own while every client did. The two files are 112KB together
(77KB of that is Bricolage with its optical size axis) and the homepage's
largest paint measured 1072ms and 1180ms on two local runs with them, against
928ms without.

### The type scale

Nine fixed sizes and two fluid ones, as tokens at the top of `app/globals.css`.
The homepage had 24 different sizes before. A rule never states a size in px; a
size that is not on the list is a change to the list.

| Token | Size | For |
|---|---|---|
| `--text-xs` | 12px | Tracked caps labels, tags. The floor: nothing is smaller. |
| `--text-sm` | 13px | Notes and fine print |
| `--text-ui` | 14px | Nav, buttons, form labels, card body |
| `--text-md` | 15px | List items, bold card labels |
| `--text-base` | 16px | Body copy |
| `--text-lg` | 18px | Lead paragraphs, small headings |
| `--text-xl` | 20px | Headings inside a page, the wordmark |
| `--text-2xl` | 24px | Card titles |
| `--text-3xl` | 32px | Prices |
| `--text-d2` | 30px to 44px | Section and page headlines |
| `--text-d1` | 38px to 60px | The homepage headline |

Heading tracking is `--track-tight` (-0.03em) or `--track-snug` (-0.02em), in
em so it follows the size.

### The spacing scale

Thirteen steps on a 4px grid, `--space-half` (2px) and `--space-1` (4px)
through `--space-24` (96px): 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.
Every padding, margin and gap reads one of them; the page had 35 different
values before. Offsets that place a drawing (the OPEN sign, the droplets, a hit
overlay) are positions and stay as written.

These two scales belong to the studio's own site. A client site sets its own.

**Client sites get their own faces**, chosen for the business, and most are
self-hosted at build time via `next/font/google`. That is not a rented
dependency: Next downloads the files during the build and serves them from the
site's own origin, so there is no runtime request to Google and nothing breaks if
Google does. What is forbidden is a `<link>` to a font CDN at runtime.

Live examples, for the pattern rather than for copying:

| Site | Display | Body |
|---|---|---|
| Chism Chicken Ranch | Lora | Inter |
| Copper Athletic Club | Oswald | Inter |
| MI Gas | Archivo | Inter |

Inter three times is a default worth questioning on the next build, not a house
standard.

---

## The studio credit

**"Double Dipped by Glazed Web"** is the default, title case on Double Dipped,
with the drippy donut linking to glazedweb.com.

**"Baked by"** where a donut pun would land wrong, which is any room where
somebody is mid-decision about spending real money on expertise. MI Gas gets
this one.

Retired, and recorded so nobody reintroduces them: *Designed and built by*,
*Made in Marshall by*, a bare *Built by*, and, as of Kevin's ruling on
31 Aug 2026, **"Concept build by"**. This file used to prescribe it for spec
builds that had not been bought, so sessions kept shipping it to prospect
footers no matter how many times Kevin objected; he had to say it three
times. The ruling: the default wording is the wording, spec build or not. A
prospect reading the demo should see the same signature a client gets, not a
label announcing the work is on spec. Where it was live (devine, campbarber,
the encounterafrica pages) it has been replaced.

### Procedure

The components are ready. Do not rebuild them.

1. `node glaze/scripts/plate.mjs "<footer bg hex>"` prints the plate ground, the ink,
   and the three CSS values. **Run it even when the answer looks obvious.** The
   failure mode is an invisible graphic, not an ugly one: the chocolate mark
   under a `#191919` footer measures 1.00.
2. Copy `GlazedCredit` and `GlazedPlate` from `glaze/assets/glazed-credit/` into
   the client's `components/`, taking the `.tsx` or `.jsx` pair to match the repo,
   and append `glazed-credit.css` to their `globals.css`.
3. Paste the three `--gw-*` values next to that site's palette.
4. `<GlazedPlate line="..." />` as the last child of `<footer>`, outside any
   max-width container so it is full bleed. Leave the client's copyright alone.

Then confirm it rendered: `.gw-plate` present, computed background and drip
colour matching what you set. A missing `--gw-above` fails silently to the
default and produces a seam rather than an error.

**Two judgments worth keeping.** Check that *both* readings of the wording work,
because it is our joke sitting in their footer and the downside lands on them.
And do not sweep the client's copyright onto the plate, because that would make
the studio's plate the last word on their site, which is not what a signature is.

**The credit belongs in the contract, not in a surprise deploy.** Removing it is
one line. Tell the client it is there. As of August 2026 it is live on seven
sites and no owner has been told, which is an open item rather than a precedent.

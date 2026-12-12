# Cascarelli's of Homer

**Repo** `cascarellis` · **Live** www.cascarellisofhomer.com (since 2026-12-06)

## What they are

Pizza restaurant and tavern in Homer, Michigan, since 1935. **The Albion location
is permanently closed**, so the work targets Homer only. POS is Aloha.

Began as a spec build, with permission. A client since 2026-12-06: the owners
approved the site, it went live on its own domain, and the build fee is paid.
The owners are Erin Cascarelli-Sullivan and her brother Ryan; Kevin's contact
is Erin's daughter, also Erin, who is the fourth generation.

**cascarellis.com is not theirs.** Someone else holds it and a broker wanted
$100 just to ask. The site is on cascarellisofhomer.com, registered through
Vercel by glazedweb, www primary.

## Terms

$2,000 build, paid outside the card buttons, and $150 a month (Kevin,
2026-12-06), started by the client on `glazedweb.com/agreement/cascarellis`.
The domain is billed on top, $15 a year: the first year rides the first
monthly payment ($165), and Kevin rebills the $15 by hand each December for
the renewal. The registry row is the price of record.

## Decisions on file

**Base the rebuild on their current site rather than reinventing it.** Keep their
brand, apply Glazed Web styling, and research current pizza and pub web design
trends. Same keep-their-brand play as Super Duper and Copper AC.

**A deadpan or snarky copy voice was explicitly rejected.** Kevin: "nobody wants
to be told it's going to be a while on a Friday." Warm, normal restaurant tone.

**The owner likes highlighting the specialty nuts**, especially cashews and
redskin peanuts. **They are not sold online** (the family, 2026-11-30): nobody
watches a website or an inbox often enough to fill orders, so `/nuts` shows the
prices and the number to call. They want online ordering later. The cart and
Stripe Checkout route that were built came out; `cascarellis` commit `b51ed9e`
is the last with them.

**The tap list is managed in Scooplist, not Taplist.io.** Kevin floated
Taplist.io ("taproom.io" in his message, no such product); the ruling was to
run the studio's own board app instead, as a SECOND single-tenant Scooplist
deployment configured as a tap room, not a fork and not multi-tenancy. The
site consumes `GET {feed}/api/v1/case/homer` via `src/data/liveTaps.ts`
(truenorth's liveCase.ts pattern: 3s abort, 60s revalidate, and the
transcribed snapshot in `src/data/bar.ts` as the fallback on any failure,
including an empty board). The deployment's own env: `SCOOPLIST_LOCATIONS=
homer:Cascarelli's`, `SCOOPLIST_CATEGORIES` with ALL TEN boards
(taps, spumante, bianco, rosso, mules, martinis, whiskey, fun, mocktails,
na; verified via /api/status, which reports `vertical.boards`; an earlier
draft of this file said just "taps:On Tap", but the boot seed only runs
when the categories cover the whole bar program), `SCOOPLIST_ALLERGENS=-`,
and `SCOOPLIST_SIZES=-` ("-" = deliberately no default prices, supported
since scooplist `8b9ee1b`). Worth adding: `SCOOPLIST_NOUNS=drink,cooler,in`
(scooplist `28f2b23`) so the admin and TV board say "the cooler", the
owner's own word for the list; without it a pinned install says item/board. LIVE since 2026-08-22:
the deployment is `cascarellis-taps` on Vercel, public at
`cascarellistaps.glazedweb.com`, Neon postgres attached (the app resolves
the integration's PREFIXED var, `DATABASE_CASCARELLIS_DATABASE_URL`, via
scooplist's connectionVar(); the dashboard never produced a plain
DATABASE_URL despite an evening of trying). The full bar program (89 items,
ten boards) SELF-SEEDS at first boot from scooplist's `seed-bar.ts`,
generated from this repo's `bar.ts`; the site's feed URL is a CODE DEFAULT
in `src/data/liveBar.ts`, so no env var is needed on the site project
either. `tools/populate-scooplist.mjs` remains the way to push future
`bar.ts` corrections into the live library (matches by name+category,
updates in place; needs the PIN). Wine sections, cocktails and zero-proof
all render from the feed with per-section fallback to `bar.ts`. Photos
(Vercel Blob) not configured, optional. The owner's surfaces: `/case` on
their phone, `/board/homer` for a TV.

## Permissions

Logo and photos, granted for the spec build and supplied by the owners since.

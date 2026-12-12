# Center Stage The Dance Collective

**Repo** none yet. The pitch deployed from a local folder that is no longer on Kevin's PC (checked 2026-12-04); the only copy is the Vercel deployment, so pull its files down before any pitch change · **Host** centerstage.glazedweb.com, Vercel project `centerstage` (proposal at `/`, demo at `/demo`, teardown at `/audit`, all noindex) · **Prospect**, not signed · Scouted 2026-11-12

**Agreement** glazedweb.com/agreement/centerstage · registry row `centerstage` in `lib/customOrders.js`, with **no build page** on purpose (Kevin, 2026-11-13: "sign the agreement, pay the build fee, and pay the monthly fee. thats all it needs to be"). The letter's four Launch buttons go straight to the agreement. **Price ruled by Kevin 2026-11-13:** $2,000 build and $150 a month, the menu's Baker's Dozen.

## What they are

A dance studio at 12898 Beadle Lake Road, Battle Creek, (269) 979-4500, founded
1984 by Lisa DuBois. Kevin believes she has since sold it (2026-11-13); the
current owner is not confirmed, so the agreement names no signer. Six levels from 18 months to 18
(Tumble Tots to Tweens & Teens), ballet to the new K-Pop and TikTok labs, and a
Showteam. Tuition comes off a card on file on the 1st; sign-ups today go through
a Compete Studio callback form, and their current email goes to their
Compete Studio account (Kevin, 2026-12-04), so anything sent to that address,
our letter or a sign-up from the new site, lands where the front desk already
works. Two names in use: Center Stage Dance Studio
(since 1984, page titles, Google) and Center Stage The Dance Collective (logo,
printed guide, newsletter, centerstagetdc.org registered 2026-08-31).

## Decisions on file

- **No glazedweb site changes beyond the agreement row.** Kevin, 2026-11-13.
- The printed season guide wins where it and the old website disagree.
- **No booking on the site** (Kevin, 2026-12-04). They like the flow they have: a parent fills out the Compete Studio form, it comes into Compete Studio as a prospect, and the front desk confirms and reaches out. They also bill through Compete Studio. The new site keeps that form (hosted at core.competestudio.com, already tied to their account), so no API key is needed; a key would only matter for a form of our own feeding Compete Studio, and no public Compete Studio API turned up. The agreement scope says this since 2026-12-04. The pitch still argues against the callback form (letter headline, finding 03, audit finding 02, the demo's Sign up buttons and its "what does Compete Studio bill you" question) and needs reworking before anyone shows it again.
- **The site goes on centerstagetdc.org**, and centerstageds.org forwards to it, page by page (Kevin, 2026-12-04). The agreement row and scope say so. The demo footer already shows info@centerstagetdc.org; the pitch's "which name is the one going forward" question likely needs dropping in the rework, though the business name itself is not confirmed.
- **A news corner and a workroom, at the same price** (Kevin, 2026-12-04: "Yes, same price", $2,000 + $150). They put out a newsletter, flyers and the like; the site gets a news corner they post to themselves from a passcode-locked workroom, a post being a headline, a few lines, and a photo or a PDF. News posts are not edits against the allowance, as on Anchor and Copper. In the agreement scope since 2026-12-04. Build from copperac's workroom (passcode gate, store, events editor with flyer images); PDF upload is new to the line. The pitch and demo show neither yet.
- **A new staff page** (Kevin, 2026-12-04: they think their current one is terrible). Today's centerstageds.org/staff is one page about 6,200px tall: a black-and-white group photo, then long first-person bios under 599x799 portraits, with typos ("St. Joesph", "lisa"). The new page gives each teacher a portrait, name and role, what they teach and a short bio written with them. In the agreement scope since 2026-12-04, at the same $2,000 + $150. Staff changes after launch are edits they text us.
- No photos of children anywhere in the pitch; one parent quote trimmed, never reworded.
- Footer credit "Double Dipped by Glazed Web", as on Bates.

## Open

- Who owns the studio now and signs, and `clientLegal`: TODO on the row. Lead, 2026-12-04: their staff page heads Jamie Markos as "OWNER/ DIRECTOR" and Lisa DuBois as founder (Jamie's own bio there still says Assistant Director). Kevin to confirm before her name goes on the agreement.
- Whether a dance studio is on the menu under the 2026-09-01 ordering focus (Kevin).
- Kevin saw an "unsecure and unsafe" warning opening the proposal in another browser (2026-12-04). Every server-side check passed that day: valid `*.glazedweb.com` certificate to 2027-01-06, http redirects to https, no insecure content, both studio domains on valid certificates. Waiting on which browser and the exact wording; the likeliest cause is a phishing filter reacting to the demo, a copy of a real studio's site on our subdomain.

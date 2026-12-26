# Stryker

**Repo** `stryker` (private) · **Host** stryker.glazedweb.com (proposal at `/`, 120 rebuilt pages at `/demo`, breakdown at `/audit`), noindex, **opens only from a private link** · **Prospect**, cold, not signed · Built 2026-12-24, published 2026-12-26 · nothing sent

**The private link.** Since 2026-12-26 nothing on that address opens without a key in the link. The key is in `gate.json` in the private repo and is written nowhere else: not here, not in a ticket, not in a public note. Send the whole link, never the bare address. The Launch and agreement pages on glazedweb.com link back to the pitch without the key, so they open it only for a browser that has already been there.

**Price, ruled by Kevin 2026-12-26.** $7,500 for the first phase, $25,000 for the whole division with the first phase credited, then $950 a month. Registry row `stryker`, so glazedweb.com/build/stryker and /agreement/stryker. The proposal reads the same three numbers from `proposal/copy.json` in the repo. Change both places together.

## Who they are

Stryker, the medical device maker headquartered in Portage. The pitch covers one division of stryker.com/us, Trauma and Extremities: 120 pages, 111 of them product pages. The division sits under Dylan Crotty, Group President, Orthopaedics. Spencer Stiles becomes chief executive on January 1, 2027.

## The argument

On December 24, 2026 we tried every document link on the 111 product pages. 106 of 322 did not open, on 47 pages, and on 38 of those pages none opened. The proposal also carries the security and privacy findings, by Kevin's ruling of 2026-12-24: two web addresses their pages link to that nobody owns, public links to the server where staff write the site, staff email addresses inside links, and ad trackers on the careers site that keep loading after a visitor says no. The build is a nightly check of every link, a morning report for their team, and the pages rebuilt at the addresses they have today. Their approved copy moves across unchanged and their own reviewers sign each page. Every finding's source is in the repo's README.

## What the pitch holds since 2026-12-26

- **The breakdown writes each finding twice.** Plain English first, then a block for the team that would fix it: the class of problem, what answered, the fix, how to verify it. It opens on a door for each team (security, privacy and legal, web) and a summary with our severity and a time to fix. It prints as a 24-page PDF, report GW-STK-001.
- **The nightly check is running.** A scheduled job in the private repo tries the 420 links at 09:17 UTC every night, rebuilds the three rooms and pushes, and the host publishes it. The proposal, the breakdown and the morning report show the day and time of the last check. The counts dated December 24 never move. A failed night shows as a red X under the repo's Actions tab.
- **One page measured twice.** PRO Pelvis on stryker.com and the rebuilt PRO Pelvis on the live pitch, same slow-phone profile, same day, three runs each: 8.1 seconds there and 0.7 seconds rebuilt on 2026-12-26.
- **Finding 05 was corrected.** All 24 wrapped links on 7 pages hold a staff email address, four addresses in all. The first published count (21 links, 5 pages, 2 addresses) missed three links.

## Rules for this account

- The two unowned names, the staff server addresses, the staff email addresses and the pages that carry them are printed nowhere: no page, no repo, no chat. They are sent free, and only when the request comes from a stryker.com address and names who should receive them. That is the offer the proposal and the breakdown print.
- Never register the two names. Never open the staff server or the sales library.
- Say a document "does not open". Their own notice says a document may be under review.

## Before it is sent

- Decide who it goes to. The owner of these pages was not found.
- Kevin rules on the legal name, and on how long the $17,500 option is held (six months is our draft).
- Look at the repo's Actions tab that morning. Last night's check should have passed, so the pitch carries that day's date.
- Pull before pushing to the private repo. The nightly job pushes to `main` too.

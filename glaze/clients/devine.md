# DeVine's Flowers & Botanicals

## What they are

Retail florist in Marshall, Michigan: 800 Industrial Rd., corner of Industrial
and Linden. Everyday arrangements, weddings, sympathy work, plants, and a
business "greening" service. Four names on the team page, no titles published.
Repo: `devine`.

## Terms

A client, live at `devinesflowersandbotanicals.com` (checked 2026-12-07). Orders on
the website are paid by card only. The price and what is paid are not in this file:
ask Kevin. The entries below stop in September 2026 and some were written before
launch, so a fee, a price or an open item in them may have changed since.

## Decisions on file

- **They run IRIS (onlyiris.com) as their POS**, and the owner is not attached
  to it. Her words, from a text in August 2026: "I'm not really a fan but this
  industry has a big gap in floral software. It's very archaic... The front end
  is not very user friendly and boring. It feels clunky. It could help with stem
  management and shrink, better analytics, etc... it feels like they promise
  more then they are delivering and I think it's pricey. The floral groups I
  belong to struggle with a good software system as well. Very little
  flexibility." She offered to walk through IRIS in person.
- **The IRIS facts, researched 2026-08-21**: installed desktop app
  (Windows/Mac), licensed per computer, "60% usable" offline, $40/mo/computer
  support add-on, four gem-named pricing tiers with no public prices
  (~$79/user/mo per Capterra). Reviewed weak spots match hers: QuickBooks sync,
  reporting depth, support consistency. Its website-builder module is the
  weakest part and the part our build replaces first.
- **CORRECTION from the owner, by text 2026-08-21 (supersedes the guesses
  above about her usage)**: she uses IRIS for her WEBSITE ONLY, at **$230 a
  month, with no card processing**. "Absolutely no wire services." She does
  not track stems at all: "Shrink is minimal but I wish I had numbers. We
  don't have visibility to this." All wedding work is offline in **Canva and
  spreadsheets**; "funerals are a different model from weddings"; she wants a
  model that takes flowers + stem counts and produces an accurate **quote**,
  for both. On the floral groups: "all over the board," will explain in
  person. And the strategic line, verbatim: "I would like an all encompassing
  tool not companion. I feel this is doable with a new software system. It
  just doesn't exist yet. :)"
- **The agreed path, decided with Kevin 2026-08-21, in three gated phases**:
  Phase 1, storefront with live order intake (email ticket to the shop, payment
  on the confirm call, no card online). Phase 2, an internal order board plus
  stem/shrink/recipe-costing tracker for the shop, adapting the pjs ordering
  pattern. Phase 3, productize the Phase 2 tool as a subscription app for other
  shops ONLY if DeVine's uses it daily and other shops turn up wanting to pay
  for it. The full-POS question (payments hardware, wire services) is
  deliberately deferred, not declined.
- **Order intake design**: prices come from the catalog on the server, never
  from the browser. An off-list delivery zip warns and still submits; the ticket
  carries a flag line ("a near miss is a phone call, not a wall"). A failed send
  is told to the customer with the phone number and a prefilled mailto, never
  swallowed: an order that reaches only a log is a customer waiting for flowers
  nobody is making.
- **No delivery fee, minimum, or cutoff is invented anywhere.** Their site
  publishes none of the three. Checkout says the subtotal is settled on the
  confirm call. All three are questions for the owner.
- **The quote builder built 2026-08-21, same day, on a PROVISIONAL model** at
  `/workroom/quotes`: wedding and funeral templates as separate models (her
  distinction), per-stem flower pricing prefilled from purchase history,
  flowers × markup (default ×3) + labor % (default 25%) + hardgoods +
  delivery/setup, 50% wedding deposit from their published process, a
  wholesale buy list, and a client print view that carries no stem counts or
  markup and only published policies. Everything about the model is a dial,
  and the whole thing is a stand-in to be rewritten from her real wedding
  spreadsheet and funeral worksheet after the meeting. A quote-validity line
  was deliberately NOT printed; she has to supply one if she has one.
- **Phase 2 built 2026-08-21, before the meeting, as demo material**: the
  workroom at `/workroom` (order board; phone orders written up at the
  counter, web orders landing by themselves) and `/workroom/stems` (purchases,
  shrink with reasons, recipes, week report). Decisions that should survive:
  orders bucket on the REQUESTED date, not the order's age; a phone order is
  born "confirmed" because the shop is already talking to the customer; a web
  order reaches the board only if its email actually sent; and the tracker
  never prints a dollar figure it was not given. Unknown costs and missing
  recipes say so. Storage is the pjs two-backend pattern (Neon Postgres via
  Vercel, in-memory fallback with a visible warning). The gate is a PIN
  (shop phone's last four until WORKROOM_PIN is set), a gate not a vault:
  nothing behind it moves money.

- **She rings counter sales on Square, on the basic (free) plan** (owner,
  by text, relayed 2026-08-31). The free plan is fully sufficient for
  everything built here: Square does not gate API access (OAuth, catalog,
  webhooks, Payments API) by plan, and Payments API processing is
  2.9% + 30c on every plan. The 3.3% rate that would apply to Square's
  own hosted checkout on the free plan never applies, because our checkout
  is our own. No upgrade to recommend, ever, unless she wants Square's own
  software features.
- **Square OAuth + platform fee plumbing built 2026-08-31**: the register
  link's production path. A Glazed-owned Square developer app
  (SQUARE_APP_ID/SECRET; account kevin@glazedweb.com) that HER account
  authorizes at /api/square/connect, grant stored in Neon (square_oauth
  table), lazy 30-day token refresh, sandbox env-token path unchanged.
  All scopes requested at connect time including
  PAYMENTS_WRITE_ADDITIONAL_RECIPIENTS, so turning on online card payments
  later (with the 99c app fee riding to the Glazed account) is a deploy,
  not a reconnect. lib/square/payments.ts holds the dormant payment helper
  and the fee mechanics; nothing calls it yet, by phase-plan design. The
  99c fee must be named in her agreement before cards go live: disclosed
  and boring beats discovered.
- **The whole sandbox loop was VERIFIED end to end 2026-08-31**, Kevin
  driving the dashboards: OAuth connect (grant stored in Neon), webhook
  subscription (payment.created + payment.updated, signature key live),
  and a $20 virtual-terminal test charge that landed as a square_sales
  row three seconds after it was rung. Two traps recorded for the next
  person: the Application Secret is on the app's OAuth page (the
  Credentials page offers an Access Token in the same slot, and pasting
  that 401s the token exchange after a clean-looking Allow), and every
  Vercel env-var save needs a redeploy after it before the runtime sees
  it. The developer app is named "devine", one app per client. Later the
  same day the catalog push went 57-for-57 into the sandbox register
  (zero strays) and an itemized sale (invoice route; the sandbox web
  dashboard has no register app, so its "Charge card" only does custom
  amounts) came back through the webhook with its SKU mapped to
  slug "wing-and-a-prayer": every pipe is now exercised, including the
  one that lets counter sales decrement stems. Production flip remains
  gated on her signing: her one technical step is a single Allow click
  on her own Square login.
- **The letter was revised 2026-08-22** to match the built reality: checkout
  described in the present tense (payment on the confirming call now, Stripe
  as the option later, matching her no-card-processing operation), a new
  section four for the workroom with its stand-ins declared, and the cost
  section carrying the comparison sourced to her own number: $230 a month
  against our $150, $960 a year less after the build year, $11,000 against
  $13,800 over five, ownership against receipts. **A pricing call is baked
  in: the workroom is written as included in the $150 monthly.** Kevin can
  veto with one edit; it stands as a plain product decision about what the
  monthly buys, nothing more (see Retired for the framing that was cut).

- **She said YES at the meeting (Kevin, 2026-08-31), and the paper went up
  the same day**: /agreement on the pitch host is a clickwrap acceptance of
  the Client Agreement (v1.0 when written, v1.1 since 2026-09-02; incorporated by reference, never restated)
  plus her Exhibit A. Terms: $2,000 build with $1,000 on acceptance and
  balance at launch, $150 monthly including store and workroom, 2 hours of
  edits a month, $125/hour beyond scope quoted in advance, timeline agreed
  in writing later. Deal facts live in devine `src/lib/agreement.ts`; the
  letter repeats them in prose and is named there as the surface that
  cannot read the constant. Acceptance record: email to AGREEMENT_TO
  (default kevin@glazedweb.com) is THE record, DB row the duplicate.
- **The letter's fee promise was corrected before she signs** (Kevin's
  ruling, same day): the old Stripe take-nothing-on-top bullet now says
  cards run on her own Square account and names the 99c customer-paid
  service fee, written as first-pass prose with no correction framing.
  A session's suggestion that Kevin owed her a heads-up text about the
  change was RETIRED by Kevin the same day: she barely read the original
  letter, the current letter and the agreement both name the fee plainly,
  and that is the disclosure. Do not resurrect the heads-up obligation.

- **The seasonal engine, built 2026-08-31 from the owner's own observation**
  (relayed by Kevin: the change of seasons is a huge part of her sales). The
  demo turns with the calendar on its own: four premade seasons as the base
  (accent token, hero copy, featured six) and six flower holidays highlighted
  as each approaches, every date computed rather than stored, rendered per
  request in the shop's timezone. Holiday bands state the day and its date and
  link into her catalog, and deliberately carry no cutoffs or availability
  claims, because she has published none. Seasonal copy and picks are Glazed's,
  on the README checklist for her veto; spring, summer and winter each lean on
  three photographed plants until the remaining product photos land. The footer
  preview row (cookie via `/api/season`) is the demo move for the meeting:
  flip her site through the whole year across the table.

- **The register/board seam, verified in code 2026-09-01**: a Square ring
  never creates a board order (createOrder is called only by web checkout
  and the phone write-up), and money is never double-counted (Square is
  the only money ledger; board subtotals are worksheet numbers). But STEM
  consumption counts both board orders marked made/done AND recipe-mapped
  Square sales with no linkage, so an arrangement written on the board and
  ALSO rung by its product tile decrements stems twice. The counter rule
  that resolves it, part of her training: product tile = leaving the store
  now; custom amount = the work is on the board. Custom-amount rings carry
  no line items and cannot decrement, and the inventory page counts them
  visibly. SUPERSEDED same day by Kevin's ruling to close the seam now:
  board orders settle their own money in the workroom (PayControls on each
  order card: Take card via the Web Payments SDK, or Record cash), creating
  a real Square order + payment in her account with reference_id set, so
  the webhook links the sale, marks the order paid, and inventory counts
  stems exactly once. Researched first: unpaid API orders collected at the
  POS are explicitly unsupported (Square staff, dev forum 2026-08-18), so
  the register-side version was never viable. The DV-number-in-the-note
  match survives as the fallback recognizer. FEE SCOPE also widened by
  Kevin 2026-09-01: ALL remote card payments carry the 99c customer-paid
  fee (keyed phone orders now, online checkout later); cash and in-person
  register sales never do. Agreement page, exhibit text, and letter all
  updated BEFORE she accepts.

- **Customer autofill on the phone-order form, built 2026-09-01 on Kevin's
  ask** (a weekly caller must not become 52 retypings): the customer base
  IS the order history. Typing two letters of name or three digits of
  phone offers matching customers; one tap fills WHO and WHERE (name,
  phone, fulfillment, address) from their latest order. Kevin's same-day
  refinement, do not resurrect: NOT the lines and NOT the occasion; what
  they are ordering and why is each call's own business, and a prefilled
  Sympathy on a birthday order is the kind of wrong that ships. No
  separate customer table: nothing to maintain, nothing to drift.

- **Workroom payments verified end to end in sandbox 2026-09-01**, Kevin
  driving: three card charges through the order-card SDK pane (each
  itemized in Square with the customer-paid $0.99 line and linked back by
  workroomOrderId) and one cash recording (no fee, linked). The fee is
  named "Order fee" everywhere as of the same day (Kevin's palatability
  ask; concrete labels tolerate best, and the pre-rename sale correctly
  keeps its historical "Service fee" line). Board polish from the same
  test pass: receipt-style fee rows instead of a nagging sentence, phone
  link beside the customer's name, paid badge trimmed, done-but-unpaid
  living in its own "Out the door, not paid" section that never ages off.
  SDK trap recorded: the script lives on web.squarecdn.com (squareup.com
  does not resolve).

- **"This week" analytics screen built 2026-09-01 on Kevin's ruling not to
  wait**: /workroom/week narrates what the ledgers add up to, the
  florist-native numbers Square cannot compute (money split
  counter/board/by-hand with linked payments summed once; owed-right-now;
  order mix, occasions, returning share, median lead time; stems
  bought/tossed/made with shrink percent and reasons). Every section names
  which ledger feeds it; unknowables counted, never guessed. Born from his
  critique of stems-and-shrink ("you put the info in there, so what?");
  the stems page now states where its data goes, right at the top. Also
  from the same pass: focus rings turn inward inside scroll regions (the
  clipped-ring catch), and the fee's paid badge trimmed. SUPERSEDED the
  same day by the dashboard below; /workroom/week now redirects.
- **The dashboard, built 2026-09-01 on Kevin's second critique of the week
  screen** (right numbers, wrong shape: too wordy, one fixed window, hidden
  behind a tab): the workroom's front door at /workroom is now a dashboard
  and the order board moved to /workroom/orders. Shape researched against
  Square/Stripe/Toast/Shopify and NN/g and Few before building: one range
  control (Day / Week / Month / Year with steppers), a four-tile stat row
  in Square's own vocabulary, ONE chart, best sellers as a list, zero
  sentences on the face (provenance lives in one closed details block).
  Comparisons are like-for-like or they lie: a Tuesday compares to LAST
  Tuesday (weekday rhythm), a partial window to the same elapsed point of
  the prior one, and the one caption under the control names the basis.
  Register money comes from /api/workroom/summary, which asks Square's
  Payments API directly when the link is live (so Month/Year show her
  real pre-webhook register history) and falls back to the stored webhook
  rows, the response naming which ledger answered. Windows and bucket
  edges are computed on the counter device's own calendar and passed as
  epoch ms, because serverless runs in UTC and "today" means today in
  Marshall. Orders/stems APIs take a days param (max 400). Traps caught
  in verification: stale summary buckets against a new window's labels
  crashed the year view (buckets now sliced to the window); a 1-2-5 cent
  axis printed "$0/$1/$1" on a quiet day (tick ladder is now whole-dollar
  10/20/50 with clean halves); auto-fill left a phantom fifth column
  (auto-fit). Square-live pull is code-verified against a stub only;
  exercising it against the sandbox register is owed.
  SAME-DAY REVISIONS (Kevin, 2026-09-01): the board took the front door
  BACK within hours (orders at /workroom, dashboard second tab at
  /workroom/dashboard; both retired addresses redirect because counter
  tabs remember; do not re-litigate which screen leads). And the fee
  total was ordered OFF the dashboard face ("quit doing that"): the
  order fee is the customer's line item, never a shop metric; no fee
  totals on any shop-facing screen, ever, unless he asks.
- **Eight-angle review of the dashboard, same day, findings fixed and
  committed** (devine ba1db0a): unchecked r.ok rendering error bodies as
  $0 days; a dead null-guard in the summary route (Number(null) is 0)
  that would have walked her whole Square history on a missing param;
  ASC+LIMIT truncation in the store dropping the NEWEST rows at the cap
  (now oldest-first inside the LIMIT); stale summaries keyed to their
  window and rendered dimmed with a failure line instead of as truth;
  midnight rollover as a real state change; Year range exempt from the
  90s summary poll (it re-walked a year of Square pages per tick); the
  returning scan rebuilt on prebuilt identity maps; phoneKey shared via
  ui.tsx. Known-accepted: two DST quirks (the elapsed comparison cut is
  off by an hour on the two changeover days; the fall-back 1a bucket
  covers both 1 o'clock hours), documented in makeWindow's header. Open
  follow-up, spawned as a session task: stem costing/consumption math is
  triplicated across Dashboard, Stems, and Inventory with diverging
  windows and can disagree on the same week's Tossed dollars; extract
  one shared derivation module. CLOSED the same day (devine b7c417d):
  lib/workroom/derive.ts holds the one copy of cost-per-stem, shrink
  pricing, consumption, the Monday anchor, the sale instant, and the
  date formatter, with the policies stated once (blended costing over
  the whole loaded history, same HISTORY_DAYS everywhere, sales
  windowed by instant, never a sliced ISO string). Stems now loads the
  full history (week picker reaches a year); Inventory stops dropping
  blank-paidAt sales; its windowed Cost/stem column stays deliberately
  different, with the why beside it. One seeded dataset reconciled by
  hand across all three screens; auditors clean.
- **The recipes section gets a read view, 2026-09-01, on Kevin's
  "feels half done"** (devine 4b24f2a): he was right and it was not an
  industry gap; the section was an editor with no reader (the only way
  to see a recipe was picking its product in a dropdown marked with a
  bare dot). Written recipes now list first (product, parts, stem cost
  against price, margin, Edit into the form); the empty state teaches
  the concept with one concrete example sentence; the picker offers
  only recipe-eligible designs, split Needs-a-recipe / Already-written
  in words. Pattern worth keeping: every workroom data type needs its
  read view before its editor feels finished.
- **Recipes reference the stem list; only facts create names (Kevin's
  question, 2026-09-01; devine ad66cda)**: the recipe form accepted any
  typed variety and the route REGISTERED strangers onto the master list
  rather than refuse (retired rule, recorded as a retraction in the
  route). Now ledger facts (purchases) still auto-register, but a
  recipe's unknown variety is refused by name, flagged while typing,
  with a one-tap Add-it for a deliberate new name. normalizeVariety
  lives in derive.ts (client-safe), store re-exports. Her price list
  proved the stakes: it says "rose" SINGULAR, so a typed "roses" would
  have silently forked the namespace under the old rule.
- **Stems and Inventory merged into one Stems tab, 2026-09-01, on
  Kevin's header-crowding call and the stems improvement pass** (devine
  81b0686): one job, one tab; /workroom/inventory redirects. New on the
  merged page: recipe coverage with a worth-writing-first list (biggest
  sellers without a recipe, register sales counted, one tap loads the
  form; gift items excluded from the denominator); a Shrink column and
  a "Dying in the cooler" line naming the worst varieties with their
  dominant reason (the number that changes the Tuesday order); a Toss
  button on every cooler row so a cleanout is logged from the row, not
  a form; and the week's margins table now counts item-rung register
  sales beside board lines (it was board-only while the cooler
  decremented for both). The week report's Order revenue figure was
  cut: the Dashboard owns money. IA DIRECTION, agreed with Kevin: the
  workroom header goes Orders / Dashboard / Stems / Weekly order /
  Plants / Quotes; nothing runs "through" the dashboard (it stays the
  read-only glance layer); Weekly order + Plants are the natural next
  merge candidates (the buying pair) when he asks. Trap for the next
  person: sr-only spans are position:absolute, and inside a scroll
  wrapper with no positioned ancestor one escaped the clip and
  stretched the document to 688px at 390; scroll wrappers holding
  sr-only content need position:relative.
- **Plants folded into Weekly order, same day** (devine 3e23ad2): same
  weekly buying motion, one page; /workroom/plants redirects; header is
  five tabs (Orders / Dashboard / Stems / Weekly order / Quotes). The
  lede answers the question Kevin asked out loud: the page is the
  prebook and the receiving log, and it TRANSMITS NOTHING; she orders
  with her rep the way she always has. PlantsSection is a section, not
  a page: the host screen owns the gate and the memory warning.
- **Stems wordiness and logic pass, same day, on Kevin's read** ("a
  little complicated, too wordy"; devine 7f19d32): prose counted down
  to data-plus-one-sentence throughout; the stem-list copy switched
  from third person (hers to fill) to second (workroom copy talks TO
  the shop); recipeCost() is the one costing rule for the week figure
  and the margins table; the 115-variety master list collapsed behind
  a details disclosure. Seeded numbers verified identical before and
  after the refactor. Kevin then cut the trimmed lede TOO (devine
  a4d1181): workroom screens do not introduce themselves; the sections
  are the explanation, and copy about the page is what glaze.md already
  says to cut. Do not re-add ledes to workroom screens; the one
  exception is a lede that states a non-obvious operational fact (the
  Weekly order page's transmits-nothing line stays).
- **The quotes pass and the search redesign, 2026-09-01** (devine
  2511593), the same critique cycle the other screens got. Fixed: a
  server/client markup disagreement (cleared field stored as x3, priced
  on screen as x1, so the same quote totaled differently after reload);
  the funeral pad's board button sticking on Sending when every piece
  was unnamed; the delivery deadline now uses the earlier of viewing
  and service; both builders fetch one quote by ?id= instead of the
  whole table; the stem-price prefill uses derive.ts's blended average
  (a fourth copy of the costing math, killed). Added: the wedding
  builder's own "Put it on the board" mirroring the funeral pad, since
  the board keeps far-future open orders by design. The list shows
  funerals as "Service for [deceased]"; the invented --gold token died.
  SEARCH: Kevin's report ("still not sure it works") was right in half:
  hits on finished orders sat behind the collapsed pile while the page
  said nothing matches, and only 60 days were loaded. Typing now flips
  the board into one flat results view (count said out loud, finished
  matches open, query widened to the full HISTORY_DAYS, Clear button);
  clearing restores the board. The wedding pricing model itself stays
  PROVISIONAL, untouched, still awaiting her spreadsheet.
  2026-09-01, Kevin supplying the workroom PIN**: the deployed dashboard
  at /workroom/dashboard answered every range from Square's sandbox
  Payments API directly (response source:"square", truncated:false),
  showing the real test charges: Week $736.80 across 10 rings ($120.95
  Monday Aug 31 + $615.85 Tuesday Sep 1, cash $150), Day and Month
  agreeing with their slices, Year the full $737, buckets summing
  exactly to totals, weekday-aligned comparison captions correct, zero
  console errors. The owed sandbox exercise is paid; production flip to
  her real register remains gated on her Allow click, as before.

- **Online card checkout built 2026-09-01, behind the CHECKOUT_CARDS env
  switch, PICKUP ONLY**: the storefront half of the proven payment rails.
  Pay-now-by-card at checkout shows the Order fee as its own row, charges
  through her Square with the board id as reference, and the ticket lands
  born confirmed and already wearing the paid badge. Pickup-only because
  the delivery fee is still her unanswered question and a charged total a
  fee might change would be the checkout lying; deliveries keep pay-on-
  call and say so. Switch off = byte-for-byte the phase-1 flow. The
  Exhibit A line "when both parties agree in writing" is satisfied by
  Kevin flipping the switch after that writing exists. Sandbox test of
  the full customer flow still pending (needs CHECKOUT_CARDS=on in
  Vercel + a redeploy).
- **The inventory pass, 2026-09-01, on Kevin's read of the merged Stems
  page** ("I really don't understand the flow"; the master list "is what
  everything is built on, and it's at the bottom"). Rulings, all his:
  the tab is INVENTORY (/workroom/inventory hosts it, /workroom/stems
  redirects); the page reads top to bottom in dependency order as
  collapsible blocks (Stem library, Log a buy / Log a toss, In the
  cooler, Recipes low and closed, Recent entries); the master list is
  the STEM LIBRARY and NOTHING creates a name implicitly anywhere (the
  stems POST, the weekly-order receive and every variety field refuse an
  unknown name and offer one tap to add it; receive refuses BEFORE
  writing any purchase); "Paid, total" is now "Invoice total" with the
  average paid so far offered as a one-tap fill, never a silent
  estimate; the week table left the page for the Dashboard, which
  gained a "Stems in what sold" tile and a per-product margins table
  keyed by slug (three products share a name); every dashboard delta
  chip now carries its basis ("100 last week", "0 last Tuesday")
  because "was 0" said nothing; and the "No database is connected"
  flash on the dashboard was a real bug (every screen started its
  backend state at "memory" for the half second before the first fetch;
  now null, and the warning waits for the server to say). Third-person
  "her" copy retired from the seed buttons ("Load the price lists",
  "Load the par sheet"): workroom copy talks TO the shop. Trap: two
  sessions took this critique at once and both edited the tree; check
  git status before assuming an uncommitted change is yours.
- **Adding a variety is a considered moment, 2026-09-01, on Kevin's
  follow-up** ("I click add and it just goes away; shouldn't adding be
  more of a process?"; devine 2c67878). Both halves of his worry were
  right: the one-tap add would enshrine the typo the gate existed to
  catch, and a correct add left a bare library row with no feedback.
  VarietyGate (ui.tsx) now sits under every variety field, one
  component for the buy form, the toss form, recipe parts and
  weekly-order lines: it offers the CLOSEST existing names first
  ("rosse" suggests "rose", "peonis" suggests "peony"; her lists use
  the singular, which is exactly the fork this catches), and behind
  the suggestions Add opens a small deliberate form (the name shown
  again for a second look, kind, optional sell price and
  stems-per-bunch) that ends with a visible "Added" line saying where
  the blanks can be filled. The weekly-order add-them-all batch button
  died with the same catch: the reflexive click at scale.
- **A wedding inquiry announces itself, 2026-09-01, on Kevin's question**
  ("how would someone know we got anything without clicking and checking
  frequently?"; devine defcf8a). Two channels, layered: the inquiry
  email to the shop was already the record (INQUIRY_TO overrides it to
  a Glazed inbox during the build; UNSET AT LAUNCH, on the checklist),
  and now the workroom chrome wears a count on the Quotes tab for
  web-seeded quotes nobody has opened (source: "web" + seenAt on the
  Quote type; new /api/workroom/badges route). The row is tagged "New,
  from the website" on first view; opening the list marks seen.
  Shop-made quotes never badge. The badges GET answers zeros when
  locked instead of 401ing, so the chrome polls from the gate without
  console spray (the pjs lesson). Verified end to end against a live
  SMTP sink on a production build.
- **Costing is by LOT, oldest first; the blended average is RETIRED
  (Kevin, 2026-09-01).** His example killed the average: week 1 buys 15
  roses at A and sells 14; week 2 buys 15 at B, sells 1, tosses 15. The
  average priced the toss at the midpoint though 14 of those stems were
  week-2 roses at B, and one holiday buy would have repriced a year of
  tosses. Now every buy is a lot at its invoice price; tosses and made
  arrangements draw from the oldest lot with stems left and cost what
  they drew; stems no lot can cover are UNPRICED and counted, never
  guessed. lotCosting() in devine derive.ts is the one walk, read by
  the Dashboard (tossed dollars, stems in what sold, margins by ticket)
  and the Inventory page (cost of what is on hand, recipe book, oldest
  lot age per row). Quote prefills and the buy form one-tap use the
  LAST invoice price, not an average. Kevin also named the cost field
  for what it is: "what you paid the wholesaler for that buy, off the
  invoice" is the P&L input; the label says so now. If a session finds
  "blended average" stated as policy anywhere, that text is stale.
- **The order sheet reads the cooler before it asks for a quantity
  (Kevin, 2026-09-01).** He asked whether Weekly order and Inventory
  were redundant; the answer on file is no (purchasing motion vs stock
  ledger, bridged by receive), and the agreed connector is two quiet
  read-only columns in the order lines table, between Variety and Qty:
  On hand (the same FIFO lot walk Inventory runs) and Last wk (stems
  used and tossed over the last COMPLETE Mon-Sun week, the dashboard's
  consumption rule). The ledger fetches only when the composer opens
  and refetches each open. Deliberately absent, per his "don't make it
  clunky" note: no banners, no per-row stat sentences, no auto-filled
  quantities; the number typed stays a decision. Cross-checked on a
  seeded production build: both tabs read 68/35 on hand from the same
  facts. Same commit fixes this table's scroll wrapper missing
  position:relative (the sr-only absolute-child escape, second
  sighting; 503px of sideways page at 390). Kevin also said the
  workroom is starting to "'feel' ugly and against our glazedweb style
  standards... needs a glaze": a dedicated whole-workroom polish pass
  is WANTED and should be proposed as its own piece of work, not
  smuggled into feature commits.
- **The workroom glaze pass ran 2026-09-01 (Kevin: "run the glaze
  polish pass"), screenshot-first.** Method for the next pass: seed a
  realistic week through the APIs on the memory backend, render every
  screen at 390 and 1440, LOOK, fix, re-render, and measure claims with
  small harnesses (the nav fix shipped with a row-count check, not an
  eyeball). What it settled: workroom h1s are TOOL SCALE, one clamp(30,
  4.6vw, 46px) rule in the workroom layout, deliberately smaller than
  the shop's display serif - the counter screen does not spend a third
  of a phone on a word the tab bar already says. Five tabs must hold
  one row at 390 and wrap balanced (3+2) at 320; a lone orphaned tab on
  row two reads as a mistake. SVG charts never combine width:100% with
  a fixed height (letterboxes on phones); measure the container and
  draw at that width. Inventory/editor section heads: 22px on pages, 20
  reserved for the two-column quote editors' internal heads. Paired
  start buttons ride .btnrow for the under-480 pill conversion. The
  library summary says "with a shop price", never bare "priced", beside
  a wholesale-cost column. Verified: both auditors zero across all five
  routes at 320/390/768/1440; deployed at 319eaa0.
- **The workroom debug pass ran 2026-09-02 (Kevin: "make sure the small
  things work and have endpoints").** Every fetch in the workroom is
  statically matched to an exported route method; 27 API edge cases are
  scripted (scratch api-edge-tests.ps1 pattern: unauthed 401s, badges
  answering zeros while locked, refusals naming their problem, receive
  writing nothing when refused, pickup-cannot-go-out, double-pay 409,
  variety deletion with ledger history surviving); every UI flow was
  click-driven on the production build with network and console
  watched. Two real faults found and fixed at 3269d65: the funeral pad
  lacked Delete this quote (wedding builder had it; abandoned funeral
  quotes were immortal), and the weekly-order receive confirmation
  unmounted the frame it was set (status line lived inside the
  open-composer block; it now renders outside and survives the close).
  Deliberate non-gates, checked and kept: quote flower names are NOT
  gated to the stem library (special-ordered event stems never touch
  the cooler ledger; the datalist suggests, nothing refuses). Verified
  behaviors worth not re-deriving: Record cash and Take card both ring
  through Square and 503 with a plain sentence when it is not
  connected (manual "Paid another way" works regardless); legacy
  /workroom/stems, /week and /plants 308 to their merged tabs. Flow
  test trap for next time: a Playwright dialog auto-accept plus a loose
  "first Remove button" locator DELETED a library variety mid-run, and
  tr locators match invisible rows inside collapsed details blocks;
  assert on accessible names, and remember refusal messages can be the
  PASS condition.
- **The funeral-pad counter walkthrough (Kevin, 2026-09-02), shipped at
  ad663e8.** Rulings it produced: menu price chips wear their state
  (green + count) with a minus beside a selected chip that decrements
  before it removes; the chip tap always ADDS because paired sprays
  are real - never a destructive toggle. Build arithmetic (per-piece
  flower budgets, markup, labor) is NOT shown in the family-facing
  moment: it lives in a closed "For the workroom" drawer in the rail;
  Kevin's test is "is that something the employee really needs to
  know?" while a family watches. Ribbon means the printed sash across
  a piece; the panel says so in one line because Kevin himself did not
  know. A funeral order carries NO card message; ribbon and who-from
  ride the order line the maker builds from (the old mapping printed
  "card message: daughter" on the board). Printouts are family-clean:
  the workroom layout hides ALL chrome in @media print (this fixed the
  wedding builder too - the chrome lives outside each pad's own
  print-hidden wrapper, so any new print surface gets this free), and
  printed documents write dates long-form via ui.longDate. OPEN
  QUESTION Kevin raised, not yet built: should the Dashboard (and the
  workroom-math drawers) sit behind an owner-tier PIN so not every
  employee sees money and margins? Needs his call on the PIN scheme
  (a second WORKROOM_OWNER_PIN env is the natural shape).
- **The owner tier shipped 2026-09-02 (91f4dde), Kevin's ruling.** Two
  PINs, one login field: WORKROOM_OWNER_PIN (set by Kevin in Vercel)
  beside WORKROOM_PIN; the cookie holds whichever was typed and the
  auth helpers grade it per request. The owner cookie opens every
  staff door (never two sign-ins). Owner-only: the whole Dashboard
  (staff meets a one-field gate that says why, and a staff PIN typed
  there is told it is the staff PIN; the summary API 403s a staff
  cookie so takings are gated at the DATA), and the funeral pad's
  For-the-workroom drawer (does not render for staff). DELIBERATE:
  the wedding builder's markup/labor inputs stay open to staff - they
  are the composing tool, not a report. Unset owner env in production
  = owner tier closed to everyone (the closed-door rule). Dev fallback
  0831; the local devine-alt launch entry carries a TEST owner pin
  (4646), never the real one. Ribbon wording confirmed free-text (the
  presets only fill the box) and the hint now says "type anything the
  family wants."
- **Photo drop status, checked 2026-09-02 against the production
  ledger: 31 of 34 needed photos submitted.** The three missing are
  all wedding classics: classic-boutonniere, classic-wrist-corsage,
  classic-bridesmaid-bouquet. The ledger row writes only AFTER a
  successful send, so all 31 provably reached kevin@glazedweb.com
  (subject "Photo: <name> (<slug>)", one JPEG attached each). Next
  step is Kevin's: pull the attachments, run the product pipeline
  into public/img/product/ + the manifest, and /photos empties
  itself on deploy.
- **The owner's Friday agenda (relayed 2026-09-02), two NEW scope
  items not yet discussed or priced:** (1) staff CLOCK IN/OUT in the
  software - note the synergy: per-employee sign-in codes could give
  time-clock AND replace the shared staff PIN, folding neatly into
  the two-tier auth just built; (2) the shop's ORDER PAPER and
  DELIVERY TICKETS - what the girls hand the driver and staple to
  orders today. The workroom's print isolation (chrome hidden in
  @media print, family-clean documents) is the foundation a printed
  delivery ticket would build on. Gather the real paper Friday
  before designing anything; do not scope from imagination.

- **Katy's text drop, 2026-09-02 (screenshots relayed by Kevin): most
  of the remaining owner facts, transcribed here so no one re-reads
  photos of a phone.**
  - FUNERAL RANGES (hers, applied to FUNERAL_MENU at once): funeral
    vases $75-$250ish; easels and casket sprays $150-$550; urn
    surrounds $125-$350 usually. Rows she did not name keep industry
    stand-ins. "Pedestal arrangement" renamed "Funeral vase" - her
    own word for the piece.
  - ORDER MINIMUMS $45 Marshall / $55 outside - independently matches
    the fee sheet confirmed 2026-09-01; a fact confirmed twice.
  - SAME-DAY: "It's rare we don't accept an order for same day."
    There is NO fixed cutoff; site.ts cutoff null is the answer, not
    a gap. Also: "We do not accept from 3rd parties or order takers"
    (the no-wire-services stance, restated).
  - TEAM & RESPONSIBILITIES (her printed chart, for the bio pass):
    Katy - owner: accounting/payroll/admin, marketing strategy, new
    business development. Shawna Wilcox - Grower & Floral Artist:
    designer, delivery, foraging expert. Gayle Scantlen - Floral
    Artist: designer, silk & dried expert. Lacey Andrews - Plant
    Expert/Floral Artist: designer, wedding consult & quoting, tech
    lead (website, photography), social media lead, flower orders
    (HS dances co-lead, daily/weekly/holidays, special event,
    weddings), plant ordering, wedding & bereavement consult. Becky
    Moore - Certified Floral Artist/Plant Expert: designer, corporate
    account lead (FireKeepers, Eatons, St. Mary's Church, Victory
    Life Church, Woodland Church, Kempf & Lighthouse, Oaklawn
    Hospital, Schuler's), wedding & bereavement consult. Daily,
    everyone: customer service, phones, flower processing, areas
    clean, delivery (Shawna, Becky), funeral consults, cooler
    cleaning, watering. Headline roles are on the site now; SHE WANTS
    PORTRAITS RETAKEN, BIOS ADDED, AND HERSELF ADDED - that redesign
    waits for her materials.
  - HEADCOUNT: "4 not including me" = 5 with Katy, which fits Square
    Shifts Free's 5-member time-tracking cap exactly.
  - THE WEDDING SHEET EXISTS: Google Sheets "2026WeddingQuotes",
    docs.google.com/spreadsheets/d/1LsUU6zCZZiatW8BfO5bddgxtIsbJpjPUU0rpYXu3laY
    (gid 750071296), one tab per booked wedding (Jessica Knight
    1-17-26, Emily 4-25-26, Anna Wetzel 5-9-26, Lyndsey Katz 5-16-26,
    Grace 5-30-26, Abbey...). Model decoded from the screenshot:
    per-stem RETAIL prices (white/pale pink peony $13, hydrangeas
    $7-$13, italian ruscus $7, seeded eucalyptus $4.50), hardgoods
    lines (oasis $1, vases $7, ivory ribbon $5), LABOR = 2/3 of
    materials exactly (268 -> 178.67; 116 -> 77.33), x piece
    quantity, then 6% Michigan SALES TAX, plus a Pick Up line. TWO
    GAPS AGAINST OUR BUILDER, both CLOSED at d076d63: Kevin overruled
    the wait-for-access plan ("no plz rewrite w what we were given"),
    and the model was rebuilt from the screenshots and PROVEN by
    reproducing the Grace tab to the cent (grand total 4998.02, which
    only reproduces with tax on the unrounded sum). The model now:
    retail per-stem prices (prefill from the library's sellStem, not
    wholesale invoices), markup x1 for weddings, labor 66.67% of
    materials INCLUDING hardgoods, flat pieces carry no labor, 6% MI
    tax on piece money only (never delivery), tax rides the board and
    print as its own line. Old quotes keep taxPct 0 so sent totals
    never gain 6%. Funerals keep x3/25/tax-0 dials until Friday.
    Getting the real sheet is still worth it for HER stem price list
    (only 7 varieties visible in the screenshot). SAME-NIGHT DEBUG
    PASS (dca7843): the wedding-INQUIRY route had its own hardcoded
    markup 3 / labor 25 and survived the rewrite unnoticed - every
    web inquiry would have seeded the retired model with no visible
    dial. It now spreads QUOTE_DEFAULTS.wedding; proven on production
    with a live test inquiry (seeded markup 1 / labor 66.67 / tax 6,
    then deleted). Lesson for every future model change: grep for
    EVERY constructor of the type, not just the obvious route - quote
    objects are built in TWO places (quotes POST and inquiry seed).
    Also added: a wedding quote carrying markup above x1 discloses
    "includes x N markup, an older quote" in the rail instead of
    multiplying invisibly. Production still holds one 0-piece
    "WEBSITE TEST (please ignore)" wedding draft and one test-looking
    accepted funeral ("family contactname") - the shop's data, left
    for Kevin or Katy to delete, not silently cleaned.
- **The constructor audit (Kevin: "see if that bug is isolated - that
  scares me"), 2026-09-02, d7a339d: the class is CLOSED.** Method,
  reusable: every store object is minted via newId(), so grepping its
  callers enumerates every construction site; any TYPE with two or
  more constructors gets a field-by-field drift check. Results: Quote
  (2 sites - the fixed seeder bug); WorkroomOrder (3 sites, clean -
  web checkout funnels through one toWorkroomOrder helper; bonus:
  Katy's 45/55 minimums are already ENFORCED on card-paid
  deliveries); StemEvent (2 sites, ONE REAL SIBLING: the truck
  receive wrote $0-cost purchases from blank prebook prices, which
  the stems form refuses - a $0 lot silently poisons cost/stem and
  margins). Receive now refuses unpriced lines by name BEFORE
  writing; drafts still save with blanks (a prebook in progress may
  be unfinished; only the ledger write is gated). Proven: $0 receive
  = 400 + zero ledger writes; priced receive still logs. Varieties,
  quote pieces (client-minted, PUT-sanitized) and all
  single-constructor types checked clean.
  - DELIVERY TICKETS: Smurfit Westrock (John Henry) FB2200-style
    custom Teleflora POS work ticket, 8.5x14 laser, perforated:
    delivery ticket + enclosure card + enclosure envelope panel in
    one, No. 4 Baronial envelope, minimum 3000 per design. Her stock
    is custom-printed: rose-photo wash, script logo, address block.
    The workroom's angle for Friday: print the same layout on plain
    letter/legal from the board, no 3000-sheet minimum.
  - ADDRESS CONFLICT, ASK FRIDAY: her printed ticket stock says **810
    Industrial Road**; her website (and our site.ts) says **800**.
    Third-party listings also say 810. One of these is wrong on paper
    she hands to drivers. Do not change site.ts until she answers.
  - PHOTOS: her Gmail tab showed "Link for photo dump" - the 31
    uploads came through the /photos page. Kevin 2026-09-02: THE 3
    WEDDING CLASSICS ARE NOT COMING (boutonniere, wrist corsage,
    bridesmaid bouquet). Options logged, undecided: shoot them at the
    shop (bouts get made for every HS dance), or launch those three
    with the no-photo treatment. Extraction path for the 31 so Kevin
    never saves files one at a time: in Apple Mail or Outlook desktop,
    select all the "Photo:" messages and Save All Attachments in one
    action; in Gmail web, label them and pull one Takeout of the
    label, and a session extracts the attachments from the mbox.

- **THE FEE NARROWS TO THE WEBSITE (Kevin, 2026-09-04, superseding the
  2026-09-01 every-remote-card rule; shipped b0199c3, exhibit revised
  2026-09-04).** The 99c customer-paid order fee applies ONLY to
  orders placed through the website's checkout. A phone order keyed at
  the board charges exactly its lines; cash and in-person register
  sales never carried it. Mechanics: chargeBoardOrder now REQUIRES
  applyOrderFee from every caller (web checkout true, workroom pay
  false; a third caller cannot compile without deciding - the
  two-constructors lesson applied to a flag). The workroom card panel
  lost its Order fee row and only itemizes when delivery makes the
  total differ. Wording updated in the same commit everywhere the fee
  is promised: agreement scope + pricing row, acceptance page, pitch
  letter. PROVEN LIVE both ways on the sandbox: workroom Take card
  charged 7500c with feeCents 0 (PAID CARD $75.00, no fee row);
  website checkout still 7599c with feeCents 99. Board cards still
  show an Order fee receipt row on WEB orders that paid one - correct,
  it happened. Test orders left on the production board for Kevin to
  clear: two "FEE SPLIT TEST (clear me)" (one paid $75.00 no-fee, one
  unpaid), "FEE SPLIT WEB (clear me)" (paid $75.99), and 2026-09-03's
  "CARD TEST (clear me)" (paid $75.99).

- **THE REQUIREMENTS MEETING (the shop's list, relayed by Kevin
  2026-09-04). The backlog of record; work it down from here.**
  QUICK WINS SHIPPED SAME DAY (7c4ee5f): finished/canceled rows open
  to the full record; phone orders take email + address on both
  fulfillments (pickup address optional, "for their file"); same-day
  paid confirmation says "we'll handle it from here"; card-message
  field says Printed (no handwriting in the store); homepage drops
  "that morning". Recipient-on-phone-orders already existed.
  BUILDABLE NEXT, no new dependencies:
  - Manual delivery-fee adjust on phone orders (default by zip,
    editable at write-up).
  - Order EDITING after placement: lines, card message, address,
    the lot. (Today nothing is editable.)
  - Delivery time windows ("before 2pm", "between 1 and 3"), on web
    checkout and phone orders, editable after; "flex delivery" is
    their word for it.
  - Wedding deposits: quotes show deposit paid / balance owed.
  - Buyer history: look up a customer, see orders AND previous
    recipients (their current system has a previous-recipients
    section per customer).
  - Confirm email receipts send everywhere; ADD a
    delivery-confirmation email (out the door -> "it's delivered"?
    clarify trigger).
  NEEDS DESIGN OR A DECISION BEFORE BUILDING:
  - 3% card fee ON TOP of everything: every card payment carries 3%
    of the total (fee itself untaxed). ONLINE orders show ONE
    combined "convenience fee" line (3% + the 99c); all other card
    orders 3% only, no 99c. Supersedes-in-part the 09-04 fee
    narrowing (the 99c stays website-only; the 3% is new and
    everywhere cards are). Michigan surcharge rules + card-network
    caps apply; agreement wording changes again when built.
  - Address verification (Google-style "did you mean") + miles from
    store on the order: both need a geocoding API (Google Address
    Validation / Maps). PAID DEPENDENCY - the client must hear the
    cost first per glaze.md; free tiers likely cover their volume.
  - HOUSE / BUSINESS ACCOUNTS, the big one: per-customer account
    toggle + credit limit, orders charged to account, a workroom
    invoicing section (who owes what, laid out nicely), month-end
    invoice sends, stored cards (Square Cards-on-File; card data
    lives with Square, never us) for business AND personal
    customers. Bronson example: three orders in a call, one card,
    one combined charge.
  - SPLIT PAYMENTS: half card half cash, two cards, etc.
  - Wedding-page gallery/portfolio treatment (needs her real wedding
    photos; ties to the awaited full-bleed band).
  ANSWERED / INVESTIGATED:
  - "Open and close a day": that is Square's own register drawer
    (open/close cash drawer in Square POS); nothing of ours.
  - "Service for john... delete this": it is the notes block the
    funeral pad writes onto the board order ("Service for john.
    Service 12:00 pm... Deliver by...") - found verbatim on the live
    board from Katy's own test (DV-0910-P154, which also proves she
    is actively test-driving; her internal note "family is not nice"
    correctly never printed). Do NOT delete blind: the driver needs
    whose service it is. Proposal pending: render service facts as a
    labeled block on funeral orders instead of a sentence pile.
  - Online orders are card-only at launch (no pay-on-call once cards
    are live): pickup or delivery both fine, but paid online. Copy
    and flow change when the production Square flip happens.

- **THE FEE MODEL, final form (Kevin, 2026-09-04 evening; 45596b1) +
  THE DELIVERED NOTE.** Every card payment the platform takes carries
  the shop's OWN 3% card fee (site.cardFeePct, HER money); website
  orders additionally carry the 99c platform fee (Glazed's, as
  app_fee_money). Online: ONE combined "Convenience fee" line. Board:
  "Card fee (3%)". Cash: nothing. In-person register: Square's
  business, not ours. chargeBoardOrder requires cardFee {name, cents,
  appFeeCents} from every caller. payment.feeCents now stores the FULL
  customer-paid fee (web 324 on a $75 order, board 225), and board
  receipts label it by source. PROVEN LIVE both ways on the sandbox:
  board charge $77.25 (fee 225), web charge $78.24 (fee 324, 99 to the
  platform). Agreement scope + acceptance page + letter all state the
  split. DELIVERED NOTE: a delivery order marked done emails its
  customer (transition-checked, so repeat taps never re-send; proven
  against the sink, exactly one email). ANSWERS BANKED: IRIS uses
  SMARTY for verify-while-typing + distance-from-shop; our plan is the
  free US Census Bureau geocoder (no key, no vendor) for
  verify-on-entry + coordinates, haversine miles to the shop -
  autocomplete-while-typing would mean paid Smarty/Google later if she
  misses it. Cards-on-File approved by Kevin (Square vault, never our
  DB). Invoicing: Kevin leans Square Invoices if sufficient - design
  pending: workroom accumulates house-account orders, month-end one
  tap builds+sends a Square invoice; credit limits and the
  account-toggle live in OUR customer records. Test orders to clear
  keep growing: FEE MODEL TEST/WEB, FEE SPLIT TEST x2/WEB, CARD TEST,
  Delivered Note Test (local only).

## Permissions

- **Product photographs were supplied by Kevin directly** (their host captchas
  automated requests). Matched to products by original WordPress filenames, not
  by eye. 20 of 57 products photographed as of August 2026.
- No written permission for anything else yet. The proposal and demo are
  noindexed and shared by link only.

## Palette and type

The cream, ink, and green in `globals.css` are **a Glazed choice, not theirs**:
their mark is black line art and their site has no coherent palette to lift.
Marked as a placeholder in the repo README. If they have brand colors, swap the
six tokens and re-run the auditor.

## Retired

- **The "design partner" framing, retired by Kevin 2026-08-22.** Sessions had
  been describing her as a design partner whose feedback and floral-group
  reach were consideration she pays with. Kevin's ruling, near verbatim: "I
  see her as a customer. I don't want to partner with her in that way. If we
  build a better product she will tell people naturally, and if it needs work
  she will tell me what to fix." So: she is a customer who pays money and
  owns what she buys. Her feedback is customer feedback, welcome and acted
  on, never an obligation or a payment. Her floral groups are market
  information she volunteered, never a distribution channel we recruit her
  into. Do not resurrect the partner framing in letters, meeting docs, phase
  plans, or pricing rationale.
- The checkout's "switched off and says so" demo notice was replaced by real
  order intake in August 2026; that was the plan, not a retraction.

## Open

- ~~Delivery fee, order minimum~~ ANSWERED and CONFIRMED by the owner
  (she sent the numbers to Kevin, 2026-09-01; provenance in devine
  `research/delivery-fees.md`): per-zip fees $8.95 (Marshall 49068) to
  $32, minimums $45 in Marshall / $55 outside. LIVE in site.ts and wired
  through checkout the same day: known zips price delivery in both pay
  modes, card payment opens for deliveries clearing the minimum, server
  re-enforces everything from site.ts. ONE STATED ASSUMPTION awaiting her
  word: the minimum is read as FLOWERS SUBTOTAL with the fee on top (the
  stricter reading; her correction can only loosen checkout). The sheet
  also gave the owner's name as IRIS knows it: Katy DeVine. Same-day
  cutoff STILL open.
- Big-order threshold: at what order size does she want a confirmation
  call even for paid, future-dated orders? (Same-day paid orders already
  flag for a timing call.)
- Team roles and portraits: on the owner.
- 37 remaining product photographs: on the owner/Kevin.
- Whether "Classic Red Dozen" is still meant to be on sale at $75: on the owner.
- ~~How she takes card payments today~~ answered 2026-08-31: Square at the
  counter, basic plan (see Decisions). Still open: what hardware (register,
  reader, terminal) and whether anything else takes cards.
- The real wedding spreadsheet: **she has agreed to send it.** The wedding
  model and template get rewritten from it when it lands.
- **The funeral pad was built 2026-08-21 from research, not from a document**,
  and the design decisions in it are the thing to check against reality:
  price-first (funeral work is sold by naming a piece and a price, stems
  worked out later, so quote-math runs in reverse to report the flower
  budget); the family's stated budget as the frame with a live gap; the
  service as a DEADLINE (an hour before the viewing, day-before when the
  service is early) rather than a date; ribbon wording and who each piece is
  from as per-piece fields; and "put it on the board" as the last button,
  because the family is standing there. Price points are published 2026
  industry ranges, labelled as such on screen, awaiting hers.
- Funerals, corrected 2026-08-21: **there is no funeral worksheet.** Her
  words: funerals "are done on the spot... quotes in person, no spreadsheet."
  So the funeral variant's job is a counter pad, not a document pipeline:
  speed and a live total across a desk from the family, with print as a
  same-visit courtesy. The refinement ask changes from "bring the worksheet"
  to "walk us through one on-the-spot funeral quote at the meeting" - watch
  the real motion, then shape the tool to it. Likely follow-on once observed:
  a finished funeral quote becomes an order on the board in one tap, because
  the family ordering is standing right there.
- What "all over the board" means about the floral groups: in person.

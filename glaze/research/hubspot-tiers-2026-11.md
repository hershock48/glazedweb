# HubSpot by tier, and what we can bring in, 2026-11-28

**What was asked.** Kevin, 2026-11-28, during the EASE Containers pitch: Jason
DeVine pays $20 a month for HubSpot. Research exactly what HubSpot does on
every tier, then see what we can bring into what we are building, using open
source where it helps.

**How it was read.** HubSpot's own pricing table was read in a browser on
2026-11-28 and every row pulled out with a script (about 250 rows across six
product lines). Open-source projects were checked the same day through the
GitHub API for license, last push and stars, and unclear license files were
opened and read. Our own inventory comes from `glaze/catalog/apps.md` and the
EASE repo. Anything not checked that day is marked unverified.

**Limits of this note.** HubSpot changes its packaging often. The license
readings below are a plain reading of each license file, and nothing here is
legal advice.

---

## 1. The four tiers in one picture

| | Free | Starter | Professional | Enterprise |
|---|---|---|---|---|
| List price | $0 | $20 per seat a month | $1,450 a month | $4,700 a month |
| Seats | 2 users | Bought one at a time | 6 included, $45 each after | 8 included, $75 each after |
| Promo seen that day | | $7 to $10 a seat, new customers only | $1,300 a month | |
| AI credits a month | 0 | 500 | 5,000 | 10,000 |
| Customer list | 1,000 contacts, 10 custom fields | 1,000 custom fields, permissions | | |
| HubSpot's logo on emails, forms, chat, booking links | Yes | Removed | Removed | Removed |
| Support | Community only | Email and chat | | |

The jump that matters is Starter to Professional: from $20 to $1,450 a month.
Almost everything a growing shop would ask for next sits on the far side of
that jump. That gap is the opening.

Extra credits cost one cent each and unused credits do not roll over. A
Starter account that outgrows a limit is moved up to Professional. HubSpot
says it does not charge overage fees.

## 2. What each tier does, job by job

A dash means the tier does not have it.

### Selling

| Job | Free | Starter | Professional | Enterprise |
|---|---|---|---|---|
| Customer list with a record per customer | Basic | Full | Full | Full |
| Sales boards (pipelines) | One default (not in the table; unverified) | 15 | 100 | 350 |
| Email a customer from their record | HubSpot logo | Own branding | | |
| Saved email templates | 3 | 10,000 | 10,000 | 10,000 |
| Saved snippets | 3 | 5,000 | 5,000 | 5,000 |
| Booking links | 1, with logo | 1,000 | 1,000 | 1,000 |
| Calling from the record | - | 500 minutes, 1 number | 3,000 minutes | 12,000 minutes |
| Call recording to text | - | - | 750 hours | 1,500 hours |
| Timed follow-up series (sequences) | - | - | Yes | Yes |
| Automation rules | - | 50, restricted | 300 | 1,000 |
| Sales reports | - | Yes | Yes | Yes |
| Custom reports | - | - | 100 | 500 |
| Forecasting, lead scoring, playbooks | - | - | Yes | Yes |
| Goals | - | Limited | Templates | Custom |
| AI meeting notes | - | Yes | Yes | Yes |
| Deal approvals, deal splits, form routing | - | - | - | Yes |
| Phone app | Yes | Yes | Yes | Yes |

### Quotes and money

HubSpot's money tools have no Starter tier. A Starter account gets the Free
column.

| Job | Free and Starter | Professional | Enterprise |
|---|---|---|---|
| Product list | 100 products | 15 million | 15 million |
| Invoices and payment reminders | Yes | Yes | Yes |
| Payment links, subscriptions, checkout | Yes | Yes | Yes |
| QuickBooks and Xero | Yes | Yes | Yes |
| Card processing | Bring your own Stripe | HubSpot's own or Stripe | Same |
| **Quotes** | **-** | Yes | Yes |
| Quote templates, tracking, approvals | - | Yes | Yes |
| E-signature | - | 25 a month per user | 50 a month per user |
| Orders, contracts, billing portal | - | Yes | Yes |
| Automated sales tax | - | Yes | Yes |
| Quote rules, staged approvals | - | - | Yes |

Quotes moved up a tier on 2025-09-03. A Starter account opened before that
date keeps the old quote tool. A newer one has no quotes at all. We do not
know which Jason has.

### Marketing

| Job | Free | Starter | Professional | Enterprise |
|---|---|---|---|---|
| Marketing email | 2,000 a month, with logo | 5 times the contact tier, own domain | 10 times | 20 times |
| Email automation | 1 action | 10 actions | Unlimited | Unlimited |
| Saved customer groups that update themselves | 10 | 50 | 1,200 | 2,000 |
| Forms, live chat, simple chat bots | With logo | Own branding | More features | More features |
| A/B tests, smart content | - | - | Yes | Yes |
| Social posting | - | - | 50 accounts | 300 accounts |
| SEO audit, Search Console | Basic tips | Basic tips | Full | Full |
| Ad accounts connected | 3 | 3 | 500 | 500 |
| Campaign tracking | - | - | Yes | Yes |
| Revenue attribution, customer journey reports | - | - | - | Yes |
| Dashboards | 10 | 30 | 75 | 100 |

### Service

| Job | Free | Starter | Professional | Enterprise |
|---|---|---|---|---|
| Tickets | Yes | Yes | Yes | Yes |
| Help desk screen, canned replies, response-time targets | - | - | Yes | Yes |
| Help center (knowledge base) | - | - | 2,000 articles | 10,000 articles |
| Customer surveys | - | - | Yes | Yes |
| Customer health scores | - | - | 50 | 50 |
| Skill-based routing | - | - | - | Yes |

### Website and data

| Job | Free | Starter | Professional | Enterprise |
|---|---|---|---|---|
| Website and landing pages | 30 each, with logo | 30 each | 10,000 | 10,000 |
| Blog | 100 posts | 10,000 posts | 100 blogs | 100 blogs |
| Members-only pages, video hosting, podcasts | - | - | Yes | Yes |
| Several sites on one account | - | - | - | 10 domains |
| Sync with other apps | - | Yes | Yes | Yes |
| Duplicate cleanup | - | - | Yes | Yes |

### AI agents

Starter gets an agent builder, a prospecting agent and a data agent, all
metered by credits. The customer-answering agent starts at Professional.

## 3. What Jason's $20 buys, in one line

A customer list with his own branding, email from the record with saved
templates, booking links, 500 calling minutes, 50 simple automation rules,
marketing email from his own domain, sales reports and a phone app. It does
not buy quotes unless his account predates September 2025.

## 4. What we already own

From the catalog and the EASE repo. Each of these has run for a client or in
a demo.

| HubSpot job | Where we have it | State |
|---|---|---|
| Customer record with quotes, orders and notes on one timeline | `ease/demo/office.js` | Demo, browser storage only |
| Quote board: new, quoted, won, lost | `ease` demo; `anchor/app/workroom` leads queue | Anchor's is live with a database |
| Customer book with CSV import | `anchor/lib/workroom` | Live, additive and safe to rerun |
| Quote builder with a customer-facing print view | `devine/src/app/workroom` | Live |
| Pay links, statements, card payments | `anchor/lib/pay.ts`, `lib/paylink.ts`; DeVine; Stripe and Square rails | Live |
| Subscriptions with a webhook mirror | `beanumber` | Live |
| Newsletter engine with per-person links | `beanumber` | Live, sent to 205 people |
| Timed email series (drip) | `beanumber` | Live |
| Emails that retry and can be recovered | notification-outbox 1.0.0 (`glaze/catalog/notification-release.md`) | Shared component |
| Reminders on a schedule | `migas` cron reminders | Built |
| Owner sign-in | Passcode with hashed cookie (anchor), PIN (devine), emailed link (beanumber) | Live |
| Owner editing screens | Glaze Panel (`kidniche/app/admin`, `lib/panel`) | Session 1 of 3 |
| Several businesses on one install | `scooplist` | Live |
| Agreement page and contract file | `glazedweb/app/(en)/agreement`, `contracts/build-agreement.js` | Live |
| Sending domain | glazedweb.com verified in Resend | Live |
| Order-again link per customer | `ease` demo | Demo |

Nobody in HubSpot's table has the last row. Orders and reorders sit on the
customer record because the store and the customer list are one system.

## 5. Open source: three ways to use it

**Lift it.** A library under MIT, Apache or BSD goes straight into a client's
site. No obligations beyond keeping the license notice.

**Read it.** A whole product under AGPL shows how the job is done. We copy
the idea and write our own code. Pasting its code into a client site would
oblige us to publish that site's source to its users.

**Run it beside.** A whole product, unmodified, on its own server, linked
from the back office. This needs a rented server and upkeep, which the studio
does not have today (Vercel and Neon only; no Docker, Python or Go on the
studio machine as of the 2026-09-16 scan).

Some popular tools are not open source in the sense that matters to us. Their
licenses restrict offering them to clients as a hosted service: n8n
(Sustainable Use), Typebot (FSL), Invoice Ninja (Elastic), Outline (BSL),
Inngest's server (SSPL). Leave them out of anything we sell.

### Libraries we can lift today

| Job | Project | License | Last push | Notes |
|---|---|---|---|---|
| CRM screens and data shape | marmelab/atomic-crm | MIT | 2026-11-24 | React and Postgres. The closest cousin to our stack. Contacts, companies, deals, tasks, notes, tags, import and export. |
| Drag a card between columns | clauderic/dnd-kit | MIT | 2026-10-31 | The quote board moves by buttons today. |
| Email templates in code | resend/react-email | MIT | 2026-11-27 | Pairs with Resend, which we already use. |
| An email designer the owner can use | usewaypoint/email-builder-js | MIT | 2026-02-09 | Only if owners need to design their own. Quiet since February. |
| Email layout that survives Outlook | mjmlio/mjml | MIT | 2026-11-26 | |
| Quote and invoice PDFs | diegomura/react-pdf | MIT | 2026-11-28 | |
| Reading a HubSpot export | mholt/PapaParse | MIT | 2026-11-12 | CSV in, customers out. |
| Charts for reports | recharts/recharts | MIT | 2026-11-28 | |
| Jobs and schedules on Postgres | timgit/pg-boss | MIT | 2026-11-27 | Needs a worker that stays running. On Vercel, cron plus our outbox does the same job. |
| Sign-in with roles | better-auth/better-auth | MIT | 2026-11-28 | Only when a client has staff with different access. |
| Website visitor stats | umami-software/umami | MIT | 2026-11-28 | Next.js and Postgres. Fits Vercel and Neon. |
| Search ranking tracker | towfiqi/serpbear | MIT | 2026-10-30 | |
| Booking | calcom/cal.diy | MIT | 2026-11-13 | The Cal.com repo now answers under this name. A whole app; read its README before relying on it. |
| Full content editor | payloadcms/payload | MIT | 2026-11-28 | Next.js and Postgres. Only if a client outgrows Glaze Panel. |

### Whole products: read, or run beside

| Job | Project | License | Stack | Verdict |
|---|---|---|---|---|
| CRM | twentyhq/twenty | AGPL, some commercial files | TypeScript | Read. 61,000 stars and the best-designed. |
| CRM | espocrm, SuiteCRM, frappe/crm | AGPL | PHP, PHP, Vue | Skip. |
| CRM | krayin/laravel-crm | MIT | PHP | Wrong stack for us. |
| CRM plus everything | odoo/odoo | LGPL | Python | Skip. A second system beside the store is the split we are selling against. |
| Marketing automation | mautic/mautic | GPL-3 | PHP | Read. The established one; version 7 in 2026 (unverified). |
| Customer messaging on triggers | dittofeed/dittofeed | MIT | TypeScript | Read for the journey model. Heavy to run. |
| Newsletters | knadh/listmonk | AGPL | Go | Run beside if a client's list gets large. |
| Newsletters | useplunk/plunk, usesend/useSend, pentacent/keila | AGPL | | Read. |
| Live chat and shared inbox | chatwoot/chatwoot | MIT core, paid folder | Ruby | Run beside when a client asks for chat. |
| Live chat | papercups-io/papercups | MIT | Elixir | Dead since 2024-02. |
| E-signature | documenso, docuseal, OpenSign | AGPL | | Run beside if a typed-name acceptance is not enough. |
| Automation builder | activepieces/activepieces | MIT core, paid folder | TypeScript | Run beside if a client needs to draw their own rules. |
| Custom reports | metabase/metabase | AGPL, paid folder | Clojure | Run beside, reading the database read-only. |
| Help desk | zammad, freescout | AGPL | Ruby, PHP | Run beside. |
| Surveys | formbricks/formbricks | AGPL core | TypeScript | Read. |
| Social posting | gitroomhq/postiz-app | AGPL | TypeScript | Run beside. |
| Social posting | inovector/mixpost | MIT | PHP | Quiet since 2026-03. |
| Analytics and A/B tests | PostHog, growthbook | MIT core, paid folder | | Beyond what a shop needs. |
| Call transcripts | openai/whisper, Zackriya-Solutions/meetily | MIT | Python, Rust | Runs on a desktop, not on a website. |
| Calling | fonoster, livekit | MIT, Apache | | Still needs a paid phone carrier. |

## 6. The build map

Sizes: **small** is under a session, **medium** is about one, **large** is
several. Sessions here means Claude building it in the EASE codebase with a
real database.

### Matches Free and Starter

| HubSpot job | Our answer | Lift | Size |
|---|---|---|---|
| Customer list and record | Have it in demo; move to the database | atomic-crm for the shape | Medium |
| Import from HubSpot | CSV in, matched by email, safe to rerun (anchor's importer) | PapaParse | Small |
| Sales board | Have it; add drag | dnd-kit | Small |
| Send the quote | Email a page with the price, an Accept button and a pay button | react-email, react-pdf, our pay links | Medium |
| Follow-up reminders | A date on any customer or quote, a "due today" list, a morning email | migas cron, our outbox | Small |
| Email from the record | Send through Resend from his address; it is logged because we sent it | react-email | Medium |
| Replies on the record | A private forwarding address; Resend receives it and files it by sender | Resend inbound | Medium |
| Saved templates and snippets | Rows in a table | none | Small |
| Marketing email and the reorder nudge | beanumber's newsletter engine and drip, with unsubscribe | react-email | Medium |
| Saved customer groups | Saved filters: "quiet six months", "ordered white boxes" | none | Small |
| Simple automation | A short list of fixed recipes with on and off switches, no builder | cron and outbox | Medium |
| Sales reports | Six fixed reports | recharts | Small |
| Booking link | Link to the calendar tool he already uses | cal.diy later | None |
| Phone app | A home-screen icon that opens the back office | none | Small |
| Sign-in | Passcode gate from anchor | better-auth if staff are added | Small |
| Invoices, pay links, subscriptions | Stripe or Square, already on our rails | none | Have it |
| Orders and order-again on the record | Have it | none | Have it |

### Matches Professional

| HubSpot job | Our answer | Size |
|---|---|---|
| Quotes with templates and tracking | Same build as "send the quote", plus "opened" and "accepted" stamps | Included above |
| E-signature | Typed name, time and address recorded on Accept; Documenso beside if a client needs more | Small |
| Sequences | Drip that stops when the customer replies (needs replies on the record) | Medium |
| Custom reports | Metabase beside | Needs a server |
| Lead scoring, forecasting | Arithmetic on our own tables | Small |
| Help center, surveys, help desk | Run beside, only when asked | Needs a server |
| Social posting | Postiz beside | Needs a server |
| SEO audit | Our audit harness, plus serpbear | Small |
| Members-only pages | Emailed-link sign-in from beanumber | Medium |
| Automated sales tax | The EASE demo already computes state tax; a tax service for more states | Medium |

### Enterprise

Approvals, deal splits, staged quote rules, attribution and several sites on
one account. Not our market. The one piece we already own is several
businesses on one install (scooplist).

## 7. What we should say we do not replace

- **His whole inbox on the record.** Reading every email in his Gmail needs
  Google's approval for restricted access, including a paid outside security
  review (unverified this session; long-standing Google policy). The
  forwarding address covers the emails he chooses to file.
- **Calling minutes.** A phone carrier bills these by the minute. We can add
  a tap-to-call button and a "log a call" note.
- **An app-store phone app.**
- **AI agents.** The studio has no API key by rule.
- **HubSpot's 2,000 app connections** and ad audience sync.

## 8. The claim to stop making

"HubSpot cannot see his orders" is false as a flat statement. A free
connector (MakeWebBetter's, also Unific's) sends WooCommerce orders and
abandoned carts into HubSpot. The true statement: with us, orders are on the
customer record with nothing to connect and nothing to keep in sync.

"Cancel the $20" is also weak alone, because HubSpot's free tier covers a
basic customer list.

## 9. Recommended order for EASE

1. Send the quote (email, Accept, pay).
2. Follow-up reminders.
3. The reorder nudge to customers quiet for six months.
4. Import from HubSpot.
5. Email from the record, then replies on the record.

Items 1 to 3 close the gaps a one-person box business would feel in a normal
week. Items 4 and 5 make the switch itself painless.

## 10. Rulings this needs from Kevin

**Ruled 2026-11-28:** the back office is offered to every Glazed Web client
who wants it. Kevin also said "build them all", and the five items in section
9 were built into the EASE demo the same day (ease commit `11b8406`, demo
only: no email is sent, nothing is charged). `ease/demo/office.js` names no
business, so it ports by swapping the `office` block in `data.mjs`. Row in
`glaze/catalog/apps.md`.

Still open:

- What sits inside the monthly and what is an add-on. This note proposes the
  Starter column inside the monthly and the Professional column as add-ons.
  No prices are proposed here.
- Is marketing email in or out. It was left out of the EASE demo on purpose.
- Do we rent one small server for the run-beside tools, or stay off servers.

## 11. The audit of our own build, 2026-11-28

Kevin, after the first build: "how do you add a new quote? ... where are
these to-dos coming from? i feel like there are gaping holes in the logic,
ux, and ui in this product. keep researching." He was right on both counts:
a quote could only arrive through the site, and the to-do list was three
planted samples.

**How the others do it** (read 2026-11-28):

- **HubSpot** creates a task by itself in three ways: a workflow action, a
  step in a sequence, or an automation on a deal stage. The workflow and the
  queue routes are Professional tier. On Starter, tasks are typed.
- **Square** turns an accepted estimate into an invoice. Doing that
  automatically is a paid plan; by hand it is a menu item. A deposit is set
  on the invoice, never on the estimate.
- **WooCommerce** moves a paid order through Processing (paid, waiting to be
  fulfilled) to Completed, with On hold for payments that need confirming
  and Refunded after a refund.

**The three rules that came out of it**, now at the top of
`ease/demo/office.js`:

1. The to-do list is worked out from the state of things, not typed. A
   request with no price, a sent quote with no answer after three days, a
   won quote not paid, a paid order not shipped, plus reminders set by hand.
   Each line says where it came from and carries the button that settles it.
   This is the part HubSpot charges $1,450 a month for.
2. Anything the site can create, the owner can create and correct by hand.
3. Nothing is emailed on one press. A review shows the email first, and for
   a quote the price per unit.

A quote now runs new, quoted, won, paid, shipped, and paid things wait in an
Orders section until they ship. That closes the gap between "accepted" and
"done" that Square closes with its invoice and WooCommerce with Processing.

**The method worth reusing.** For each thing the product holds (customer,
quote, order, reminder, email, note), ask five questions: can the owner make
one by hand, see it, change it, remove it, and find it. Then ask what happens
next after every button. The first build failed "make one by hand" for three
of six and "what happens next" for an accepted quote.

**Holes found on 2026-11-28, all built on 2026-11-30** (ease `ff47a3f`, the
table is in `ease/README.md`): an order taken by phone, more than one item on
a quote with shipping and a deposit, refunds and cancellations, editing the
saved emails and terms, removing and merging, a reason for a lost quote,
reports, telling the owner the moment a request arrives, a question, a "no"
and a print layout on the customer's quote page, tabs so a phone shows one
screen, and people with roles.

**What open source did and did not do for the demo.** Nothing was vendored.
The demo is a static page with no build step, and the three places a library
would go (CSV reading, charts, drag and drop) are each under forty lines
there. The libraries in section 5 are for the real build.

**What is left is the real build.** The demo holds everything in one
browser, sends nothing, charges nothing and cannot enforce a role. The
product needs a database, a sign-in per person, Resend for sending and
receiving, a scheduler, and Square behind Pay and Refund. Starting points we
own: the store and gate in `anchor/lib/workroom`, the newsletter and drip in
`beanumber`, notification-outbox 1.0.0. That is a job of its own and needs
Kevin for the database and the keys.

## 12. Where it stacks up, 2026-11-30

After the eleven-hole build (ease `1d25ae4`). "Built" means built in the
demo: it works in one browser, with nothing sent, charged or saved to a
server. HubSpot is a running product. That is the biggest line in this
comparison until the real build exists.

**Ahead of HubSpot's $20 Starter plan.** These are Professional features
($1,450 a month) or things HubSpot does not do:

| Job | HubSpot has it from | Ours |
|---|---|---|
| Quotes sent as a page to accept and pay | Professional | Built: several lines, shipping, deposit, a question, a no, print |
| Seeing that a quote was opened | Professional | Built |
| An orders list: to ship, shipped, tracking | Professional | Built, with orders by hand, cancel and refund records |
| To-dos that create themselves | Professional | Built, routed to a person |
| Finding and merging duplicate customers | Professional | Built (same name or phone) |
| Orders on the customer's record | Only through a connector | Built in: the store and the list are one system |
| An order-again link per customer | Not offered | Built |
| A reorder email when a customer goes quiet | Starter, as a rule you build | Built in, with a review first |

**Level with Starter:** the customer list and record, notes and a timeline,
reminders, email from the record with saved emails, import and export,
people with roles, and reports (ours are five fixed tables; HubSpot's
custom reports start at Professional).

**Behind Starter.** HubSpot has these at $20 or free and we have none:

| Job | HubSpot | Ours |
|---|---|---|
| Newsletters and marketing email | Free: 2,000 a month | Only the reorder email |
| The whole inbox logged by itself | Free | Forward an email to file it |
| Saved groups of customers | Free 10, Starter 50 | Only "gone quiet" |
| Fields you add yourself | Free 10, Starter 1,000 | Fixed fields |
| More than one board, your own stages | Starter: 15 | One board, four stages |
| Rules you build yourself | Starter: 50 | Fixed behaviors, no builder |
| Calling, booking links, live chat | Starter | None |
| A phone app | Free | A phone-sized web page |
| Connections to other apps | About 2,000 | None |
| Tickets | Free | None |
| AI note-taker and agents | Starter | None, by our own rule |

**Update, later on 2026-11-30.** Kevin: "we need to have EVERYTHING that
the 20/mo plan has and more and do it better." Seven of the eleven rows
above were built that day (ease `8687685`, in `demo/office-more.js`):
newsletters to groups, saved groups, fields you add yourself, boards with
your own stages, rules you build, a booking page, and tickets (called
problems). Two are partly met: a call log with tap-to-call but no dialing
through the site, which needs a phone carrier, and a home-screen app rather
than an app-store one. A bill with a pay button for an unpaid order was
added too. Four rows still stand: the whole inbox logged by itself, live
chat, connections to other apps, and AI tools.

**Not attempted** (Professional and Enterprise): sequences, forecasting,
lead scoring, custom reports, e-signature, help desk, knowledge base,
surveys, social posting, SEO tools, approvals, attribution.

**The honest read.** For a business that sells from a store, quotes the big
jobs and lives on reorders, this covers what Starter is used for and adds
the part of Professional that business would want next, without the $1,430
jump. For a business that runs on outbound email, phone calls or a
marketing calendar, HubSpot Starter is the better tool and we should say so.
The next gap to close, if any, is newsletters with saved groups: we own the
engine in `beanumber`.

## Sources

- HubSpot, create tasks and task queues: https://knowledge.hubspot.com/tasks/create-tasks and https://knowledge.hubspot.com/tasks/use-task-queues
- Square, estimates: https://squareup.com/help/us/en/article/7215-create-an-estimate-online
- WooCommerce, order statuses: https://woocommerce.com/document/managing-orders/order-statuses/

- HubSpot Customer Platform pricing, read 2026-11-28: https://www.hubspot.com/pricing/suite/starter?term=monthly
- HubSpot Starter, free compared with Starter: https://www.hubspot.com/products/crm/starter
- HubSpot free tools: https://www.hubspot.com/pricing/crm
- Legacy quotes compared with Revenue Hub quotes: https://knowledge.hubspot.com/quotes/compare-legacy-quotes-and-quotes
- WooCommerce connector listing: https://ecosystem.hubspot.com/marketplace/listing/woocommerce-by-makewebbetter
- HubSpot for WooCommerce: https://woocommerce.com/document/hubspot-for-woocommerce/
- Resend receiving email: https://resend.com/docs/dashboard/receiving/introduction
- marmelab's open-source CRM benchmark, 2026: https://marmelab.com/blog/2026/01/09/open-source-crm-benchmark-2026.html
- GitHub API, 2026-11-28, for every license, push date and star count above.

/**
 * CUSTOM ORDERS, ONE PLACE EACH.
 *
 * A Custom Order is a client whose deal is not a menu flavor: their scope,
 * their numbers, and any terms the master agreement has no clause for. Each
 * one is an entry here, and /agreement/{slug} renders it: Exhibit A in plain
 * English, where things stand (build fee paid or not, monthly plan running
 * or not), the button that starts the monthly plan on glazedweb's Stripe,
 * and the clickwrap acceptance.
 *
 * The general terms are NOT restated per client. They are the glazedweb
 * Client Agreement v1.1 at /agreement, incorporated by reference the same
 * way the menu-order clickwrap does. One text, one home, no drift.
 *
 * SURFACES THAT CANNOT READ FROM HERE: the paper draft for each client in
 * the private contracts folder (build-{slug}-agreement.js) carries its own
 * copy of every number. If a number here changes, both change by hand in
 * the same commit.
 *
 * `slug` is the URL and the Stripe metadata key (metadata.client) that ties
 * a subscription back to the client, so it never changes once a plan has
 * started.
 */

export const AGREEMENT_VERSION = "glazedweb Client Agreement v1.1";
export const AGREEMENT_URL = "https://www.glazedweb.com/agreement";
export const AGREEMENT_PDF = "https://www.glazedweb.com/glazed-web-agreement-v1-1.pdf";
export const PROVIDER = "glazedweb LLC";

export const CUSTOM_ORDERS = {
  chism: {
    slug: "chism",
    client: "Chism Chicken Ranch",
    /** As registered. Confirm the form (sole proprietorship or LLC) with Derek. */
    clientLegal: "Chism Chicken Ranch",
    contactName: "Derek Chism",
    contactTitle: "Owner",
    email: "chismchickenranch@gmail.com",
    town: "Marshall, Michigan",
    domain: "www.chismchickenranch.com",
    exhibit: "Exhibit A: Chism Chicken Ranch, prepared 2026-09-03",
    /** The site was live before the agreement existed; Chism is the first client. */
    live: true,

    buildFee: 500,
    /** Kevin, 2026-09-03: the $500 is paid. */
    buildFeePaid: true,
    monthly: 50,
    /** The $150 orders carry 2 hours. One hour suits a $50 order whose
     *  recurring edit is opening the next round. Confirm. */
    editAllowance: "1 hour per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates, backups, domain renewal where we hold it, and each season’s round opened for you.",
    editExamples: "prices, the pickup window, a photo, a line of copy. Opening the next round is within it.",
    paymentsSummary: "how the reservations and deposits work",
    paymentsTitle: "reservations and deposits",
    paymentsIntro:
      "The site lets your customers reserve birds from the open round, see an estimate, and pay the reservation deposit by card on a checkout page hosted by Square. These terms apply to that flow and are part of the agreement.",

    scope: [
      "The site: home, products (broilers, roasters and free-range eggs), how it works, reserve, FAQ, about, wholesale, and contact.",
      "The reservation flow: the estimator that prices a reservation by bird size and quantity as a range (deposit now, balance by dressed weight at pickup), the reservation email to the farm before any payment, and the Square-hosted deposit checkout described in part 3.",
      "The contact form, delivered to your email.",
      "The seasonal round. Which round is open, its pickup window, the prices, the sizes and the weight ranges live in one place, and updating them for each new round is included in the monthly care.",
      "Your logo prepared for the web from your own artwork (the hen kept as supplied, the wordmark traced to vector); search, maps and link-preview setup; structured data; and the small studio credit in the footer, which on your site reads “Double Dipped by”.",
      "Redirects from the old order and QR paths to the reserve page, so printed materials keep working.",
    ],
    notIncluded:
      "photography; copywriting beyond the pages listed; your Square account, its fees and its payout schedule, which are yours (part 3); Google Business Profile ownership, which you hold and we help set up; printed materials; and a second website or store on any other platform.",

    /** Part 3 of Exhibit A: the reservation and deposit flow. Terms, not scope. */
    payments: [
      {
        lead: "Your Square account.",
        text: "You own your own account with Square, the card processor. The site creates each checkout on that account using credentials you set in the hosting project, and every deposit settles to the bank account you designate, on Square’s schedule. glazedweb holds no money, takes no fee from any payment, and is not a party to the sale of any bird. Square’s processing fees are set by Square, shown in your Square account, and are your cost. You are responsible for Square’s terms and for the tax and reporting on your own sales.",
      },
      {
        lead: "Prices, deposits and estimates are your terms.",
        text: "The deposit per bird, the price per pound, the sizes and the weight ranges shown on the site are yours, set by you and entered by us at your direction. Estimates are shown as ranges because the final price depends on dressed weight; the site says so, and the balance is settled between you and your customer at pickup. Whether a deposit is refundable, and what happens if a round comes up short, is your policy, stated on the site as you direct.",
      },
      {
        lead: "The reservation email is the record.",
        text: "Every reservation emails you before the customer pays, with the name, phone, size, quantity and the estimate shown. Square is not the order record. You keep those emails and are responsible for contacting each buyer about pickup, and for honoring or declining a reservation. Until you have a mailbox on your own domain, reservation and contact emails are sent from an address we control, with replies routed to your email.",
      },
      {
        lead: "When checkout is degraded.",
        text: "If the Square credentials are missing or Square declines the request, the site falls back to your static Square payment link and tells the customer that the total shown will not carry over. You set the credentials and keep them current, and we will help.",
      },
      {
        lead: "The records and card data.",
        text: "Reservation records, customer names and contact details, and the record of each payment are your content under Section 4(a). Card numbers are never entered on or stored by the site; the card is entered on Square’s pages. If we ever part ways we hand over the whole project under Section 4(c), and your Square account, its history and its payouts remain yours.",
      },
      {
        lead: "Availability and responsibility.",
        text: "The flow runs on Square, on the email service, and on the hosting the monthly fee covers, and Section 7 applies to it. glazedweb is not responsible for a missed pickup, a bird count, a dressed weight, or a refund, or for a reservation lost to a failed or misdirected email or payment.",
      },
    ],
  },

  truenorth: {
    slug: "truenorth",
    client: "True North Ice Cream",
    /** TODO Kevin: the legal entity as registered, and the form. */
    clientLegal: "True North Ice Cream",
    /** From his own email to his previous web person, forwarded to Kevin
     *  2026-11-09 (Vaughn Frentz, vfrentz@gmail.com). The registered entity
     *  above is still unconfirmed. */
    contactName: "Vaughn Frentz",
    contactTitle: "Owner",
    email: "truenorthicecream@gmail.com",
    town: "Marshall, Michigan",
    domain: "truenorthicecream.com",
    exhibit: "Exhibit A: True North Ice Cream, prepared 2026-09-04",
    /** Launched on truenorthicecream.com 2026-11-30, when the two DNS records
     *  in his Squarespace account were changed. */
    live: true,
    /**
     * Where the brand mark in the corner of his agreement and build pages
     * goes. He arrives at both from the proposal, and clicking the logo to
     * go back is the expectation (Kevin, 9 Sep 2026: "I am expecting it to
     * take me back to the proposal I clicked off of"). Studio home is the
     * wrong answer for a page that exists for one client. When the pitch
     * folder is deleted at launch, point this at the build page instead.
     */
    pitchUrl: "https://truenorth.glazedweb.com/",

    /** Kevin's ruling, 2026-09-04: today's published menu price. The August
     *  letter promised "straight off our public menu", and the menu moved to
     *  2000/150 on 2026-09-01, so honoring it is what keeps that sentence true. */
    buildFee: 2000,
    /** Kevin, 2026-11-09: Vaughn has paid the build fee in full, outside the
     *  card buttons, so Stripe does not know and this flag is the record.
     *  The monthly has not started and should not yet: it begins once the
     *  build is paid in full AND `live` is true, which is launch day. */
    buildFeePaid: true,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates, backups, domain renewal where we hold it, and the Scooplist flavor board account for both shops.",
    editExamples:
      "prices, hours, a photo, a line of copy, a new catering tier. Flavors are not an edit; you change those yourself in Scooplist, as often as you like.",

    scope: [
      "The site: home, a page for each shop (Marshall and Battle Creek), menu, flavors, catering, contact, about, and the pickup order page.",
      "Per shop, told separately: its own hours, address, map, live open or closed badge, its own filtered menu, and its own flavor case. Search engines are given each shop as its own listing rather than one business with two addresses.",
      "The catering inquiry form and the contact form, delivered to your email, working with or without JavaScript, and honest about it when a message cannot be sent.",
      "Your Scooplist account: the flavor library, both shops’ cases, the history of what was in the case and when, and the public board page for each shop. You change the flavors; the website follows within a minute, with no deploy and nobody to call.",
      "Online pickup orders, built and switched off until you want them. Turning them on for pay-at-the-counter is included. Letting customers pay by card on the website runs on the Square account you already ring your counter on, and is quoted separately: your card rate stays whatever you already pay Square, and the only thing added is a flat 99¢ order fee at checkout, paid by the customer and named before they pay.",
      "Search, maps, structured data and link previews set up, and a pass over your Google Business Profile including the Friday midnight typo on the Marshall listing.",
      "The small studio credit in the footer, which on your site reads “Double Dipped by”.",
    ],
    notIncluded:
      "photography; copywriting beyond the pages listed; online card processing, which runs on your own Square account at your own Square rates and is quoted separately; point of sale or in-store hardware; printed materials; and a second website on any other platform.",

    /** Part 3: the master agreement has no clause for a live data feed or for
     *  who owns the flavor library, and True North's whole deal turns on it. */
    paymentsSummary: "how the flavor feed and your data work",
    paymentsTitle: "the flavor feed and your data",
    paymentsIntro:
      "The flavor boards on your website are fed by Scooplist, the flavor board app we run, from the case you keep at the counter. These terms apply to that feed and are part of the agreement.",
    payments: [
      {
        lead: "Your flavor data is your content.",
        text: "The library, every flavor, every description and photo you add, and the record of every time a flavor went into or came out of a case are your content under Section 4(a). We do not sell it, and we do not use it for anything but running your site.",
      },
      {
        lead: "You can take it out whenever you want.",
        text: "Scooplist will hand you the whole library and every case entry ever recorded, as one file, at any time, with no request to us and no waiting. That is a button in your own account, not a favor.",
      },
      {
        lead: "The feed is an enhancement, never a dependency.",
        text: "If Scooplist is slow or unreachable, the website keeps rendering the last board it published and nothing on the page breaks. We do not promise the feed is never down. We do promise your website does not go down with it.",
      },
      {
        lead: "The account, and what happens if we part ways.",
        text: "glazedweb holds the Scooplist account for you and it is covered by the monthly fee. If either of us ends the agreement, we hand you the complete export of your flavor library and case history along with the rest of the project under Section 4(c), and the Scooplist account closes thirty days after. The export is yours to keep and to load anywhere.",
      },
      {
        lead: "Availability.",
        text: "The feed, the boards and the forms run on the same hosting and services the monthly fee covers, and Section 7 applies to them the same way it applies to the site.",
      },
    ],

    /**
     * Part 4: online ordering and the order fee. Kevin, 9 Sep 2026: "add the
     * ordering fee clause to the agreement now, because this will basically
     * all be one build out." The 99¢ had been NAMED in the scope line but
     * never made a term: nothing said whose money it is, that it is a
     * customer line item rather than a deduction, or that it applies to
     * website orders only. (A "changing the fee" item, thirty days' notice and
     * never on an order already placed, was drafted and removed the same day
     * on Kevin's instruction; the agreement is silent on fee changes, and that
     * silence is deliberate.) glaze/standards.md says
     * the fee is named in the client agreement before cards go live; this is
     * that, in the shape of Chism's Square terms and in the voice of part 3.
     * The terms apply the day ordering is switched on, so they are true
     * whether that is launch day or later.
     */
    moreTerms: [
      {
        title: "online ordering and the order fee",
        summary: "how online ordering and its fee work",
        intro:
          "The site can take pickup orders paid in advance by card, on the Square account you already ring your counter on. These terms apply to that service from the day it is switched on, whether that is launch day or later, and are part of the agreement.",
        items: [
          {
            lead: "Your Square account, your money.",
            text: "Orders placed on the website are paid through your own Square account and settle to the bank account you designate, on Square’s schedule, exactly like a sale at the register. glazedweb holds none of the money from a sale, takes no percentage of any ticket, and is not a party to the sale of anything you make. Your card processing rate is whatever Square charges you, shown in your Square account, and is your cost, unchanged by us.",
          },
          {
            lead: "The order fee.",
            text: "A flat order fee of 99¢ is added at checkout to each order placed through the website, shown as its own line and named before the customer pays. The customer pays it; it is never deducted from your proceeds. It is collected by glazedweb through our Square developer application as an application fee on that payment, and it is glazedweb’s revenue, covering the ordering service. It applies only to orders placed through the website. A phone order written up at the counter, a walk-up, and anything rung at the register carry no fee, because none of them came through the site.",
          },
          {
            lead: "Tax and reporting.",
            text: "Sales tax on website orders is calculated and collected on your Square account under your own tax settings, on the items and, where Michigan requires it, on the order fee. You remain responsible for the tax and the reporting on your own sales, as you are for every register sale; glazedweb is responsible for the tax on its own fee revenue.",
          },
          {
            lead: "What the service is, and is not.",
            text: "Pickup only, paid in advance, on the menu you publish. Turning it on for pay-at-the-counter is included in the build. Connecting your Square account for card payment is scoped with you before it is switched on; nothing takes a card until you have said so and seen it work. Whether a pickup can be changed or refunded is your policy, stated on the site as you direct, and honored by you at the counter.",
          },
          {
            lead: "Records, card data, and responsibility.",
            text: "Order records and customer contact details are your content under Section 4(a). Card numbers are never entered on or stored by the site; the card is entered on Square’s form. If we part ways, your order history is already in your Square account and stays there with the rest of the project under Section 4(c). Section 7 applies to the ordering service as it does to the site: glazedweb is not responsible for a missed pickup, a wrong order, a refund, or an order lost to a failed or declined payment.",
          },
        ],
      },
    ],

    /**
     * THE PROJECT PAGE, /build/truenorth (glaze/project-page.md). What a
     * signed client opens instead of texting "any update?": where things
     * stand, what we still need from him, what happens in what order, and
     * where his stuff is. It NEVER restates scope; scope is Exhibit A above
     * and the page links to it. Every line here is for him, not for us.
     *
     * `needs` boxes are OURS to tick, by editing `done` here, because the
     * honest state is what we have actually received, not what he believes
     * he sent. Ticking one moves the count on the page. `accepted` is hand
     * kept too: acceptance is an email record, not a database row.
     */
    project: {
      since: "2026-09-09",
      accepted: true, // Vaughn, 2026-12-01, from the acceptance email
      liveOnDomain: true,
      needs: [
        {
          id: "who",
          ask: "Your name, your title, and the business’s registered name.",
          why: "They go on the agreement. Nothing else waits on this, and everything else waits on this.",
          done: false,
        },
        {
          id: "hours",
          ask: "Confirm the hours.",
          why: "The site shows Marshall noon to 9, every day, and Battle Creek closed for the season. Tell us when Marshall’s winter hours change and when Battle Creek reopens.",
          done: false,
        },
        {
          id: "prices",
          ask: "Confirm the prices.",
          why: "Done: checked against the price board in the Marshall shop on November 11 and updated on the site.",
          done: true,
        },
        {
          id: "machines",
          ask: "Which shop runs the soft serve machine, and which runs the espresso bar.",
          why: "We have both in Marshall, from a Choose Marshall article rather than from you.",
          done: false,
        },
        {
          id: "matcha",
          ask: "The matcha price, and the rest of the espresso lineup while we are there.",
          why: "It currently reads “Ask”, which is a placeholder and looks like one.",
          done: false,
        },
        {
          id: "bc-year",
          ask: "The year the Battle Creek shop opened.",
          why: "One sentence on the about page is waiting on it.",
          done: false,
        },
        {
          id: "instagram",
          ask: "Your Instagram handle.",
          why: "The footer links to a placeholder today.",
          done: false,
        },
        {
          id: "photos",
          ask: "Three or four of your brightest photos.",
          why: "Blue Moon is blue, the sorbets are pink and purple, sprinkle cones exist. The set we have skews chocolate-and-vanilla, and one viewer called the page clinical.",
          done: false,
        },
        {
          id: "inbox",
          ask: "The inbox catering and contact should land in, and whether each shop wants its own.",
          why: "Done: both forms deliver to truenorthicecream@gmail.com.",
          done: true,
        },
        {
          id: "cases",
          ask: "Fill both cases in Scooplist.",
          why: "Done: the Marshall case matches your wall as of November 11. Battle Creek is empty while it is closed for the season.",
          done: true,
        },
        {
          id: "domain",
          ask: "Who holds truenorthicecream.com, and the login when it is time to point it.",
          why: "Done: pointed from your Squarespace account on November 30; the secure certificate is issued.",
          done: true,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is already paid in full, so there is nothing to pay when you sign.",
        },
        {
          title: "Content in.",
          detail: "The list above. This is the step that decides the date, and it is the only step we cannot do for you.",
        },
        {
          title: "Forms pointed at your real inbox.",
          detail: "And tested by sending real messages through them, not by trusting that they work.",
        },
        {
          title: "The domain moves.",
          detail: "truenorthicecream.com points at the new site. Old addresses redirect, so nothing anybody has bookmarked or printed breaks.",
        },
        {
          title: "Search switched on.",
          detail: "The site stayed hidden from Google until launch day. Your own domain is now open to search, and it goes into every link and every listing.",
        },
        { title: "Live.", detail: "" },
        {
          title: "Ordering, when you want it.",
          detail: "Separately, and not on launch day. Prepaid pickup on the Square you already run, confirmed on your own printer before it goes on.",
        },
      ],
      freebies: [
        {
          lead: "The Friday typo.",
          text: "Your Marshall Google listing says 12 AM to 9 PM on Fridays. We fix it with you, and send you every third-party listing that copied it so they can be corrected at the source.",
        },
        {
          lead: "Mail on your own domain.",
          text: "A catering quote arriving from an address at truenorthicecream.com instead of a Gmail address reads differently to somebody comparing three caterers. About an hour, and we do it with you at the shop.",
        },
      ],
      links: [
        { label: "The site", href: "https://truenorthicecream.com/", note: "Your site, on your own domain." },
        { label: "Scooplist sign-in", href: "https://scooplist.glazedweb.com/login/truenorth", note: "Your flavor cases, both shops. Your PIN, not ours." },
        { label: "Marshall board", href: "https://scooplist.glazedweb.com/board/truenorth/marshall", note: "The case, sized for a screen behind the counter." },
        { label: "Battle Creek board", href: "https://scooplist.glazedweb.com/board/truenorth/battlecreek", note: "Same, for the other shop." },
      ],
      monthlyIs: [
        "Send a text, get an edit. Prices, hours, a photo, a new catering tier.",
        "Flavors are not an edit. You change those yourself, as often as you like.",
        "Hosting, security, backups, the domain, and the Scooplist account for both shops.",
      ],
    },
  },

  anchor: {
    slug: "anchor",
    client: "Anchor Insurance",
    /** The licensed entity (anchor/lib/site.ts). TODO Kevin: the registered
     *  form (LLC or otherwise) from her paperwork. */
    clientLegal: "Anchor Insurance and Risk Management",
    /** TODO Kevin: the owner's name. Nothing on file names her. */
    contactName: "",
    contactTitle: "Agent and owner",
    /** TODO Kevin: no agency mailbox exists yet; the intake sheet asks. */
    email: "",
    town: "Manchester, Michigan",
    /** Not bought. anchor/lib/site.ts carries the same assumption and flags it. */
    domain: "anchorinsurancemi.com",
    exhibit: "Exhibit A: Anchor Insurance, prepared 2026-09-17",
    /** A spec build, live at anchor.glazedweb.com/demo, not on her domain. */
    live: false,
    pitchUrl: "https://anchor.glazedweb.com/",

    /** The proposal's numbers. $3,500 and $150 from August 2026 until
     *  September 16, 2026, when Kevin repriced to $2,000 and $100; the
     *  proposal (anchor/public/pitch) and the paper twin in contracts-private
     *  carry the same numbers and move together. */
    buildFee: 2000,
    buildFeePaid: false,
    monthly: 100,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates, backups, domain renewal where we hold it, and the workroom; there is no separate platform, per-lead or per-customer charge.",
    editExamples:
      "hours, a new carrier row, a guide correction, a line of copy. Your phone, hours, address, license numbers and links you change yourself in the workroom, which never counts against it.",

    scope: [
      "The site: home, a page for each coverage line written (auto, home, renters, umbrella, life, business), the about page written from a recorded conversation with the owner in her own words, contact, privacy, the Michigan PIP tool, and four local guides.",
      "The giving page, stating the program plainly and pointing at the agency’s social accounts. The agency posts the causes; the site carries no ledger, percentage, or write-ups to maintain.",
      "The quote flow: a two-step form whose submissions land in the workroom’s leads queue, with call and text consent language.",
      "The workroom, the agency’s own tool behind a passcode: the leads queue, worked through new, called, quoted and won or lost with the agency’s own notes on each, and the site facts editor.",
      "The logo prepared for the web from the agency’s own artwork; search, maps and link-preview setup; structured data; and the small studio credit in the footer.",
      "Email on the agency’s own domain, set up at no charge once the domain exists.",
    ],
    notIncluded:
      "text-message reminders (a paid third-party service you would hear the cost of first); photography; copywriting beyond the recorded-hour story and the pages listed; carrier logos and marketing-review approvals, which the agency obtains from each carrier; Google Business Profile ownership, which the agency holds and we help set up; and a second website on any other platform.",

    /* EXHIBIT A HAD A PART 3, the online payment service, and it is gone as of
       17 September 2026. The client does not want the site taking money for
       now. It was the first and only use of the studio-collects-a-fee rail in
       any agreement, so it is worth knowing where it went rather than
       rediscovering it: seven clauses covering her own Stripe account, the
       flat $0.99 paid by her customer and collected by glazedweb as the
       payment technology provider, the per-carrier authority to collect
       premium, the book and the card data, the messages to customers,
       availability, and her part. The full text is in this file's git history
       and the service it described is on the anchor repo's branch
       archive/payments-2026-09. If payments come back, part 3 comes back with
       them and goes to an attorney first, which is what it always needed. */

    /** Three real screens, sample data, rendered from the build. Kevin: "just
     *  so they can see what we're talking about."
     *
     *  RE-SHOT 2026-09-17. Two of the three were the book and a customer's
     *  bill, and both screens left with the payment service; the third showed
     *  a tab row that no longer exists. The leads queue and the quote form
     *  replace them, which is also the honest order of what this site does for
     *  her. The names and numbers in the queue are invented. */
    figures: [
      {
        src: "/agreement/anchor/workroom-leads.png",
        width: 1100,
        height: 760,
        alt: "The workroom’s leads queue: five quote requests, newest first, each with the coverage asked for, the ZIP and a call button, above filters for new, called, quoted, won and lost.",
        caption: "The workroom: every quote request, newest first, with a call button and your own notes on each.",
      },
      {
        src: "/agreement/anchor/quote-phone.png",
        width: 390,
        height: 1240,
        alt: "The quote form on a phone: coverage, name, phone, ZIP, an optional email, the call-and-text consent box and a Continue button.",
        caption: "What your customer does: four fields on a phone, and it is in your queue before they put it down.",
      },
      {
        src: "/agreement/anchor/workroom-facts.png",
        width: 1100,
        height: 760,
        alt: "The workroom’s site facts screen: boxes for phone, email, address, hours and license numbers.",
        caption: "Site facts: your phone, hours, address and license numbers, edited by you and live on the site within seconds.",
      },
    ],

    /** The project page, /build/anchor. Kevin, 2026-09-10: set up the same way
     *  as True North, with a try-it-yourself list on it. */
    project: {
      since: "2026-09-10",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "Your name, your title, and the agency’s registered name.",
          why: "They go on the agreement and on the about page. Nothing else waits on this, and everything else waits on this.",
          done: false,
        },
        {
          id: "reach",
          ask: "The phone number and email address for the site, and which inbox quote requests should land in.",
          why: "Every call-us button and every form points at these. A form that lands in a mailbox nobody opens is worse than no form.",
          done: false,
        },
        {
          id: "address",
          ask: "The street address and ZIP, and whether there is a walk-in office or visits are by appointment.",
          why: "The contact page, the footer, and the map listing all read from it.",
          done: false,
        },
        {
          id: "hours",
          ask: "Your hours, including the day that is different.",
          why: "Printed on the contact page and sent to Google as opening hours.",
          done: false,
        },
        {
          id: "license",
          ask: "Your Michigan producer license number and NPN.",
          why: "Required on the site, and checked by the people who check.",
          done: false,
        },
        {
          id: "carriers",
          ask: "Your carrier appointments, and the marketing rules each one puts on its logo.",
          why: "The carrier wall is the biggest trust element on an insurance site and it is the one thing we cannot find out for you. Several carriers restrict how their mark may be used and a few review marketing before it publishes.",
          done: false,
        },
        {
          id: "story",
          ask: "An hour on the phone, recorded, for the about page.",
          why: "It is the one page that cannot be written without you. In your words, why you started the agency and why the giving is built in.",
          done: false,
        },
        {
          id: "google",
          ask: "Your Google Business Profile’s review link, and your Facebook page.",
          why: "The review ask on the site stays hidden until the link exists, and the giving page points at Facebook for the causes.",
          done: false,
        },
        {
          id: "domain",
          ask: "Who holds anchorinsurancemi.com, or which domain to buy, and the login when it is time to point it.",
          why: "Not needed until launch week.",
          done: false,
        },
        {
          id: "retention",
          ask: "How long quote requests you do not write should be kept.",
          why: "One sentence on the privacy page is waiting on it.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. This is the step that decides the date, and it is the only step we cannot do for you.",
        },
        {
          title: "Forms pointed at your real inbox.",
          detail: "Quote requests, tested by sending real ones through, not by trusting that they work.",
        },
        {
          title: "The domain moves.",
          detail: "anchorinsurancemi.com, or whichever you choose, points at the new site.",
        },
        {
          title: "Search switched on.",
          detail: "The site is deliberately hidden from Google today, because a copy of your content on our address would compete with you for your own name. That comes off on launch day and not before.",
        },
        { title: "Live.", detail: "" },
      ],
      freebies: [
        {
          lead: "Mail on your own domain.",
          text: "A quote reply arriving from an address at your own domain instead of a Gmail address reads differently. About an hour, and we do it with you.",
        },
        {
          lead: "The review ask, built in.",
          text: "The site asks happy customers for a Google review on the homepage and the contact page, the moment your review link exists. Getting your first twenty reviews will do more for you than half of this website.",
        },
      ],
      links: [
        { label: "The site", href: "https://anchor.glazedweb.com/demo", note: "Where it lives until it is on your domain." },
        { label: "The workroom", href: "https://anchor.glazedweb.com/workroom", note: "Leads and site facts. Passcode sent separately." },
        { label: "The intake sheet", href: "https://anchor.glazedweb.com/intake", note: "Most of the list above, as a form you can fill in at your own pace." },
      ],
      tryIt: [
        {
          lead: "Walk a quote.",
          text: "Fill in the quote form as a customer would, on your phone. It lands in the workroom’s Leads tab within a minute, with your notes box beside it.",
          href: "https://anchor.glazedweb.com/demo/quote",
        },
        {
          lead: "Work the lead you just made.",
          text: "Open it, move it from new to called to quoted, and write yourself a note. The filters at the top count what is still open, which is the only number on the screen that matters on a Monday.",
          href: "https://anchor.glazedweb.com/workroom",
        },
        {
          lead: "Change a fact.",
          text: "In Site facts, change the phone number and save, then open the site. It updates within seconds, and clearing the box puts it back.",
          href: "https://anchor.glazedweb.com/workroom/facts",
        },
        {
          lead: "Price your own PIP.",
          text: "The Michigan PIP tool on the site is the page she liked most. Put your own numbers in it and see what each level costs, which is the conversation you have on the phone twenty times a month.",
          href: "https://anchor.glazedweb.com/demo/tools/michigan-pip",
        },
      ],
      monthlyIs: [
        "Send a text, get an edit. Hours, a carrier row, a guide correction, a line of copy.",
        "Most facts are not an edit. Your phone, hours, address and license numbers you change yourself in the workroom, as often as you like.",
        "Hosting, security, backups, the domain and the workroom.",
      ],
    },
  },

  copperac: {
    slug: "copperac",
    client: "Copper Athletic Club",
    /** TODO Kevin: the legal entity as registered, and the form. */
    clientLegal: "Copper Athletic Club",
    /** TODO Kevin: the owner's name for the signature line. */
    contactName: "",
    contactTitle: "Owner",
    email: "reserve@copperac.com",
    town: "Marshall, Michigan",
    domain: "copperac.com",
    exhibit: "Exhibit A: Copper Athletic Club, prepared 2026-09-08",
    pitchUrl: "https://copperac.glazedweb.com/",
    /** Live on copperac.com since the night of 19 Oct 2026 (DNS moved at
     *  GoDaddy, Vercel cert issued, homepage 200 on the domain). The demo
     *  copy at copperac.glazedweb.com/demo stays up for the proposal. */
    live: true,

    /** The published menu price on 2026-09-08 was the Baker's Dozen
     *  (2000/150). Kevin, 15 Oct 2026: $1,000 and $100, paid in full on
     *  acceptance (the proposal's "Pay and start" lands on the agreement
     *  page), with the monthly from launch day. The proposal in the
     *  copperac repo carries the same figures. */
    buildFee: 1000,
    buildFeePaid: false,
    schedule: "in full on acceptance, by card on the agreement page",
    /** The monthly starts the day the site is live on copperac.com (Kevin, 15 Oct 2026). */
    monthlyFromLaunch: true,
    monthly: 100,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates, backups, domain renewal where we hold it, the Scooplist tap-board account, and the workroom.",
    editExamples:
      "prices, hours, a photo, a line of copy, a new special. Taps, events and menu prices are not edits; you change those yourselves in the workroom and in Scooplist, as often as you like.",

    scope: [
      "The site: home, menu, on tap, Sunday brunch, the Copper Reserve, events, and contact, on copperac.com, with the old site’s addresses redirected so nothing indexed breaks.",
      "The Board: live scores and tonight’s games for the Tigers, Lions, Pistons and Red Wings, and for Michigan and Michigan State in football, basketball and hockey, on the homepage, read from ESPN, with a headline line under it.",
      "The live status line on every page: open now with the kitchen on, bar open with the kitchen closed, or closed, read from the clock in Marshall.",
      "Your Scooplist account: the tap board and the cocktail list, kept by the bar from a phone, with the website following within a minute. Descriptions, running-low flags and on-deck kegs included.",
      "The workroom: a passcode-locked page of the site where your events person adds events (photo, details, the Toast ticket link) and changes menu prices, and reaches the tap board without a second code.",
      "The enquiry forms on the Reserve and contact pages, delivered to reserve@copperac.com, working with or without JavaScript, and honest about it when a message cannot be sent.",
      "The printed menu, the daily specials, happy hour and the month’s chalkboard specials on the site; search, maps, structured data and link previews set up; and a pass over your Google Business Profile including the kitchen hours.",
      "Online ordering stays on Toast: every Order Online button and the /order address go to your existing Toast store. The in-house ordering system we built stays parked, switched off, and is not part of this scope.",
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "photography; copywriting beyond the pages listed; card processing and its fees, which need a Stripe account of yours and are quoted separately; switching online ordering off Toast onto the in-house system, which is quoted separately when and if you want it; point of sale or in-store hardware; printed materials; and a second website on any other platform.",

    /** Part 3: the master agreement has no clause for a live data feed or for
     *  an owner-edited site, so these say what each is and who holds what. */
    payments: [
      {
        lead: "What Scooplist and the workroom hold is yours.",
        text: "The tap library, every description and photo you add, the events you write, the menu prices you set, and the record of what was on tap and when are your content under Section 4(a). We do not sell it, and we do not use it for anything but running your site.",
      },
      {
        lead: "You can take it out whenever you want.",
        text: "Scooplist will hand you the whole tap library and every board entry ever recorded, as one file, at any time, from a button in your own account. The workroom’s events and menu edits are in your site’s database, which is part of the hosting project that transfers to you under Section 4(c).",
      },
      {
        lead: "The feed is an enhancement, never a dependency.",
        text: "If Scooplist is slow or unreachable, the website shows the taps-rotate panel and the printed cocktail list, and nothing on the page breaks. We do not promise the feed is never down. We do promise your website does not go down with it.",
      },
      {
        lead: "The accounts, and what happens if we part ways.",
        text: "glazedweb holds the Scooplist account for you and it is covered by the monthly fee. If either of us ends the agreement, we hand you the complete export of your tap library and board history along with the rest of the project under Section 4(c), and the Scooplist account closes thirty days after. The export is yours to keep and to load anywhere.",
      },
      {
        lead: "Toast stays yours and stays separate.",
        text: "Online ordering runs on your Toast account under Toast’s terms, not ours. The site links to it; it does not process an order, take a payment, or hold a customer’s card. Section 7 applies to the link the same way it applies to any other link off the site.",
      },
      {
        lead: "Availability.",
        text: "The feed, the boards, the workroom and the forms run on the same hosting and services the monthly fee covers, and Section 7 applies to them the same way it applies to the site.",
      },
    ],

    /**
     * THE PROJECT PAGE, /build/copperac (glaze/launch-page.md). Kevin,
     * 10 Sep 2026: "i want to integrate a launch element into the coppers
     * proposal", the True North pattern. Same rules as True North's block:
     * never restates scope, `accepted` and `liveOnDomain` are hand kept.
     *
     * 15 Oct 2026, Kevin: the seven-item homework list is gone ("we dont
     * need it"); he is sold and the site is finished, the menu prices came
     * off the printed sheet and the Reserve menu off his own, and the
     * events person adds events herself in the workroom. What is left for
     * him is on the proposal's launch part: pay, forward the domain note to
     * whoever holds copperac.com (it sits there with a copy button), pick
     * the day. The build page lists the steps and his links, nothing to
     * tick. The proposal's "Pay and start" lands on the agreement page.
     */
    project: {
      since: "2026-09-10",
      accepted: false,
      liveOnDomain: true,
      needs: [],
      steps: [
        {
          title: "Pay and start.",
          detail: "The agreement page: type your name, pay the build fee by card. The monthly starts the day the site is live, from the same page.",
        },
        {
          title: "The domain.",
          detail: "Send Kyle the points below, in your own email. They ask for access to the domain or a transfer, and say to leave the email records alone.",
        },
        {
          title: "The domain moves and search switches on.",
          detail: "copperac.com points at the new site, the old site’s addresses redirect so nothing bookmarked or printed breaks, and the site stops hiding from Google. About an hour, and the old site stays up until the new one answers.",
        },
        { title: "Live.", detail: "" },
        {
          title: "The workroom handed over.",
          detail: "Your events person gets the passcode and a walk-through: events, the three menus, the tap board. From then on nothing waits on us.",
        },
      ],
      /* No freebies block (Kevin, 15 Oct 2026: "get rid of this"). The
         six findings and the Google listing note were an offer in the
         proposal; he is sold and neither needs a receipt here. */
      freebies: [],
      /* Bullet points for the email he sends Kyle, who looks after
         copperac.com today, with a Copy button (Kevin, 15 Oct 2026: not a
         whole email, "the bullet points he can add to the body of his
         email"; he writes the rest). GoDaddy first because that is the
         best guess, with the any-registrar road in it for the case it is
         not. The GoDaddy account is hershock@protonmail.com per the DeVine
         repo's research/domain.md, where Lee moved devine's domain;
         kevin@glazedweb.com is not a GoDaddy login. The customer number is
         deliberately not printed: this page is public, and an account
         number beside its email is what support-line takeovers fish for.
         Kevin texts it to Kyle if the transfer road is taken. The same
         text sits on the proposal's launch part; change both. */
      notes: [
        {
          title: "For your email to Kyle",
          lead: "Copy, paste into your own email to Kyle, write whatever you like around them. Your email address does not change; only the website records do.",
          text: `What we need for copperac.com (pointing it at the new site; email stays exactly as it is):

- Easiest: give Kevin at Glazed Web access to the domain. If it is at GoDaddy: Account Settings, Delegate Access, Invite hershock@protonmail.com with "Products, Domains and DNS". The domain stays in our name.

- Or move the domain to Kevin's GoDaddy account: on the domain, "Transfer to another GoDaddy account". Kevin will text you the customer number and accept it on his side.

- If it is not at GoDaddy, or you would rather do it yourself: email kevin@glazedweb.com and he will send the exact A and CNAME records to add (they point at Vercel).

- Leave the email records alone (MX, SPF, DKIM, DMARC). reserve@copperac.com has to keep working. Only the website records change.

- Also let us know where the domain is registered, when it renews, and whether the current website hosting is a separate account to cancel once the new site is live.`,
        },
      ],
      links: [
        { label: "The site", href: "https://copperac.glazedweb.com/demo", note: "Where it lives until it is on your domain." },
        {
          label: "The workroom",
          href: "https://copperac.glazedweb.com/workroom",
          note: "Events, menu prices and the tap board, behind the passcode we hand your events person.",
        },
        { label: "Scooplist sign-in", href: "https://scooplist.glazedweb.com/login/copperac", note: "The tap board, from a phone. Your PIN, not ours." },
      ],
      monthlyIs: [
        "Send a text, get an edit. Prices, hours, a photo, a new special.",
        "Taps, events and menu prices are not edits. You change those yourselves, as often as you like.",
        "Hosting, security, backups, the domain, the Scooplist account, and the workroom.",
      ],
    },
  },

  /**
   * RETROACTIVE. beanumber.org has been live since January 2026 and this
   * row papers what already exists (Kevin, 2026-09-10: "a retroactive
   * proposal for beanumber; we own the repo"). No build fee at all, and $50
   * a month from the day it is started on the agreement page. Kevin
   * founded Be A Number and runs glazedweb, so he is on both sides of this
   * one; the `needs` list says who has to sign for the nonprofit.
   *
   * Scope is written as an inventory of the live site, read from the repo
   * on 2026-09-10 (hershock48/beanumber at 3e34f7e), not from memory.
   */
  beanumber: {
    slug: "beanumber",
    client: "Be A Number",
    /** As printed in the site footer, the terms and the privacy page:
     *  a U.S. 501(c)(3) public charity, EIN 93-1948872, incorporated 2023. */
    clientLegal: "Be A Number, International",
    /** TODO Kevin: who signs for the nonprofit. Kevin is the founder AND the
     *  provider, so the board approves this and someone else signs. */
    contactName: "",
    contactTitle: "Board member",
    email: "kevin@beanumber.org",
    town: "Marshall, Michigan",
    domain: "www.beanumber.org",
    exhibit: "Exhibit A: Be A Number, prepared 2026-09-10",
    live: true,
    pitchUrl: "https://beanumber.glazedweb.com/",

    /** No build fee. lib/buildfee.js reports it paid with nothing to pay,
     *  and the pages say "No build fee" rather than "$0: paid". */
    buildFee: 0,
    monthly: 50,
    /** One hour, the same as Chism's $50 order. Sponsor, roster and
     *  newsletter work is not an edit; that is done in the admin. */
    editAllowance: "1 hour per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security and dependency updates, backups, the database and photo storage the site runs on, the daily jobs, the Stripe webhook kept working, and domain renewal where we hold it.",
    editExamples:
      "a price, a page of copy, a photo, a new report, a redirect. Children, sponsors, newsletters, orders and penpal notes are not edits; you run those yourselves in the admin, as often as you like.",

    scope: [
      "The public site: home, shirts, the founder story, impact, partnerships, governance, the 2025 annual report and the impact and financial summary, news (the campus newsletter archive, each issue its own page), contact, privacy and terms, and the Youth Development Organisation pages under /ydo with their own navigation.",
      "The number: the shirt shop (one design, four colorways, $25), the number-to-name reveal at /children/{number} behind the Hold-to-Meet button, a public page for each child at /meet with no number on it, the sign-in-gated campus grid, and the batch system that maps numbers above 53 back onto the roster without anybody ever assigning a child to a buyer.",
      "Sponsor accounts: sign-in by emailed link with no passwords, the /me hub with every child a sponsor knows, notes to a child with translation on the campus side, report cards and letters, the campus newsfeed, awards, and the holder-versus-sponsor split that keeps a child’s personal updates for monthly sponsors.",
      "Payments, all on Be A Number’s own Stripe account: one-time and monthly donations, shirt checkout with the optional $25 a month continuation, the $25 a month sponsorship, gift sponsorships, the farmers-market booth checkout at /market, repeat shirts and numbered merch for sponsors, promo codes, and the webhook that records every order, creates sponsor codes, and sends the receipts.",
      "Email, sent through Be A Number’s own Gmail with a SendGrid fallback: receipts and confirmations, the six drip sequences, the campus newsletter with scheduling and one-click unsubscribe, and the alerts to Kevin and the campus.",
      "The admin: the roster with intake by the campus and review by Kevin, the penpal queue with translation and a print sheet, fulfillment with a Pirate Ship import file and packing slips, the newsletter editor, donors, the sponsor reveal status, retention, Stripe sync, batches, student of the month, and the thermal bag labels.",
      "The data: a Postgres database of 24 tables with an audit log, photo and document storage, and the five daily jobs plus the Sunday batch that keep reminders, newsletters, drips and push notices moving.",
      "The API the mobile app talks to (sign-in with Apple and Google, push, claims, threads, the campus feed) and the deep-link files, served from the same project.",
      "Search, structured data, sitemaps and link previews set up; the print files kept in the repository (the shirt insert card, the bag labels, the booth kit, the founder letters, the cut files); and the small studio credit in the footer, which on your site reads “Double Dipped by”.",
    ],
    notIncluded:
      "photography and video production (the impact report and reel render locally from the repository and are not a hosted service); copywriting beyond the pages listed; the Stripe account, its fees and its payout schedule, which are yours (part 3); the Google account the mail sends from; the Apple and Google developer accounts and the app store submissions; printing and shirt production; and a second website on any other platform.",

    /** Part 3: a nonprofit's money, its donors, and children's records. The
     *  master has no clause for any of the three. */
    paymentsSummary: "how the donations, the records and the accounts work",
    paymentsTitle: "the donations, the records and the accounts",
    paymentsIntro:
      "The site takes donations, sells shirts and runs monthly sponsorships on Be A Number’s own accounts, and holds records about donors, sponsors and children. These terms apply to that and are part of the agreement.",
    payments: [
      {
        lead: "Your Stripe account, your money.",
        text: "Every gift, shirt and sponsorship is charged on Be A Number’s own Stripe account and settles to the bank account you designate, on Stripe’s schedule. glazedweb holds none of it, takes no fee and no percentage from any payment, and is not a party to any gift or sale. Stripe’s processing fees are set by Stripe, shown in your Stripe account, and are your cost.",
      },
      {
        lead: "Receipts and tax are yours.",
        text: "The receipt and acknowledgment emails go out in Be A Number’s name with the wording you set. What a receipt must say, what part of a shirt purchase is deductible, and the reporting on your own revenue are your responsibility as the charity; glazedweb gives no tax or legal advice and the site’s copy on those points is yours to direct.",
      },
      {
        lead: "The children’s records.",
        text: "Names, photographs, numbers, report cards, letters and notes about children are your content under Section 4(a) and are the most sensitive thing on the site. We access them only to do this work, never copy them anywhere else, and never use them in our own marketing. The site keeps the numbered pages out of search and off the sitemap, and that stays so.",
      },
      {
        lead: "Donor and sponsor data.",
        text: "Donor and sponsor records, the sponsorship history, the order history and every email the site sends are your content under Section 4(a). We do not sell or share them and use them only to run the site. On termination you get an export of the database and the storage in a common file format at no charge.",
      },
      {
        lead: "The accounts.",
        text: "Stripe, the Google account the mail sends from, the domain and the app store accounts are Be A Number’s. The hosting project and the database run under glazedweb’s accounts today, are paid for by the monthly fee, and transfer to accounts you name under Section 4(c) on request, with the repository and every login.",
      },
      {
        lead: "Availability and responsibility.",
        text: "The site runs on Stripe, on Google’s mail, on the database and storage service, and on the hosting the monthly fee covers, and Section 7 applies to all of it. glazedweb is not responsible for a failed or refunded payment, a lost or late shirt, an email that did not arrive, or a gift lost to any of those.",
      },
    ],

    /** The project page, /build/beanumber. The site is live, so most of the
     *  page is already green; what remains is the signature and two pieces
     *  of housekeeping we owe the site. */
    project: {
      since: "2026-09-10",
      accepted: false,
      liveOnDomain: true,
      needs: [
        {
          id: "who",
          ask: "Who signs for Be A Number, and the board’s approval.",
          why: "Kevin is the founder of Be A Number and the owner of glazedweb, so he is on both sides of this agreement. A charity paying a related party needs the board to approve it and someone other than Kevin to sign. Nothing else waits on this, and everything else waits on this.",
          done: false,
        },
        {
          id: "domain",
          ask: "Who holds beanumber.org, and the registrar login.",
          why: "Two DNS records are missing (the email authentication below), and the agreement records where the domain lives.",
          done: false,
        },
        {
          id: "accounts",
          ask: "Confirm the accounts are in the charity’s name: Stripe, the Google account the mail sends from, and the app store accounts.",
          why: "Part 3 of the agreement says they are yours. One read-through of the account owners is all this needs.",
          done: false,
        },
      ],
      steps: [
        {
          title: "The board approves and someone signs.",
          detail: "The agreement page. There is no build fee, so nothing is invoiced.",
        },
        {
          title: "The monthly starts.",
          detail: "From the same page, by card, the day you choose. It runs month to month from that day.",
        },
        {
          title: "Airtable comes out.",
          detail: "The site no longer uses it as a data source, but it still needs Airtable keys to boot and still calls it from the rep portal. We remove both, so the site depends on nothing you do not use.",
        },
        {
          title: "Email authentication.",
          detail: "The two DNS records that stop mail from kevin@beanumber.org showing an authentication warning in Gmail. Ten minutes once we have the registrar login.",
        },
        {
          title: "From then on: send a text, get an edit.",
          detail: "",
        },
      ],
      freebies: [
        {
          lead: "Airtable retired.",
          text: "The boot requirement, the dead library, and the four routes that still call it. The rep portal moves onto the database with everything else.",
        },
        {
          lead: "Email authentication.",
          text: "SPF and DKIM on beanumber.org, so a newsletter or a receipt from kevin@beanumber.org lands without a warning.",
        },
      ],
      links: [
        { label: "The site", href: "https://www.beanumber.org", note: "Live, on your own domain." },
        { label: "The admin", href: "https://www.beanumber.org/admin", note: "Roster, penpal queue, fulfillment, newsletter, donors. The password you already have." },
      ],
      monthlyIs: [
        "Send a text, get an edit. A price, a page, a photo, a redirect, a new report.",
        "Children, sponsors, orders, newsletters and penpal notes are not edits. You run those yourselves in the admin, as often as you like.",
        "Hosting, security, backups, the database and storage, the daily jobs, the Stripe webhook, and the domain where we hold it.",
      ],
    },
  },

  /**
   * MI GAS. The proposal at migas.glazedweb.com (August 2026, revised after
   * the 2026-08-27 owner call) closes on "Launch", which is /build/migas.
   * Numbers: $1,000 to build (Kevin, 2026-09-16, down from the letter's
   * $3,500; the letter was revised the same day), $150 a month (Kevin,
   * 2026-09-10, up from the letter's $99). The paper draft in
   * contracts-private (v1.1, regenerated 2026-09-16) carries the same two
   * numbers; its bracketed fields are the TODOs below.
   *
   * 2026-12-08: live at mi-gas.net, the build fee paid by card, and the
   * monthly is $100 (Kevin, the same day, down from $150). Exhibit A was
   * revised that day: the site's mail goes through Resend on glazedweb's
   * account, not a mailbox of his, and bookings are saved in storage.
   */
  migas: {
    slug: "migas",
    client: "MI Gas",
    /** TODO Kevin: the registered entity behind MI Gas, and its form. The
     *  paper draft left it bracketed and nothing on file names it. */
    clientLegal: "MI Gas",
    /** TODO Kevin: Jake's last name. The draft has "Jake [LAST NAME]". */
    contactName: "",
    contactTitle: "Director",
    /** TODO Kevin: no email address exists anywhere on mi-gas.net; the site's
     *  own SITE.email is a placeholder for the same reason. First item on the
     *  needs list below. */
    email: "",
    /** TODO Kevin: the town. Michigan is all the site says. */
    town: "Michigan",
    domain: "mi-gas.net",
    exhibit: "Exhibit A: MI Gas, prepared 2026-09-16, revised 2026-12-08",
    /** Live at mi-gas.net since 2026-12-08. No pitchUrl: the proposal came
     *  out of the migas repo that day, and its old address redirects. */
    live: true,

    /** $1,000 is Kevin's number of 2026-09-16, down from the letter's
     *  $3,500, which was set before the call and held after the call added
     *  co-management, the editor, the feed and the Patreon section. The
     *  letter's revision line records the drop. */
    buildFee: 1000,
    buildFeePaid: false,
    /** Kevin, 2026-12-08, down from $150. */
    monthly: 100,
    /** House numbers, not his: the same two the in-repo draft of 2026-09-03
     *  carried (lib/agreement.ts in the migas repo before it was retired to
     *  this row). The paper draft left both bracketed. Confirm with Kevin. */
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security patching, backups, domain renewal where we hold it, the storage behind the availability editor and the bookings, the service that sends the site’s email, and the booking system kept working. The storage and the email service are on our accounts, so nothing inside the site can send you a separate bill.",
    editExamples:
      "a price, a session, a line of copy, a photo, an answered FAQ. Your hours, days off and lead time you change yourself in the availability editor, which never counts against it.",

    scope: [
      "The site: a home page in your four sections (intro, Patreon and Instagram, schedule a call, co-management), consulting, co-management, reviews, connect, and a 404 that routes somewhere useful, with titles and descriptions written per page, structured data (ProfessionalService and two Service records), and a link-preview card for the site and another for the co-management page.",
      "The booking: session length, the facility profile and room intake, photos off a phone downscaled in the browser before they leave the device, slot lengths that never offer a session the window cannot hold, times labelled Eastern, and a written brief with the photos attached plus a calendar invite to both sides. It works with JavaScript off.",
      "Availability you edit yourself: a PIN-gated editor for weekly hours, days off, lead time and horizon, saved without a deploy; and your own calendar’s private feed read back, so every event on it removes the slots it covers.",
      "Consulting at your two prices from the November 4 email, a half hour at $250 and a full hour at $400; paying at booking through a card step that stays off until you and your bank settle the processor, with the invoice path underneath it; a reminder emailed to both sides the day before; and the request-a-call capture for the visitor who would rather talk first.",
      "Co-management in your own terms: the service list, priced by the four Remote Grow Solutions tiers from your November notes (the August per-light range is retired), the KPIs it is judged on, a screenshot of the platform with the demo a click away, the sensor requirement, the head-grower condition, the extras, a FAQ, the application that collects the room and still sends on a disqualifying answer, and the printable one-pager for handing to a partner.",
      "The Patreon section: your public member and post counts, your room photographs, and a growth section that renders when you supply the member history.",
      "Reviews as text, the question form on connect with a topic attached, and your email address wired everywhere it appears once it exists.",
      "The words, adjusted with you. You said on September 3 that there is a lot of wording to adjust, on more than one section, and that we would go through it together. That pass, section by section until every page reads as yours, is part of the build fee: not an edit against the monthly allowance, and not billed by the hour.",
      "Mail sent as bookings@mi-gas.net through a sending service on our account, with replies going to the address your bookings land at, and no scheduling subscription or analytics script inside the site; and the small studio credit in the footer, which on your site reads “Baked by”.",
    ],
    notIncluded:
      "online payment or checkout, which waits on which processor will underwrite your category, so the site takes booking requests and applications and you invoice; the co-management venture discussed on the August 27 call, a separate engagement with its own agreement if it proceeds; merch and direct guide sales, removed from scope at your direction on that call; photography; copywriting and content beyond the pages listed and the monthly edit allowance; and a second website on any other platform.",

    /** Part 3: the master has no clause for holding a client's mailbox
     *  login and private calendar address, for what a grower sends through
     *  the intake, or for a site in a licensed category that takes no card. */
    paymentsSummary: "how the booking, your calendar and your mail work",
    paymentsTitle: "the booking, your calendar and your mail",
    paymentsIntro:
      "The site books consults, takes co-management applications and questions, reads your own calendar to keep the grid honest, and sends its email from your own domain. These terms apply to that and are part of the agreement.",
    payments: [
      {
        lead: "The mail goes out from your domain.",
        text: "The briefs, applications, questions and calendar invites are sent as bookings@mi-gas.net through a sending service, Resend, on our account. The monthly fee covers it. No mailbox of yours is involved and we hold no login to one. Nothing receives mail at that address, so a reply to any of them goes to the address your bookings land at. Four DNS records on mi-gas.net are what let the service send in your name, and removing them ends that at any time.",
      },
      {
        lead: "Your calendar’s private address is a secret.",
        text: "It lets the site read every event on your calendar, and anyone holding it can do the same. It is stored in the hosting dashboard, never in the code, used only to remove taken times from the grid, and nothing it returns is copied, published or kept beyond the page load that read it. Reset it on your side whenever you like; the grid falls back to your windows.",
      },
      {
        lead: "What a grower sends you is yours.",
        text: "The intake answers, the photographs of somebody’s room, and the application details are your content under Section 4(a). The site saves each booking’s name, email, phone, session and time in the hosting project’s storage, which is what lists your calls on the admin page and sends the reminder, and those stay until you ask us to remove them. The room’s answers and the photographs travel in the email to you and are not stored. A question, a call-back request or an application is held in that storage only until its email to you has gone. When an email fails, the message stays on your admin page until you clear it, and a booking’s answers stay with the booking, so nothing is lost.",
      },
      {
        lead: "Your hours are your data.",
        text: "The availability you set in the editor is one small document in the hosting project’s storage, covered by the monthly fee, and it leaves with the rest of the project under Section 4(c).",
      },
      {
        lead: "No card is taken, and nothing on the site is legal advice.",
        text: "The site takes no payment; you invoice. What the site may say about your licence, your facility and cultivation is yours to decide with whatever review you choose. glazedweb gives no legal advice and makes no representation about what a licensed operator may publish.",
      },
      {
        lead: "Availability.",
        text: "The booking, the editor and the forms run on the hosting in Section 2(d), and Section 7 applies to them. Every failure of the calendar feed or the mail is open: the grid renders from your windows alone and the form stays up. Two visitors taking the same slot in the same minute both pass, and you confirm by reply, so that costs an apology rather than a no-show.",
      },
    ],

    /** The project page, /build/migas. Same shape as Anchor. No try-it list:
     *  the editor is switched off until the PIN exists and the mail until the
     *  mailbox does, so nothing on the demo leaves a trace he could find
     *  afterwards, and the page's try-it intro promises exactly that. Add one
     *  the day both are on. */
    project: {
      since: "2026-09-10",
      accepted: false,
      liveOnDomain: true,
      needs: [
        {
          id: "who",
          ask: "Your full name, your title, and the registered name and address of the business behind MI Gas.",
          why: "They go on the agreement. Nothing else waits on this, and everything else waits on this.",
          done: false,
        },
        {
          id: "email",
          ask: "An email address you will read, and whether bookings, applications and questions should all land in it.",
          why: "There is no address anywhere on mi-gas.net today, so nothing on the site can reach you without this. It is also what makes the calendar invite a true invitation; without a sender, Outlook refuses it.",
          done: true,
        },
        {
          id: "calendar",
          ask: "Your calendar’s private iCal address, by phone as well.",
          why: "It is what removes a booked or busy time from the grid. Anyone holding it can read your calendar, so it travels the same way as a password.",
          done: false,
        },
        {
          id: "pin",
          ask: "A PIN for the availability editor.",
          why: "It signs you in to set your own hours, days off and lead time from your phone. Your hours themselves are not on this list; you set them there.",
          done: true,
        },
        {
          id: "reviews",
          ask: "The text of your six reviews.",
          why: "They are pictures on the current site. The cards render as visible empty slots until the words arrive, because inventing a testimonial is not a placeholder.",
          done: true,
        },
        {
          id: "faq",
          ask: "Answers to the drafted FAQ questions on the consulting and co-management pages, confidentiality first.",
          why: "Whether what a client tells you stays private is the question a facility asks before it books. The drafts are marked as drafts on the pages until you answer.",
          done: false,
        },
        {
          id: "minimum",
          ask: "The four Instagram posts and the four Patreon posts for the home page, and the payment processor you will run the card step on.",
          why: "The tiles show stand-ins until you pick; the card step stays off until the processor is settled, because Stripe's own list names cultivation courses and information.",
          done: false,
        },
        {
          id: "sessions",
          ask: "The bullets on the two session cards: what a half hour and a full hour each include.",
          why: "The prices are yours. The bullets are our draft of what each session promises in your name.",
          done: false,
        },
        {
          id: "figures",
          ask: "Confirmation of the figures on the credentials strip and the feed and runoff numbers on the diagram.",
          why: "They came from your own posts, and posts have dates on them. A runoff target on your page reads as your recommendation, so it is yours or it goes generic.",
          done: false,
        },
        {
          id: "patreon",
          ask: "The member history from your Patreon dashboard, and any member quotes you want used.",
          why: "The growth section renders only with it. If the line does not rise, we ship no strip.",
          done: false,
        },
        {
          id: "logo",
          ask: "Your logo as a file, a vector if one exists, and the typeface name if you know it.",
          why: "The wordmark in the build is set in our display face. Yours goes in the day it lands, and if there is no vector we trace one from the black-on-white artwork.",
          done: false,
        },
        {
          id: "signoffs",
          ask: "Three sign-offs: whether to name the facility, what the site may say about your licence, and whether the footer credit stays “Baked by Glazed Web”.",
          why: "The first is your strongest credibility asset and plenty of people keep their employer separate on purpose. The second is your lawyer’s answer. The third is our joke in your footer, so it is your call.",
          done: false,
        },
        {
          id: "domain",
          ask: "The Squarespace login that holds mi-gas.net, when it is time to point it.",
          why: "Not needed until launch week.",
          done: true,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. This is the step that decides the date, and it is the only step we cannot do for you.",
        },
        {
          title: "The words, adjusted with you.",
          detail: "Page by page, section by section, until each one reads as yours. Your September 3 note put this inside the build fee, so it is owed work, not a request.",
        },
        {
          title: "The booking switched on.",
          detail: "Four settings in the hosting dashboard: the sending service, the inbox, the PIN and your calendar feed. Then one real test booking together, from your phone, with photos: the brief lands in your inbox, the invite lands on your calendar, and the slot is gone from the grid.",
        },
        {
          title: "Forms pointed at your real inbox.",
          detail: "The co-management application, the request-a-call and the question form, tested by sending real ones through, not by trusting that they work.",
        },
        {
          title: "The domain moves.",
          detail: "mi-gas.net leaves Squarespace and points at the new site. The old store and guide links land on the 404 that routes.",
        },
        {
          title: "Search switched on.",
          detail: "The site is deliberately hidden from Google today, because a copy of your content on our address would compete with you for your own name. That comes off on launch day and not before, and a sitemap goes in the same day.",
        },
        { title: "Live.", detail: "" },
      ],
      freebies: [
        {
          lead: "The work added after the call, and the price went down.",
          text: "Co-management with its application and one-pager, the availability editor, the calendar feed and the Patreon section all arrived after the first price was set, and the build fee still came down, from $3,500 to $1,000. The extra work is ours to stand behind, not yours to absorb.",
        },
      ],
      links: [
        { label: "The site", href: "https://mi-gas.net", note: "Live on your own domain since December 8." },
        {
          label: "The availability editor",
          href: "https://mi-gas.net/admin",
          note: "Your hours, days off and lead time, and your upcoming calls, behind your PIN.",
        },
        {
          label: "The one-pager",
          href: "https://mi-gas.net/co-management/one-pager",
          note: "The co-management model as a printable page, for handing to a partner.",
        },
      ],
      monthlyIs: [
        "Send a text, get an edit. A price, a session, a line of copy, a photo, an answered FAQ.",
        "Your hours are not an edit. Windows, days off and lead time you change yourself in the availability editor, as often as you like.",
        "Hosting, security, backups, the domain where we hold it, the editor’s storage, and the booking system kept working.",
      ],
    },
  },

  /**
   * PAY-RAIL-ONLY ENTRY. DeVine's agreement does not live here: her Exhibit
   * A, the clickwrap and the acceptance records all live in the devine repo
   * at devine.glazedweb.com/agreement, and duplicating the scope here would
   * be exactly the two-descriptions drift the header forbids. This entry
   * exists so /api/pay/devine can open Checkout with her numbers, and
   * `agreementUrl` sends every page render and every Stripe return trip to
   * the one agreement home instead of a sparse twin on this host. The
   * numbers must match devine/src/lib/agreement.ts by hand, same rule as
   * the paper drafts.
   */
  devine: {
    slug: "devine",
    client: "DeVine's Flowers & Botanicals",
    /** TODO Kevin: the legal entity as registered, and the form. */
    clientLegal: "DeVine's Flowers & Botanicals",
    /** TODO Kevin: the owner's name for the signature line. */
    contactName: "",
    contactTitle: "Owner",
    email: "devinesflowersandbotanicals@gmail.com",
    town: "Marshall, Michigan",
    domain: "devinesflowersandbotanicals.com",
    exhibit: "Exhibit A: DeVine's Flowers & Botanicals, prepared 2026-08-31, revised 2026-09-09",
    live: false,
    pitchUrl: "https://devine.glazedweb.com/",
    agreementUrl: "https://devine.glazedweb.com/agreement",

    buildFee: 2000,
    buildFeePaid: false,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
  },

  griffinclaw: {
    slug: "griffinclaw",
    client: "Griffin Claw Brewing Company",
    /** TODO Kevin: the registered entity, and confirmation of who may sign it.
     *  Press coverage of the 2024 Chapter 11 names the filer as Eton Street
     *  Brewery LLC, and the same coverage is why this one matters more than
     *  usual: ownership is split 50/50 between two family trusts, the filing
     *  was dismissed in about October 2024 for going ahead without the other
     *  side's consent, and the state case resumed. A vendor contract signed by
     *  one side may not bind the company. Ask before the proposal goes out,
     *  not after a yes. See docs/deep-audit-v2.md section 1 in the pitch repo. */
    clientLegal: "Eton Street Brewery LLC",
    /** TODO Kevin: your contact there, and their title. */
    contactName: "",
    contactTitle: "",
    /** TODO Kevin: there is no email address published anywhere on
     *  griffinclawbrewingcompany.com, which is finding seven in the audit and
     *  the second item on the needs list below. */
    email: "",
    town: "Birmingham",
    domain: "griffinclawbrewingcompany.com",
    exhibit: "Exhibit A: Griffin Claw Brewing Company, prepared 2026-09-10",
    /** A spec build. Two of them, in fact: griffinclaw.glazedweb.com/demo and
     *  /demo-classic. The live site is still the 2023 Craftpeak build. */
    live: false,
    pitchUrl: "https://griffinclaw.glazedweb.com/",

    buildFee: 4500,
    buildFeePaid: false,
    monthly: 195,
    /** TODO Kevin: the letter's price box says the monthly covers "content
     *  edits whenever you would rather we made them" and names no cap, which
     *  is looser than every other row here. Either the letter gains a number
     *  or this row loses one; two descriptions of one promise drift, and the
     *  day they disagree the client quotes whichever helps them. The number
     *  below is the house default, parked here until you rule. */
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security patching, backups, domain renewal where we hold it, the storage behind the workroom, and the tap feed kept connected to your Untappd account. Nothing inside the site is rented from a third party, so nothing inside it can send you a separate bill.",
    editExamples:
      "a line of copy, a photo, a new page, a change to how something works. Events, dishes, prices and holiday hours are not edits at all; your staff make those themselves in the workroom, as often as they like, and none of it counts against the allowance.",

    scope: [
      "The site: home, a page each for Birmingham and Rochester Hills, the drink pages for beer, spirits, Blackgrass cider, vodka soda and zero-proof, events, story, a shop hub and contact, with titles and descriptions written per page, venue and opening-hours structured data for both taprooms, and link-preview cards.",
      "Live tap lists for both taprooms, read from your own Untappd for Business account and rendered into your pages in your type, so the boards your staff already keep are on the homepage and readable by Google instead of injected into an empty panel.",
      "A workroom of your own: one passcode-protected page where your staff post an event, change a dish or a price, or set holiday hours, from a phone, with nothing waiting on a developer. It is the answer to the maintenance problem the audit found, and it is part of the build rather than an extra.",
      "Both food menus as structured pages, 108 dishes as of 20 August 2026, open rather than behind collapsed panels, filterable, with vegetarian, vegan and kids tags and a dish-level prompt to ask staff about allergies. Birmingham's nut-free kitchen is said out loud where a parent looking for it will find it.",
      "An events calendar with your weekly programming and dated events, where a past event retires on its own. The 2021 pages and the 2023 campaign that are still live and indexed today cannot happen again by construction.",
      "Ordering that goes straight into each taproom's own page on Toast, from anywhere on the site, rather than the one fixed link the current site uses on every page including Rochester Hills.",
      "One shop hub: eat tonight, pick up today, ship it to your door, gift cards, and find it near you, in your brand and on your site, with the buy and the balance check for gift cards next to each other instead of on separate pages.",
      "A retail finder built into your own pages rather than an embedded third-party tool, showing distance from the visitor's ZIP, running on a store list you supply.",
      "Hours that know what day it is, per location, plus the whole week; and six social links including TikTok, which you run and never link, and Untappd, where 596,000 check-ins live.",
      "Two looks, both built before you decided anything: the full rebuild at /demo, and your own site rebuilt section for section at /demo-classic. You pick one. The price is the same either way, and everything above is in both.",
      "The words, adjusted with you until every page reads as yours. That pass is part of the build fee, not an edit against the monthly allowance and not billed by the hour.",
      "The code and the domain in your name from day one, and the small studio credit in the footer.",
    ],
    notIncluded:
      "product photography, which is the one thing we cannot generate and the reason the vodka soda and cider tiles are colour panels in the demo today; card checkout for shipped alcohol, which waits on the licensing and compliance question and is a separate engagement if it proceeds, so the shop hub routes to the flows you already run; the live feed from your distributor, so the finder ships on a store list you supply until that is scoped; the Untappd for Business subscription itself, which stays your account and your bill; any change to Toast, your registers or your POS; copywriting and content beyond the pages listed and the monthly edit allowance; and a second website on any other platform.",

    /** Part 3: the master has no clause for holding a client's Untappd login
     *  and read-only token, for a passcode their staff share, or for what
     *  those staff type into a workroom. */
    paymentsSummary: "the accounts the site reads, and what your staff type into it",
    paymentsTitle: "your accounts, your workroom and your staff",
    paymentsIntro:
      "The site reads a tap board you already maintain, hands ordering to a system you already run, and gives your staff a page they type into. These terms apply to that and are part of the agreement.",
    payments: [
      {
        lead: "The Untappd account stays yours.",
        text: "The tap lists come from your own Untappd for Business account over a read-only token. We hold that token only to connect the site and to change it when you ask; it lives in the hosting dashboard, never in the code, and you give it to us by phone. Revoking it on your side closes that door at any time, and the tap sections fall back to the last boards we read rather than going blank. The subscription is yours, on your bill, and if it lapses the feed stops with it.",
      },
      {
        lead: "The workroom passcode is spoken, never written down.",
        text: "One passcode signs your staff in to post events and change dishes, prices and holiday hours. We set it to whatever you choose and tell it to you by phone; it is not in a text, an email or a page. Anyone holding it can change what the site says, so treat it the way you treat a register code, and tell us whenever you want it changed.",
      },
      {
        lead: "What your staff enter is your content.",
        text: "Every event, dish, price and hour typed into the workroom is your content under Section 4(a), stored in the hosting project's storage that the monthly fee covers, and it leaves with the rest of the project under Section 4(c). We do not review it before it goes live, which is the point of you having it.",
      },
      {
        lead: "Ordering and gift cards are hand-offs, not our checkout.",
        text: "Order buttons open your own Toast pages and the gift card buttons open your own gift card pages. No card is taken on the site, no online payment fee arises, and what happens after the hand-off, including the order, the payment, the refund and the balance, is between you, your customer and that provider.",
      },
      {
        lead: "The finder shows what you give it.",
        text: "Distances are calculated from the visitor's ZIP against a list of stockists you supply, and it is shown as approximate. Retail stock moves faster than any list, so the site says so rather than promising a shelf.",
      },
      {
        lead: "Availability.",
        text: "The tap feed, the workroom and the site run on the hosting in Section 2(d), and Section 7 applies to them. Every failure of the Untappd feed is open: the page renders the last boards we read, with the time it read them, rather than an empty panel or an error.",
      },
    ],

    /** The project page, /build/griffinclaw. Same shape as MI Gas, and no
     *  try-it list for the same reason: the workroom is not wired to either
     *  demo, and the demo cart says out loud that checkout is not real, so
     *  nothing on either demo leaves a trace they could find afterwards. Add
     *  one the day a workroom exists for them. */
    project: {
      since: "2026-09-10",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "Your full name and title, the registered name of the company, and who is able to sign a vendor agreement for it.",
          why: "The first two go on the agreement and nothing else waits on them. The third is on this list because of the ownership case: a signature from one side of a 50/50 split may not bind the company, and neither of us wants to find that out after the build. One answer settles it.",
          done: false,
        },
        {
          id: "email",
          ask: "An email address you will read, and whether contact, careers and wholesale should land in one inbox or three.",
          why: "There is no address published anywhere on your site today, which is why the contact page is four forms instead. One address, routed, replaces all four.",
          done: false,
        },
        {
          id: "untappd",
          ask: "Access to the Untappd for Business account, and which plan it is on.",
          why: "It is what makes the tap lists live rather than a snapshot, and you already pay for it. The read-only token we need is on a Premium plan, so if yours is not, we would rather know now and price the alternative than promise a live board we cannot wire.",
          done: false,
        },
        {
          id: "menus",
          ask: "The current food and drink menus in any format, and a read-through of the 108 dishes we already typed in.",
          why: "They came off your site on 20 August 2026 and kitchens move. The read-through is the only part that needs a person who knows the food.",
          done: false,
        },
        {
          id: "logos",
          ask: "The original logo files, at the size they were drawn.",
          why: "Every logo and photograph on your site today is served from your vendor's image CDN rather than a domain you control. Asking for the originals now, while the relationship is good, is worth doing whoever builds the next site.",
          done: false,
        },
        {
          id: "photos",
          ask: "Product photography, and whichever vodka soda lineup shot is current.",
          why: "It is the one thing we cannot generate. We built the demos with the shot on your site today and left the cider and soda tiles as colour panels rather than invent a can. Tell us what you have and we will build around it, or we will tell you the sizes the layouts want if you would rather shoot fresh.",
          done: false,
        },
        {
          id: "toast",
          ask: "Confirmation of the two Toast ordering pages, one per taproom.",
          why: "Deep linking each taproom to its own page is a two-minute fix and one of the plainer faults in the audit. We have the links; we want you to confirm they are the ones you want people landing on.",
          done: false,
        },
        {
          id: "passcode",
          ask: "A passcode for the workroom, told to us by phone.",
          why: "It signs your staff in to post events and change dishes, prices and hours from a phone. Your events and prices themselves are not on this list; you enter those there.",
          done: false,
        },
        {
          id: "hours",
          ask: "Confirmation of the taproom hours, the two happy hour windows, and any holiday closures you already know about.",
          why: "The demos carry your published hours to the minute. Happy hour is Tuesday to Friday, 3 to 6 in Birmingham and 2 to 6 at the Clubhouse, per your menus; one line confirms both.",
          done: false,
        },
        {
          id: "stockists",
          ask: "A list of the retailers who stock you, or the contact at Indiana Beverage and your Michigan distributor who can produce one.",
          why: "The finder is built and running on a sample list. Your real list turns it on. A live distributor feed is a separate piece of work and this is what makes the page useful without it.",
          done: false,
        },
        {
          id: "domain",
          ask: "The registrar login for griffinclawbrewingcompany.com.",
          why: "Not needed until launch week, and it is the last thing that moves. Until then the site sits on our address and stays hidden from Google, because a copy of your content on our address would compete with you for your own name.",
          done: false,
        },
      ],
      steps: [
        {
          title: "Read and accept the agreement",
          detail:
            "Two documents: the plain-English terms every client gets, and an Exhibit A carrying your scope and your numbers. You type your name and both of us have the record. The build fee is invoiced half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Pick a look",
          detail:
            "The full rebuild or your own site rebuilt. Both are live and both carry everything in Exhibit A, so this is taste rather than scope, and the price does not move either way.",
        },
        {
          title: "Content, in the order it blocks things",
          detail:
            "The list above, roughly top to bottom. The menus and the Untappd access are the two that hold up the most, and the photography is the one that decides how the pages look rather than whether they work.",
        },
        {
          title: "Build",
          detail:
            "Four to six weeks from a signed scope, and the variable is how fast the menus and photography come together on your side rather than the build itself. No dates go on this page until the content is in, because a schedule published before it lands is a promise waiting to break.",
        },
        {
          title: "The workroom, with your staff",
          detail:
            "A short walk-through with whoever will actually use it, on their own phones, before launch rather than after. The site is only as current as the people who keep it, which is the whole argument of the proposal.",
        },
        {
          title: "Launch",
          detail:
            "The domain moves, every old address redirects to its new home so nothing that is indexed today goes dead, the site becomes visible to Google, and the monthly starts from the agreement page.",
        },
      ],
      links: [
        {
          label: "The full rebuild",
          href: "https://griffinclaw.glazedweb.com/demo",
          note: "The new direction. Gold and black, the pour, the tap lists on the front page.",
        },
        {
          label: "Your site, rebuilt",
          href: "https://griffinclaw.glazedweb.com/demo-classic",
          note: "The same site you have today, section for section, with every fault in the audit fixed underneath.",
        },
        {
          label: "The proposal",
          href: "https://griffinclaw.glazedweb.com/",
          note: "What we found, what it costs, and the reasoning. It stays up.",
        },
        {
          label: "The agreement",
          href: "/agreement/griffinclaw",
          note: "The terms and your Exhibit A. Scope lives here and nowhere else.",
        },
        {
          label: "Kevin",
          href: "mailto:kevin@glazedweb.com",
          note: "One person in Marshall. You would be working with him start to finish.",
        },
      ],
      monthlyIs: [
        "The site stays up, patched, backed up and on a current certificate, and the domain renews where we hold it.",
        "The workroom keeps working, and so does the connection to your Untappd account, so the boards on your site stay the boards your staff keep.",
        "Edits you would rather we made, and a person in Michigan who answers when something looks wrong.",
      ],
    },
  },

  sprinkles: {
    slug: "sprinkles",
    client: "Sprinkles & Sparkles BB",
    /** TODO Kevin: as registered. Nothing on her site or her Shopify names an
     *  entity; the sole-proprietorship guess is the same one Chism carries. */
    clientLegal: "Sprinkles & Sparkles BB",
    contactName: "Brittany Bennett",
    contactTitle: "Owner",
    email: "sprinklesandsparklesbb@gmail.com",
    town: "Marshall, Michigan",
    /** Her live domain drops the ampersand and the "and". Kevin's call, on
     *  file in glaze/clients/sprinkles.md: leave the spelling alone. */
    domain: "sprinklessparklesbb.com",
    exhibit: "Exhibit A: Sprinkles & Sparkles BB, prepared 2026-09-11",
    /** A spec build at sprinkles.glazedweb.com/demo. The live site is a
     *  Shopify Dawn store. */
    live: false,
    pitchUrl: "https://sprinkles.glazedweb.com/",

    /** Kevin, 2026-09-03: an old friend-price pitch that predates the menu,
     *  the same bracket as Chism. */
    buildFee: 500,
    buildFeePaid: false,
    monthly: 50,
    /** Same house guess as Chism's $50 order: one hour suits a monthly whose
     *  recurring edits are a new shade, a new tutorial and workshop dates.
     *  The letter's price box says "Send a text" and names no cap; this row
     *  gives it one. Confirm. */
    editAllowance: "1 hour per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates, backups, domain renewal where we hold it, and the shop kept connected to your Stripe account. Nothing inside the site is rented from a third party, so nothing inside it can send you a separate bill.",
    editExamples:
      "a new sugar shade or tutorial added to the shop, a price, workshop dates, a photo, a line of copy.",

    scope: [
      "The site: home, shop, a page for every product, the bag, checkout, the order confirmation page, and the workshops, retailers, about and list sections of the homepage, with a title and description written per page and a link-preview card in your own colors.",
      "The shop, off Shopify and on your own site: the six products you sell today at your current prices, one bag, and checkout on a page hosted by Stripe, described in part 3. Tutorials, the preset and the label appear on the confirmation page the moment a payment clears and go out again by email, and a download link only works for an order that paid for it.",
      "The sugar shelf: all ten Sparkling Sanding Sugar shades, a page each, priced and shipping from Michigan, if you want to sell them direct. If your retailer agreements keep direct sales off the table, the shelf comes out and the ten shades stay as a page. Your call, made once, before launch.",
      "Your six retailers, with what each one carries, on the homepage and in their own section.",
      "Workshops on the site: a section of their own, a button that puts people on your list for dates, and one that emails you to host a class.",
      "The list: a signup on the homepage that emails you each address. The addresses are yours, exportable any time.",
      "Redirects from every product, collection and page address on your Shopify store to its new home, so nothing Google or Pinterest has indexed goes dead when the domain moves.",
      "The words, adjusted with you until every page reads as yours. That pass is part of the build fee, not an edit against the monthly allowance.",
      "The code and the domain in your name from day one, and the small studio credit in the footer, which on your site reads “Double Dipped by”.",
    ],
    notIncluded:
      "photography, which is yours and already good; the tutorial, preset and label files themselves, which you supply; your Stripe account, its fees and its payout schedule, which are yours (part 3); closing your Shopify plan, which you do on your side once the new shop is live; the sending of email campaigns to the list, which is a separate tool if you ever want one; your arrangements with the six retailers; copywriting and content beyond the pages listed and the monthly edit allowance; and a second website or store on any other platform.",

    /** Part 3: the master has no clause for a shop on the client's own Stripe
     *  account, for digital goods delivered by a link, or for the files that
     *  link points at. */
    paymentsSummary: "how the shop, the downloads and the payments work",
    paymentsTitle: "the shop, the downloads and your Stripe account",
    paymentsIntro:
      "The site sells your tutorials, downloads, sheets and (if you choose) sugars, takes the card on a checkout page hosted by Stripe, and delivers digital products by link. These terms apply to that and are part of the agreement.",
    payments: [
      {
        lead: "Your Stripe account.",
        text: "You own your own account with Stripe, the card processor. The site creates each checkout on that account using a key you set in the hosting project, and every payment settles to the bank account you designate, on Stripe’s schedule. glazedweb holds no money, takes no fee from any sale, and is not a party to any sale. Stripe’s processing fees are set by Stripe, shown in your Stripe account, and are your cost. You are responsible for Stripe’s terms and for the tax and reporting on your own sales.",
      },
      {
        lead: "Prices, shipping and refunds are your terms.",
        text: "Every price, the shipping rate, the free-shipping threshold and whether a download can be refunded are yours, set by you and entered by us at your direction. Where the demo carries a stand-in price it says so, and nothing goes live with one. Your refund and shipping policies are stated on the site as you direct.",
      },
      {
        lead: "Downloads are delivered by link, and the files are yours.",
        text: "A digital product is delivered as a link on the confirmation page and in the buyer’s email, and the link serves the file only for an order Stripe records as paid. The files themselves are yours: you supply them, they live where you choose, and the site points at them. If a file is missing the buyer is told it will be emailed rather than shown a broken button, and it is your responsibility to send it. Whether a buyer may share a file is your policy, stated on the site as you direct.",
      },
      {
        lead: "Order emails and the list.",
        text: "Every paid order emails the buyer their receipt and links and emails you the order, and every list signup emails you the address. Until you have a mailbox on your own domain those emails are sent from an address we control, with replies routed to your email. Your customers’ names, addresses and emails are your content under Section 4(a).",
      },
      {
        lead: "When checkout is degraded.",
        text: "If the Stripe key is missing or Stripe declines the request, the shop says plainly that checkout is not connected rather than pretending. You set the key and keep it current, and we will help.",
      },
      {
        lead: "Card data and responsibility.",
        text: "Card numbers are never entered on or stored by the site; the card is entered on Stripe’s pages. The shop runs on Stripe, on the email service, and on the hosting the monthly fee covers, and Section 7 applies to it. glazedweb is not responsible for a lost package, a chargeback, a refund, or an order lost to a failed or misdirected email or payment. If we ever part ways we hand over the whole project under Section 4(c), and your Stripe account, its history and its payouts remain yours.",
      },
    ],

    /** The project page, /build/sprinkles. No try-it list: her Stripe key is
     *  not in the hosting project, so the demo's checkout answers "not
     *  connected yet" and nothing on it leaves a trace she could find
     *  afterwards. Add one the day her test key is in and a $0.50 test order
     *  lands in her Stripe dashboard. */
    project: {
      since: "2026-09-11",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "Your full name as it should appear, and the registered name of the business, or that it is you trading as Sprinkles & Sparkles BB.",
          why: "They go on the agreement and nothing else waits on them.",
          done: false,
        },
        {
          id: "stripe",
          ask: "Your Stripe login, or ten minutes on a call to open one.",
          why: "It is the account the money lands in. Shopify Payments stays behind with Shopify; Stripe charges the same 2.9% and 30 cents a sale, and the key goes in the hosting project, never in the code.",
          done: false,
        },
        {
          id: "files",
          ask: "The five files people buy: the cake pop tutorial, the bar mold tutorial, the Lightroom preset, the Instagram guide and the dumpling label.",
          why: "Until they are in, a paid order says “emailed to you shortly” instead of showing a download button. Send them however you like; we will put them where the links point.",
          done: false,
        },
        {
          id: "sugar",
          ask: "The sugar decision: sell it direct from your own site, or leave it with the retailers. If direct, the price of a jar and what it costs to ship.",
          why: "The shelf is built and every price on it is a stand-in. This is the one question in the proposal only you can answer, and nothing goes live with a placeholder on it.",
          done: false,
        },
        {
          id: "prices",
          ask: "A read-through of the six prices we carried over from your Shopify.",
          why: "They were checked against your store on 3 September 2026. One look from you and they are yours rather than ours.",
          done: false,
        },
        {
          id: "logo",
          ask: "Your logo file, at the size it was drawn.",
          why: "The demo sets your name in type because the only logo we could reach is the small black script on your Shopify. The original, if there is one, goes on the site and on the link card.",
          done: false,
        },
        {
          id: "workshops",
          ask: "Any workshop or pop-up dates you already know about, and where people should write to book you.",
          why: "The section is built and pointing at your email. Dates make it real; without them it says dates go to the list first, which is also true.",
          done: false,
        },
        {
          id: "domain",
          ask: "The login for wherever sprinklessparklesbb.com is registered, which may be Shopify itself.",
          why: "Not needed until launch week, and it is the last thing that moves. If Shopify holds the domain we transfer it to your name first, because the plan cannot close while it does.",
          done: false,
        },
      ],
      steps: [
        {
          title: "Read and accept the agreement",
          detail:
            "Two documents: the plain-English terms every client gets, and an Exhibit A carrying your scope and your numbers. You type your name and both of us have the record. The build fee is half now and half at launch, or all of it in one go, on the same page.",
        },
        {
          title: "Content, in the order it blocks things",
          detail:
            "The list above, top to bottom. The Stripe account and the five files are the two that decide whether the shop works on day one; the sugar decision decides what is on the shelf.",
        },
        {
          title: "Connect the shop and place a test order",
          detail:
            "Your Stripe test key goes in, we buy a tutorial with the test card, and you watch the order land in your Stripe dashboard, the download arrive, and the order email reach you. Then the live key replaces it.",
        },
        {
          title: "Launch",
          detail:
            "About two weeks from a signed scope, most of it waiting on the list above. The domain moves, every Shopify address redirects to its new home, the site becomes visible to Google, and the monthly starts from the agreement page. Your Shopify store stays up until that moment, so there is never a day without a shop, and you close the plan afterwards.",
        },
      ],
      links: [
        {
          label: "The site",
          href: "https://sprinkles.glazedweb.com/demo",
          note: "Built and live. Open it on your phone.",
        },
        {
          label: "The proposal",
          href: "https://sprinkles.glazedweb.com/",
          note: "What we found, what it costs, and the reasoning. It stays up.",
        },
      ],
      monthlyIs: [
        "The site stays up, patched, backed up and on a current certificate, and the domain renews where we hold it.",
        "The shop stays connected to your Stripe account, and the order and signup emails keep arriving.",
        "Edits you would rather we made, and a person in Marshall who answers when something looks wrong.",
      ],
    },
  },
  /**
   * St. Mary Catholic Church, Marshall: Kevin's own parish. The build is a
   * gift (Kevin, 2026-10-27: "Father, here's a gift, and if you like it it
   * costs $150/mo to keep it up and running", revised to $99 the same day),
   * so buildFee is 0 and the
   * agreement page renders "No build fee". The letter is at
   * stmarymarshall.glazedweb.com, the site at /demo on that host and at
   * stmarymarshall.vercel.app; it moves to stmarymarshall.org on DNS day.
   * The parish already owns the domain.
   */
  stmarymarshall: {
    slug: "stmarymarshall",
    client: "St. Mary Catholic Church, Marshall",
    /** TODO Kevin: the registered entity. Michigan parishes are usually
     *  incorporated under the diocese; the office or the diocese knows the
     *  exact name. */
    clientLegal: "St. Mary Parish, Marshall",
    contactName: "Fr. Craig Lusk",
    contactTitle: "Pastor",
    email: "stmarymarshall@aol.com",
    town: "Marshall, Michigan",
    domain: "stmarymarshall.org",
    exhibit: "Exhibit A: St. Mary Catholic Church, Marshall, prepared 2026-10-27",
    /** Running at stmarymarshall.vercel.app; not yet on the parish domain. */
    live: false,
    pitchUrl: "https://stmarymarshall.glazedweb.com/",

    /** A gift. No build fee. The monthly is the menu's smallest, the
     *  Original's $99 (Kevin, 2026-10-27, after the eCatholic pricing check:
     *  the parish is probably on a $50 legacy plan and eCatholic's entry plan
     *  is $99, so $150 would have read as a raise). */
    buildFee: 0,
    buildFeePaid: true,
    monthly: 99,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates, backups, and the edits a parish needs through the year: holy day Mass times, a new staff member, a changed schedule, next year's calendar.",
    editExamples:
      "a Mass time, a holy day schedule, a staff change, a new ministry contact, a document swapped for a new one, a line of copy, the calendar for a new season.",

    scope: [
      "The site: home, Mass times and directions, New here?, about (contact, staff, history, cemetery), sacraments, faith formation, councils and ministries, calendar, bulletin, give, register, Mass intentions and prayer requests, on stmarymarshall.org, which the parish already owns.",
      "Mass, Confession and Adoration times with the next one computed from the clock on the parish's own time zone, special Masses as they are scheduled, and the Holy Days of Obligation for the year.",
      "The parish calendar as the parish's own data: every recurring event with its exceptions, six weeks ahead on the page, a feed anyone can subscribe to on a phone, and an add-to-calendar link on every event.",
      "Every photo and document from the eCatholic site carried over as the parish's own files: the registration form, the cemetery map, rules and fees, the Religious Education calendars, the pastor's letters.",
      "This week's bulletin and the last three months, read from DiscoverMass, where the bulletin continues to be printed and hosted.",
      "Three forms that email the office: parish registration, Mass intention requests, and prayer requests. Each works without JavaScript and tells the visitor plainly if delivery is not set up yet.",
      "Giving unchanged: the parish's Vanco online giving, the endowment at the Catholic Foundation of Southwestern Michigan, and the We Care Fund, linked as they are.",
      "Search: every page named for what is on it with its own description, a Church record with the Mass schedule in the form search engines read, a sitemap, and a link card so a shared link shows the church.",
      "The small studio credit in the footer, which on the parish's site reads “Built by”.",
    ],
    notIncluded:
      "a livestream or homily archive, which needs a YouTube channel the parish would start; photography; an owner panel for editing the calendar without us, which is a separate conversation if the office wants it; online giving changes of any kind, which stay with Vanco; printed materials; and a second website on any other platform.",

    /**
     * THE BUILD PAGE, /build/stmarymarshall (glaze/launch-page.md). Never
     * restates scope; that is Exhibit A above. `needs` boxes are OURS to tick.
     */
    project: {
      since: "2026-10-27",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "Who signs for the parish, and the parish's registered name.",
          why: "They go on the agreement. There is no build fee, so this is the only thing the agreement waits on.",
          done: false,
        },
        {
          id: "inbox",
          ask: "The inbox the three forms should land in, and who opens it.",
          why: "Registrations, Mass intentions and prayer requests are emailed to one address. Until it is set they are kept in the site's log and the visitor is told to call.",
          done: false,
        },
        {
          id: "holydays",
          ask: "Mass times for the Immaculate Conception, Christmas and January 1.",
          why: "The dates are on the Mass times page now with “announced in the bulletin” beside each. The times are one edit.",
          done: false,
        },
        {
          id: "hours",
          ask: "The office hours.",
          why: "They are published nowhere today. They go on the contact section and the New here? page.",
          done: false,
        },
        {
          id: "facts",
          ask: "Which phone number is Gus Groat's for the We Care Fund, and the deacon's full name.",
          why: "The old site gave two numbers for Gus. The deacon is named only as Deacon Mike, under the Shut-In Ministry.",
          done: false,
        },
        {
          id: "domain",
          ask: "Who holds the login for stmarymarshall.org at the registrar.",
          why: "Moving the site to the parish's address is one DNS change made with that person. The eCatholic subscription ends after that, never before, so nothing goes offline.",
          done: false,
        },
        {
          id: "photos",
          ask: "Staff photos, if the office would like them on the page, and the name of whoever took the church photographs.",
          why: "The site uses the seven photographs from the old slideshow. A credit line is owed to the photographer if there is one.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You say yes.",
          detail: "The agreement page. No build fee, so the only signature line is the monthly, which starts the month the site goes live on the parish domain.",
        },
        {
          title: "The office answers the short list.",
          detail: "The items above. Each is one edit on our side the day it arrives.",
        },
        {
          title: "Forms pointed at the office inbox.",
          detail: "And tested by sending a real registration, a real intention and a real prayer request through them.",
        },
        {
          title: "Live on stmarymarshall.org.",
          detail: "One DNS change with whoever holds the registrar login. The site is deliberately hidden from Google until then, so a copy on our address never competes with the parish for its own name.",
        },
        {
          title: "eCatholic ends.",
          detail: "After the parish address answers with the new site, and only then. The calendar, the PDFs and the photos are already on the new site, so nothing is lost when the old one goes dark.",
        },
      ],
      freebies: [
        {
          lead: "The history, corrected.",
          text: "Bishop Lohse is on it now. Done before this letter went out.",
        },
        {
          lead: "A Google Business Profile pass.",
          text: "The listing people see before they reach any website: hours, the website link, the photos. Checked and corrected with the office, whether or not the parish takes the site.",
        },
      ],
      links: [
        { label: "The letter", href: "https://stmarymarshall.glazedweb.com/", note: "What was found, what is built, and what it costs. It stays up." },
        { label: "The site", href: "https://stmarymarshall.glazedweb.com/demo", note: "Where it lives until it is on stmarymarshall.org." },
        { label: "The calendar feed", href: "https://stmarymarshall.glazedweb.com/demo/calendar.ics", note: "Subscribe to it on a phone and the parish calendar stays current." },
      ],
      tryIt: [
        {
          lead: "Find the next Mass.",
          text: "Open the home page. The three tiles under the welcome say when the next Mass, Confession and Adoration are, worked out from the clock. Come back tomorrow and they will have changed.",
          href: "https://stmarymarshall.glazedweb.com/demo",
        },
        {
          lead: "Subscribe to the calendar.",
          text: "On the Calendar page, tap the calendar.ics link on a phone. It offers to add the parish calendar, and it keeps itself current from then on.",
          href: "https://stmarymarshall.glazedweb.com/demo/events",
        },
        {
          lead: "Open this week's bulletin.",
          text: "The Bulletin page shows this week's issue and the last three months, read from DiscoverMass each day. Tap one; it is the same PDF the parish prints.",
          href: "https://stmarymarshall.glazedweb.com/demo/bulletin",
        },
        {
          lead: "Send a prayer request.",
          text: "Fill in the short form and send it. Because the office inbox is not connected yet, the next page says so honestly and asks you to call. That is the behavior until the inbox is set; nothing is ever silently lost.",
          href: "https://stmarymarshall.glazedweb.com/demo/prayer-request",
        },
        {
          lead: "Read it as a stranger.",
          text: "Open New here? and read it the way someone passing through Marshall would. If an answer is wrong or missing, it is one edit.",
          href: "https://stmarymarshall.glazedweb.com/demo/new",
        },
      ],
    },
  },
  mikesplace: {
    slug: "mikesplace",
    client: "Mike’s Place",
    /** TODO Kevin: the registered entity. Nothing public names one; the Facebook
     *  page says "Mike's Place" and the email is mikesplace116@yahoo.com. */
    clientLegal: "Mike’s Place",
    /** TODO Kevin: the owner's name. A 2016 Tripadvisor review mentions meeting
     *  "the owner and his parents" and names nobody. Ask at the bar. */
    contactName: "",
    contactTitle: "Owner",
    email: "mikesplace116@yahoo.com",
    town: "Marshall, Michigan",
    /** PLACEHOLDER until registered: available at $11.25/yr on 2026-09-11 (Vercel
     *  registrar check). Registered in THEIR name on signing, per the letter. */
    domain: "mikesplacemarshall.com",
    exhibit: "Exhibit A: Mike’s Place, prepared 2026-09-11",
    /** A pitch. The demo is not built yet; the letter points at
     *  mikesplace.glazedweb.com/demo and the repo README says not to send until
     *  that answers. */
    live: false,
    /** The mark in the corner of the agreement and build pages goes back to the
     *  proposal, never the studio home (Kevin, 9 Sep 2026). */
    pitchUrl: "https://mikesplace.glazedweb.com/",

    /** $3,000 build, $150 a month (Kevin, 2026-09-13). Above the Baker's Dozen
     *  menu price because the ordering system and the workroom are in it. */
    buildFee: 3000,
    buildFeePaid: false,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates, backups, the domain renewal, and the workroom where you post specials and change prices yourself.",
    editExamples:
      "prices, hours, a photo, a line of copy, a holiday closure. A special is not an edit; you post those yourself in the workroom, as often as you like.",

    scope: [
      "The site: home, menu, order ahead, specials, contact, about, on mikesplacemarshall.com, registered in your name the day you sign.",
      "Hours in one place: bar hours and kitchen hours, a live open-or-closed badge computed from the clock, and holiday closures set once and shown everywhere.",
      "The menu, typed from your printed menu at the prices you set, readable by search engines as a menu.",
      "Online ordering, built into the site and switched off: the order page, a passcode-protected kitchen screen behind the bar with a one-tap accept and an 86 board, and a pause button. It is an add-on, priced and described in part 3, and it stays off until you take it.",
      "A specials board you update from a phone in the workroom: tonight’s special, the Keno night, the game on the TVs. It shows on the homepage.",
      "The contact page: map, tap to call, tap to email, the rear entrance and the parking behind the building.",
      "Listings: Yelp claimed with you, the Website field on Tripadvisor and Bing repointed at your domain, a pass over your Google Business Profile, and a bar-and-grill business record with hours, address and menu in the form search engines read.",
      "The small studio credit in the footer, which on your site reads “Double Dipped by”.",
    ],
    notIncluded:
      "online ordering, unless the add-on in part 3 is taken; photography; copywriting beyond the pages listed; online card processing, which runs on your own processor account at that processor’s rates; point of sale or in-store hardware; delivery of any kind; printed materials; and a second website on any other platform.",

    /**
     * Part 3: online ordering and the order fee. The True North terms (Kevin,
     * 9 Sep 2026), rail-neutral because nobody has asked which register Mike's
     * rings. Stripe is the studio default; Square only if we place the POS
     * (payments memory). The clause names "your processor" so it is true either
     * way and gets pinned to one name when the register is known.
     */
    moreTerms: [
      {
        title: "online ordering and the order fee",
        summary: "how online ordering and its fee work",
        intro:
          "Online ordering is an add-on to the site: a one-time $500, due when you ask for it to be switched on, whether that is launch day or later. Once on, the site takes pickup orders paid in advance by card on a payment processor account in your name, or paid at the bar. These terms apply to that service from the day it is switched on and are part of the agreement.",
        items: [
          {
            lead: "Your processor account, your money.",
            text: "Orders placed on the website are paid through your own processor account and settle to the bank account you designate, on the processor’s schedule, exactly like a sale at the register. glazedweb holds none of the money from a sale, takes no percentage of any ticket, and is not a party to the sale of anything you make. Your card processing rate is whatever the processor charges you, shown in your own account, and is your cost, unchanged by us.",
          },
          {
            lead: "The order fee.",
            text: "A flat order fee of 99¢ is added at checkout to each order placed through the website, shown as its own line and named before the customer pays. The customer pays it; it is never deducted from your proceeds. It is collected by glazedweb as an application fee on that payment through our developer connection to your processor, and it is glazedweb’s revenue, covering the ordering service. It applies only to orders placed through the website. A phone order, a walk-up, and anything rung at the bar carry no fee, because none of them came through the site.",
          },
          {
            lead: "Tax and reporting.",
            text: "Sales tax on website orders is calculated and collected on your processor account under your own tax settings, on the items and, where Michigan requires it, on the order fee. You remain responsible for the tax and the reporting on your own sales, as you are for every register sale; glazedweb is responsible for the tax on its own fee revenue.",
          },
          {
            lead: "What the service is, and is not.",
            text: "Pickup only, paid in advance, on the menu you publish, inside the hours you set for the kitchen. Turning it on for pay-at-the-bar is included in the build. Connecting your processor account for card payment is scoped with you before it is switched on; nothing takes a card until you have said so and seen it work. Whether a pickup can be changed or refunded is your policy, stated on the site as you direct, and honored by you at the bar.",
          },
          {
            lead: "Records, card data, and responsibility.",
            text: "Order records and customer contact details are your content under Section 4(a). Card numbers are never entered on or stored by the site; the card is entered on the processor’s form. If we part ways, your order history is already in your processor account and stays there with the rest of the project under Section 4(c). Section 7 applies to the ordering service as it does to the site: glazedweb is not responsible for a missed pickup, a wrong order, a refund, or an order lost to a failed or declined payment.",
          },
        ],
      },
    ],

    /**
     * THE BUILD PAGE, /build/mikesplace (glaze/launch-page.md). Never restates
     * scope; that is Exhibit A above. `needs` boxes are OURS to tick.
     */
    project: {
      since: "2026-09-11",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "Your name, your title, and the business’s registered name.",
          why: "They go on the agreement. Nothing else waits on this, and everything else waits on this.",
          done: false,
        },
        {
          id: "menu",
          ask: "The printed menu, with today’s prices.",
          why: "A photo of it is enough. Every price on the demo is a marked placeholder, because the only menu of yours on the internet is a scraper’s list and we will not copy it.",
          done: false,
        },
        {
          id: "hours",
          ask: "Confirm the bar hours, and tell us the kitchen hours.",
          why: "We have 11 AM to 2 AM Monday through Saturday and noon to 2 AM Sunday, read off Yelp and Tripadvisor rather than from you. Nobody anywhere publishes when the kitchen stops, and that is the most useful line on the whole site.",
          done: false,
        },
        {
          id: "inbox",
          ask: "The inbox the contact form should land in, and who reads it.",
          why: "Your Facebook page lists mikesplace116@yahoo.com. If a person opens that, it is the answer. If not, tell us which one a person opens.",
          done: false,
        },
        {
          id: "register",
          ask: "Which register you ring: Square, Toast, Clover, something else.",
          why: "It decides which processor the order-ahead payments run on. Nothing about your register changes; we only need to know its name.",
          done: false,
        },
        {
          id: "photos",
          ask: "Whatever photos exist: the room, the bar, the burgers, the patio.",
          why: "The demo uses the ones on your Facebook page at the sizes Facebook serves them. Originals look better and they are yours to give.",
          done: false,
        },
        {
          id: "specials",
          ask: "Who at the bar will post the specials, and a phone number for them.",
          why: "The workroom passcode is spoken to that person, never written down. Thirty seconds a day from a phone is the whole job.",
          done: false,
        },
        {
          id: "facebook",
          ask: "Who holds the Facebook login.",
          why: "We do not need it. You do, and it should be more than one person, so the page is never on vacation with somebody.",
          done: false,
        },
        {
          id: "domain",
          ask: "A registrar login in your name, or permission to make one for you.",
          why: "mikesplacemarshall.com gets registered the day you sign, in your name, not ours. Ten minutes and $11.25 a year.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "The domain is registered.",
          detail: "Same day, in your name. It is the one piece of this nobody can rent back to you.",
        },
        {
          title: "Content in.",
          detail: "The list above. This is the step that decides the date, and it is the only step we cannot do for you.",
        },
        {
          title: "Forms pointed at your real inbox.",
          detail: "And tested by sending real messages through them, not by trusting that they work.",
        },
        {
          title: "Live on mikesplacemarshall.com.",
          detail: "The site is deliberately hidden from Google today, because a copy of your bar on our address would compete with you for your own name. That comes off on launch day and not before.",
        },
        {
          title: "Listings repointed.",
          detail: "Yelp claimed with you, Tripadvisor and Bing pointed at your domain, the Google Business Profile pass. The same week.",
        },
        {
          title: "Ordering, when you want it.",
          detail: "An add-on, taken separately and not on launch day. Pay-at-the-bar first if you like, card payment once your processor is connected and you have watched a test order land on the kitchen screen.",
        },
      ],
      freebies: [
        {
          lead: "Claiming Yelp.",
          text: "Free, ten minutes, done with you at the bar whether or not you buy anything else. It is the page that scores you lowest and the only one you cannot answer on.",
        },
        {
          lead: "The mikesplace.com problem.",
          text: "Menus With Price tells people your official website is a domain that is for sale. There is nobody to write to there; the fix is a real website for it to find. Once yours is live we check that the listing has followed, and chase it if it has not.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://mikesplace.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "The site", href: "https://mikesplace.glazedweb.com/demo", note: "Where it lives until it is on your domain." },
        { label: "The kitchen screen", href: "https://mikesplace.glazedweb.com/demo/kitchen", note: "The board behind the bar. The demo PIN is your street number." },
        { label: "The workroom", href: "https://mikesplace.glazedweb.com/demo/workroom", note: "What’s on and the menu. The passcode comes by phone." },
      ],
      /**
       * The hands-on list (glaze/launch-page.md, section 6). Every item is
       * real on the deployment and leaves a trace the bar can find: since
       * 2026-09-11 the demo runs on Postgres with the ordering window held
       * open and the workroom passcode set. Prices are still samples, so
       * nothing here quotes one.
       */
      tryIt: [
        {
          lead: "Place an order.",
          text: "Pick anything on the order page, choose pay at the bar, and put it through. Nothing is charged. You will get an order number and a pickup time.",
          href: "https://mikesplace.glazedweb.com/demo/order",
        },
        {
          lead: "Watch it land behind the bar.",
          text: "Open the kitchen screen, type your street number as the PIN, and the ticket you just placed is there, ringing until somebody taps Accept.",
          href: "https://mikesplace.glazedweb.com/demo/kitchen",
        },
        {
          lead: "86 something.",
          text: "On the same screen, tap Wings under the 86 board, then reload the order page. Wings reads sold out tonight and cannot be added. Tap it again to bring them back.",
          href: "https://mikesplace.glazedweb.com/demo/order",
        },
        {
          lead: "Post tonight’s special.",
          text: "In the workroom, New post: a name, a date, a time, a line of detail. Save, and it is on the What’s On page and the homepage within seconds.",
          href: "https://mikesplace.glazedweb.com/demo/workroom",
        },
        {
          lead: "Change a price.",
          text: "Workroom, Menu tab: type a new number on any item and save. The menu page, the order page and the next kitchen ticket all show it together.",
          href: "https://mikesplace.glazedweb.com/demo/menu",
        },
      ],
      monthlyIs: [
        "Send a text, get an edit. Prices, hours, a photo, a holiday closure.",
        "Specials are not an edit. You post those yourself, from a phone, as often as you like.",
        "Hosting, security, backups, the domain, and a person four doors down who answers when something looks wrong.",
      ],
    },
  },

  /**
   * RUIN THE PARTY. A movement, not a local business: a nine-page site that
   * talks to young men about consent and stepping in, plus a merchandise
   * store on the client's own Stripe. The client reached out with a brief
   * (October 2026); the proposal is at ruintheparty.glazedweb.com and the
   * site at /demo there. Client file: glaze/clients/ruintheparty.md.
   *
   * PRICE SETTLED 2026-10-03: $4,500 and $150, accepted by the client, the
   * build fee in three payments of $1,500 (launch day, +30, +60; nothing
   * before launch) and the monthly from launch day. The same numbers and
   * schedule are in public/pitch/ruintheparty/index.html in the ruintheparty
   * repo; change both in one commit. Launched on ruintheparty.com the same
   * day.
   */
  ruintheparty: {
    slug: "ruintheparty",
    client: "Ruin the Party",
    /** The entity on his Stripe account (2026-10-03): the LLC trades as Ruin the Party. */
    clientLegal: "HIIT Logic LLC, doing business as Ruin the Party",
    contactName: "Jonathan Cruz",
    contactTitle: "Founder",
    /** His own address; it is not shown anywhere on the site, his call (2026-10-03). */
    email: "jon@cruzconsultants.com",
    town: "Bend, Oregon",
    domain: "ruintheparty.com",
    exhibit: "Exhibit A: Ruin the Party, prepared 2026-10-01, terms settled 2026-10-03",
    /** Launched on ruintheparty.com 2026-10-03 (DNS at GoDaddy pointed, certificate issued). */
    live: true,
    /** The mark in the corner of the agreement and build pages goes back to
     *  the proposal the client arrived from, never to the studio home. When
     *  the pitch folder is deleted at launch, point this at the build page. */
    pitchUrl: "https://ruintheparty.glazedweb.com/",

    buildFee: 4500,
    buildFeePaid: false,
    /** Three payments of $1,500 (the client, 2026-10-03), nothing before launch. lib/buildfee.js sells them one at a time. */
    installments: 3,
    schedule: "the first the day the site goes live, the second thirty days later, the third thirty days after that. Nothing is owed before launch.",
    /** The monthly starts the day the site is live, not when the build is paid off (Kevin, 2026-10-03). */
    monthlyFromLaunch: true,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates, backups, domain renewal where we hold it, the order emails, and a monthly check of every number on the resources page.",
    editExamples:
      "a new product, a new Be the Guy scenario, a changed number on the resources page, a line of copy, a photo.",

    scope: [
      "The site: home, what it means, know the line (consent), be the guy (eight intervention scenarios), for parents, for coaches and teams, resources, shop, and contact.",
      "The contact form and the team-request form, delivered to your email, working with or without JavaScript, and honest about it when a message cannot be sent.",
      "The store: products with sizes, a product page each, checkout on a page hosted by Stripe on your own Stripe account, and an order email to you for each sale, described in part 3. Open since launch, selling the first run as pre-orders.",
      "Your mark prepared for the web from the file you sent (the black keyed out, the two inks kept exact), the browser icons cut from it, and the share card.",
      "Search, structured data and link previews set up; every page with its own title and description; measured accessibility (zero violations at phone and desktop widths on every page).",
      "The small studio credit in the footer, “Double Dipped by”.",
    ],
    notIncluded:
      "photography; the printed goods themselves and whoever prints and ships them; copywriting beyond the pages listed, including the materials for coaches and schools, which are quoted separately once the team form says what is needed first; your Stripe account, its fees and its payout schedule, which are yours (part 3); and a second website or store on any other platform.",

    /** Part 3: the store on the client's own Stripe. Terms, not scope. */
    paymentsSummary: "how the store and Stripe work",
    paymentsTitle: "the store and Stripe",
    paymentsIntro:
      "The site sells merchandise through a checkout page hosted by Stripe on your own Stripe account. These terms apply to that store and are part of the agreement.",
    payments: [
      {
        lead: "Your Stripe account.",
        text: "You own your own account with Stripe, the card processor. The site creates each checkout on that account using a key you set in the hosting project, and every sale settles to the bank account you designate, on Stripe’s schedule. glazedweb holds no money, takes no fee from any sale, and is not a party to the sale of any product. Stripe’s processing fees are set by Stripe, published by Stripe, and are your cost. You are responsible for Stripe’s terms and for the tax and reporting on your own sales.",
      },
      {
        lead: "Prices and products are your terms.",
        text: "The products, sizes and prices on the site are yours, set by you and entered by us at your direction. Prices resolve on the server from one file, so an order cannot carry a price the file does not hold. The first run is sold as pre-orders, and the site says so and names the shipping window you gave us.",
      },
      {
        lead: "Fulfillment is yours.",
        text: "The site emails you each order (item, size, buyer, shipping address, and a link to the payment in Stripe) and you place it with your printer. Shipping, returns and the goods themselves are between you and your customer. Handing orders to a printer automatically is quoted work if you want it later.",
      },
      {
        lead: "When the store is off.",
        text: "Without a Stripe key the buy button tells the visitor the store is not open yet and nothing is charged. You set the key and keep it current, and we will help.",
      },
      {
        lead: "The records and card data.",
        text: "Orders, customer names and addresses, and the record of each payment live in your Stripe account and are your content under Section 4(a). Card numbers are never entered on or stored by the site. If we ever part ways we hand over the whole project under Section 4(c), and your Stripe account, its history and its payouts remain yours.",
      },
      {
        lead: "Availability and responsibility.",
        text: "The store runs on Stripe and on the hosting the monthly fee covers, and Section 7 applies to it. glazedweb is not responsible for a lost shipment, a print error, a refund, or an order lost to a failed or misdirected payment.",
      },
    ],

    /** The project page, /build/ruintheparty (glaze/launch-page.md). Our boxes to tick. */
    project: {
      since: "2026-10-01",
      accepted: false,
      liveOnDomain: true,
      needs: [
        {
          id: "who",
          ask: "Your name, your title, and the registered name of whatever Ruin the Party is.",
          why: "They go on the agreement. Nothing else waits on this, and everything else waits on this.",
          done: false,
        },
        {
          id: "said",
          ask: "Who is behind Ruin the Party, as you want it said on the site, or not said.",
          why: "The site does not say today, because nobody has told us. One paragraph or one line.",
          done: false,
        },
        {
          id: "inbox",
          ask: "The inbox the contact and team forms should land in.",
          why: "Confirmed by you and actually watched by a person. A form that lands in a mailbox nobody opens is worse than no form.",
          done: false,
        },
        {
          id: "handles",
          ask: "Your Instagram and TikTok handles, and the email address to print.",
          why: "The footer links to placeholders today.",
          done: false,
        },
        {
          id: "fulfillment",
          ask: "Stock and ship it yourself, or print on demand.",
          why: "The store is built for either. The agreement names which, and the store does not switch on until it does.",
          done: false,
        },
        {
          id: "prices",
          ask: "The products and their prices.",
          why: "The five on the demo are samples. Yours go in one file and the page stops calling them samples that day.",
          done: false,
        },
        {
          id: "stripe",
          ask: "Your Stripe account, and the key set in the hosting project.",
          why: "Only you can open it. We will walk you through the one setting.",
          done: false,
        },
        {
          id: "photos",
          ask: "Photographs, if you have them, of real people who have agreed to be on the site.",
          why: "There are three places for them. The site does not wait for them.",
          done: false,
        },
        {
          id: "domain",
          ask: "Who holds ruintheparty.com, and the login when it is time to point it.",
          why: "Not needed until launch week.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. This is the step that decides the date, and it is the only step we cannot do for you.",
        },
        {
          title: "Forms pointed at your real inbox.",
          detail: "Done 2026-10-03, and tested by sending real messages through them.",
        },
        {
          title: "The store switched on.",
          detail: "Done 2026-10-03: your Stripe, your prices, a real test order placed and refunded. The first run sells as pre-orders.",
        },
        {
          title: "The domain moves.",
          detail: "Done 2026-10-03: ruintheparty.com points at the site.",
        },
        {
          title: "Search switched on.",
          detail: "Done 2026-10-03: ruintheparty.com is open to Google; the copy on our address stays hidden.",
        },
        { title: "Live.", detail: "Since 2026-10-03." },
      ],
      freebies: [],
      links: [
        { label: "The site", href: "https://ruintheparty.com", note: "Live on your domain since 2026-10-03." },
        { label: "The proposal", href: "https://ruintheparty.glazedweb.com/", note: "The letter this page came from." },
      ],
      monthlyIs: [
        "Send a text, get an edit. A new product, a new scenario, a changed number on the resources page.",
        "Hosting, security, backups, the domain, and the order emails.",
        "The resources page re-checked when a number changes, without being asked.",
      ],
    },
  },

  bates: {
    slug: "bates",
    client: "Bates’ Burgers",
    /** TODO Kevin: the registered entity. The site says Bates' Burgers, the register
     *  says BATES HAMBURGERS, and nothing public names an LLC. */
    clientLegal: "Bates’ Burgers",
    /** Tara Smith is general manager per the April 2025 fire coverage, "a daughter and
     *  granddaughter of the owners"; Barbara Bates owns both stores (their About page).
     *  TODO Kevin: confirm who signs. */
    contactName: "Tara Smith",
    contactTitle: "General Manager",
    /** TODO Kevin: no email address is published anywhere for Bates. */
    email: "",
    town: "Livonia, Michigan",
    /** Their own domain, on Squarespace today. It stays theirs; the site moves behind it. */
    domain: "batesburgers.com",
    exhibit: "Exhibit A: Bates’ Burgers, prepared 2026-10-26",
    /** A pitch. The demo is live at bates.glazedweb.com/demo; the letter is at /. */
    live: false,
    pitchUrl: "https://bates.glazedweb.com/",

    /** $3,500 build, $150 a month, ordering included (Kevin, 2026-10-26). Above the
     *  Baker's Dozen menu price because two stores and the ordering system are in it,
     *  below Dark Horse; Mike's Place with its ordering add-on folded in. The proposal
     *  page carries the same number. */
    buildFee: 3500,
    buildFeePaid: false,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates, backups, the domain renewal, and the edits you text us: a price, the hours, a holiday closure, a photo.",
    editExamples:
      "prices, hours, a photo, a line of copy, a holiday closure, a new carry out special.",

    scope: [
      "The site: home, menu, order ahead, catering, our story, locations, on batesburgers.com, the domain you already hold.",
      "Both stores, each with its own hours, phone, address and directions, and a live open-or-closed badge computed from the clock; holiday closures set once and shown everywhere.",
      "The menu in text with prices, readable by search engines as a menu, same prices on the menu page, the order page and the kitchen ticket.",
      "Online ordering for pickup at either store, built into the site: no order minimum, the food at the window price, a flat 99¢ order fee named before the customer pays, card payment on a processor account in your name, and the ticket printed in the kitchen on your existing printer path. SkyTab stays at the counter.",
      "Catering: a request form with the date, the count and the store, landing in your inbox, with a deposit step for orders over 100 burgers.",
      "Listings: a restaurant record for each store with hours, address, phone and menu in the form search engines read, a title and description on every page, and a pass over your Google Business Profile with you.",
      "Your text list and your online customer accounts kept in your name, exported from Shift4 where Shift4 allows it.",
      "The small studio credit in the footer, which on your site reads “Double Dipped by”.",
    ],
    notIncluded:
      "photography; copywriting beyond the pages listed; online card processing, which runs on your own processor account at that processor’s rates; the register, kitchen printer or any in-store hardware; delivery of any kind; printed materials; and a second website on any other platform.",

    /**
     * Part 3: online ordering and the order fee. The True North terms (Kevin, 9 Sep 2026),
     * rail-neutral. Bates rings SkyTab (Shift4); whether the online orders run on a Shift4
     * processing account or a Stripe account in their name is settled before cards go live,
     * and the clause says "your processor" so it is true either way.
     */
    moreTerms: [
      {
        title: "online ordering and the order fee",
        summary: "how online ordering and its fee work",
        intro:
          "Online ordering is part of this build. The site takes pickup orders for either store, paid in advance by card on a payment processor account in your name. These terms apply to that service from the day it is switched on and are part of the agreement.",
        items: [
          {
            lead: "Your processor account, your money.",
            text: "Orders placed on the website are paid through your own processor account and settle to the bank account you designate, on the processor’s schedule, exactly like a sale at the register. glazedweb holds none of the money from a sale, takes no percentage of any ticket, and is not a party to the sale of anything you make. Your card processing rate is whatever the processor charges you, shown in your own account, and is your cost, unchanged by us.",
          },
          {
            lead: "The order fee.",
            text: "A flat order fee of 99¢ is added at checkout to each order placed through the website, shown as its own line and named before the customer pays. The customer pays it; it is never deducted from your proceeds. It is collected by glazedweb as an application fee on that payment through our developer connection to your processor, and it is glazedweb’s revenue, covering the ordering service. It applies only to orders placed through the website. A phone order, a walk-up, and anything rung at the counter carry no fee, because none of them came through the site. There is no order minimum.",
          },
          {
            lead: "Tax and reporting.",
            text: "Sales tax on website orders is calculated and collected on your processor account under your own tax settings, on the items and, where Michigan requires it, on the order fee. You remain responsible for the tax and the reporting on your own sales, as you are for every register sale; glazedweb is responsible for the tax on its own fee revenue.",
          },
          {
            lead: "What the service is, and is not.",
            text: "Pickup only, paid in advance, on the menu you publish, inside the hours you set for each store. Connecting your processor account is scoped with you before it is switched on; nothing takes a card until you have said so and watched a test ticket print in the kitchen. Whether a pickup can be changed or refunded is your policy, stated on the site as you direct, and honored by you at the window.",
          },
          {
            lead: "Records, card data, and responsibility.",
            text: "Order records and customer contact details are your content under Section 4(a). Card numbers are never entered on or stored by the site; the card is entered on the processor’s form. If we part ways, your order history is already in your processor account and stays there with the rest of the project under Section 4(c). Section 7 applies to the ordering service as it does to the site: glazedweb is not responsible for a missed pickup, a wrong order, a refund, or an order lost to a failed or declined payment.",
          },
        ],
      },
    ],

    /**
     * THE BUILD PAGE, /build/bates (glaze/launch-page.md). Never restates scope; that is
     * Exhibit A above. `needs` boxes are OURS to tick. No tryIt list: the demo is static
     * and nothing on it leaves a trace they could go and find (the MI Gas precedent).
     */
    project: {
      since: "2026-10-26",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "Your name, your title, and the business’s registered name.",
          why: "They go on the agreement. Nothing else waits on this, and everything else waits on this.",
          done: false,
        },
        {
          id: "breakfast",
          ask: "A photo of the breakfast board, with today’s prices.",
          why: "It is the one menu of yours nobody has typed out anywhere online. The burger prices on the demo are the ones your SkyTab page prints; the breakfast items have no prices until this arrives.",
          done: false,
        },
        {
          id: "prices",
          ask: "Whether the SkyTab prices are the window prices.",
          why: "$2.33 for a hamburger and $4.63 for a large shake look like a percentage was added to a round board. If the window says something else, the site should say what the window says.",
          done: false,
        },
        {
          id: "inbox",
          ask: "The inbox the catering form should land in, and who reads it.",
          why: "No email address for Bates is published anywhere. A form that lands in a mailbox nobody opens is worse than no form.",
          done: false,
        },
        {
          id: "printer",
          ask: "Which printer the kitchen tickets come out of, at each store.",
          why: "Web orders print there, next to the counter tickets. We need its make and how it is connected; nothing about the register changes.",
          done: false,
        },
        {
          id: "shift4",
          ask: "What Shift4 bills you each month, and when the agreement renews.",
          why: "Online orders can run on a processor account of your choosing. Knowing the current numbers decides whether that is Shift4 or something else, and nothing is switched until you have the comparison.",
          done: false,
        },
        {
          id: "squarespace",
          ask: "The Squarespace login, or whoever has it.",
          why: "The domain points at Squarespace today. Moving it to the new site is a ten-minute change in that account, on launch day and not before.",
          done: false,
        },
        {
          id: "photos",
          ask: "The original photographs, and who is in the four on the About page.",
          why: "The demo uses the copies Squarespace serves. Originals look better, and the story page should name the people in it.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. This is the step that decides the date, and it is the only step we cannot do for you.",
        },
        {
          title: "Forms pointed at your real inbox.",
          detail: "And tested by sending real messages through them, not by trusting that they work.",
        },
        {
          title: "A test ticket prints in the kitchen.",
          detail: "Pay-at-the-window first, then card payment once your processor account is connected and you have watched one land.",
        },
        {
          title: "Live on batesburgers.com.",
          detail: "The site is deliberately hidden from Google today, because a copy of Bates on our address would compete with you for your own name. That comes off on launch day and not before.",
        },
        {
          title: "Listings repointed.",
          detail: "Google Business Profile, Yelp, Tripadvisor and Bing pointed at the new site, the same week.",
        },
      ],
      freebies: [
        {
          lead: "The blank page.",
          text: "If you would rather fix the current site than replace it, the plugin that hides every section is one line to remove in Squarespace. We will tell you which line, whether or not you buy anything else.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://bates.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "The teardown", href: "https://bates.glazedweb.com/audit", note: "Every measurement behind the proposal, with the screenshots." },
        { label: "The site", href: "https://bates.glazedweb.com/demo", note: "Where it lives until it is on batesburgers.com." },
      ],
      monthlyIs: [
        "Send a text, get an edit. Prices, hours, a photo, a holiday closure, a new special.",
        "Hosting, security, backups, the domain, and a person who answers when something looks wrong.",
        "The ordering kept running: the fee, the processor connection, the printer path, watched by us.",
      ],
    },
  },

  ease: {
    slug: "ease",
    client: "EASE Containers",
    /** TODO Kevin: the registered entity. The site says EASE Containers and TTC System,
     *  a testimonial says Party Time, Inc., and the staff email is at supplyyourparty.com. */
    clientLegal: "EASE Containers",
    /** Jason and Katy DeVine both sign the About page as owners; the Contact page lists
     *  Jason as Sales/Shipping/Owner. TODO Kevin: confirm who signs. */
    contactName: "Jason DeVine",
    contactTitle: "Owner",
    /** Published on their Contact page beside his name. */
    email: "jason@supplyyourparty.com",
    town: "Marshall, Michigan",
    /** Their own domain, on WordPress at Flywheel today. It stays theirs; the site moves behind it. */
    domain: "easedisposableboxes.com",
    exhibit: "Exhibit A: EASE Containers, prepared 2026-11-05, revised 2026-12-27",
    /** A pitch. The letter is in the ease repo (pitch/ease/index.html) with the demo beside
     *  it (demo/), served at ease.glazedweb.com and /demo once that project exists. */
    live: false,
    pitchUrl: "https://ease.glazedweb.com/",

    /** NOW: the store alone, $2,000 build + $150 a month (Kevin, 2026-12-02), which Jason
     *  took on 2026-12-09; the back office is a $1,500 add-on (part 4), so the two together
     *  are $3,500 + $150. Kevin's reasoning: the back office work is front-loaded. The letter
     *  at ease.glazedweb.com carries both prices.
     *  History: $3,500 + $150 for the store alone (Kevin, 2026-11-05, the Bates number);
     *  2026-11-30 to 2026-12-02 the back office sat inside that $3,500; Jason balked at it. */
    buildFee: 2000,
    buildFeePaid: false,
    /** Paid outside Stripe (lib/buildfee.js, offlineParts). Kevin 2026-12-10: Jason took
     *  the store alone and paid the $1,000 deposit by check, left at the flower shop the
     *  day after the 2026-12-09 meeting. The pages show half paid and sell only the balance. */
    buildFeePaidOffline: [{ amount: 1000, date: "2026-12-10", how: "check" }],
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    /** TODO Kevin: no cap is written on how much email the back office sends. A monthly
     *  newsletter to a list of EASE's size is far inside what the sending service charges
     *  nothing extra for; if a cap is wanted, it goes in this sentence. */
    monthlyCovers:
      "Hosting, SSL, security updates, backups, the order and quote emails, and the edits you text us: a price, a quantity break, a photo, a testimonial. Once the back office in part 4 is taken, the same fee covers it, its database and the email it sends, for everyone you give a sign-in, with no charge per person.",
    editExamples:
      "a price, a quantity break, a product photo, a testimonial, a line of copy.",

    scope: [
      /** Revised 2026-12-17 to Jason's own page designs (emailed 2026-12-16 and 17), which the
       *  demo now follows. The quantity-break table went with them: 10-packs in the cart,
       *  pallets by quote.
       *  Revised 2026-12-22 to his page notes of that day: the six industry pages, the shop
       *  box, the empties box and the kits are off the site at his request.
       *  Revised 2026-12-23 to his "Tailgate Page" mockup of that day: the Tailgating &
       *  Camping Kit is back, as one page and one product in the same cart.
       *  Revised 2026-12-26 to the store as built: there is no contact page (his designs
       *  have none; the phone number is on every page and the questions page answers the
       *  rest), so the word is out of the page list. The carton label code and the yearly
       *  reminder of the Order again line were built that day and stay as written.
       *  Revised 2026-12-27 to his email of that day ("We can get rid of anything related
       *  to the tailgating/camping product"): the kit is out of the page list and the cart. */
      "The site, built to the page designs and page notes you sent in December 2026: home, event boxes, 10-packs, custom printing, Who We Serve, Our Story, and the two quote forms. Also gallery, questions and blog. It goes on easedisposableboxes.com, the domain you already hold.",
      "One name on every page a customer sees: EASE Containers, unless you tell us another before the build starts.",
      "Event boxes in white and black, sold in packs of 10 from the cart at the prices you give us. A pallet goes to the quote form.",
      "Custom print: a request form carrying your published rules, taking the quantity, the sides, the colors and the art file, delivered to your inbox, and to the back office if you take it.",
      "The store: a page for each product, a cart, and checkout by card on your own Square account, with an order email to you for each sale, described in part 3.",
      "A checkout total that matches the product page, with shipping, handling and sales tax applied by the rules you give us, and terms, privacy and shipping pages written from your answers and linked at checkout.",
      /** Added 2026-11-05 at Kevin's direction ("maybe we could make it easier to reorder").
       *  Ruled by Kevin the same day: it stays inside the build fee (then $3,500, now $2,000),
       *  not priced separately.
       *  Standing orders are deliberately outside it (notIncluded). */
      "Order again: a button in every order email and a code for your carton label, each of which puts that customer’s last order back in the cart with no account or password, and one reminder email a year, before event season, to customers who have ordered, with a way to stop it.",
      "The quote form for pallets and custom print, delivered to your inbox, and to the customer’s record in the back office if you take it.",
      /** Added 2026-11-30 with the second letter (ease.glazedweb.com). Each line is a
       *  screen of the demo at ease.glazedweb.com/demo/office; the real one runs on the
       *  database at /app (ease repo, api/ and db/changes/). */
      "The back office, an add-on priced and described in part 4, built when you take it, at signing or later. It is a signed-in part of the site where each customer has one record holding their quotes, orders, emails, calls, notes and problems, newest first. Each person you name gets their own sign-in, as an owner or as staff. Staff do not see reports, settings or email, and cannot refund or cancel.",
      "In the back office, Today: a list of what needs doing, worked out from open requests, unanswered quotes, unpaid wins, unshipped orders and the reminders you set, with each line marked for the person who handles it, and emailed to each person each morning.",
      "In the back office, quotes: requests from the site and ones you write up by hand, priced with several lines, shipping and a deposit, and sent as a page your customer accepts and pays by card on your Square account, with the date it was opened and, if they say no, the reason they give.",
      "In the back office, orders: store orders and orders taken by phone in one list, split into waiting on payment, to ship and shipped, with tracking, cancellations and refunds recorded against the order, and a bill with a pay button for an unpaid phone order.",
      "In the back office, email: a message to one customer from their record, with saved emails you edit yourself; newsletters to groups you choose, from your own address and with your logo, with unsubscribe, email preferences, your postal address in the footer, and the opens and clicks for each; and the reorder email to customers who have not ordered in six months, which you see before it goes.",
      "Also in the back office: reminders, boards with your own stages, rules you set (a to-do when a quote is accepted, for example), fields of your own, a booking page, a call log, problems, reports, finding and merging duplicate customers, removing with a way to bring back, and your customer list as a spreadsheet download.",
      "With the back office, your HubSpot contacts brought into it from an export file, matched by email.",
      "Your five testimonials with their company names, the About story, and the gallery with a caption on every photograph.",
      "Search: a title and description on every page, a product record with price and availability for each box, the blog posts opened to search engines, and a redirect from every address the current site uses.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). */
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "the back office, unless the add-on in part 4 is taken, and with it, reading your whole inbox on its own (an email you forward is filed on the customer’s record), calling minutes or dialing through the site, live chat, connections to other software and AI tools; photography; the boxes themselves, their pricing and their fulfillment; freight and the shipping of any order; card processing, which runs on your own Square account at Square’s rates (part 3); copywriting beyond the pages listed; printed materials, including the carton label itself; standing or recurring orders; advertising; and a second website or store on any other platform.",

    /**
     * Part 3: the store on the client's own Square. Terms, not scope. The Ruin the Party
     * shape with Square in place of Stripe, because EASE already takes cards through
     * Square (the woocommerce-square plugin on the current site).
     *
     * TODO Kevin: whether a flat per-order fee applies. The proposal says "We take no
     * percentage of a sale" and is silent on a flat fee, and so is this, so either
     * ruling fits. If a fee is ruled in, it gets its own item here, in the Bates wording.
     */
    paymentsSummary: "how the store and Square work",
    paymentsTitle: "the store and Square",
    paymentsIntro:
      "The site sells your products through a checkout that takes cards on your own Square account. These terms apply to that store and are part of the agreement.",
    payments: [
      {
        lead: "Your Square account.",
        text: "You own your own account with Square, the card processor. The site takes each payment on that account through a connection you authorize, and every sale settles to the bank account you designate, on Square’s schedule. glazedweb holds no money, takes no percentage of any sale, and is not a party to the sale of any product. Square’s processing fees are set by Square, published by Square, and are your cost. You are responsible for Square’s terms and for the tax and reporting on your own sales.",
      },
      {
        lead: "Prices and products are your terms.",
        text: "The products, pack sizes, quantity breaks and prices on the site are yours, set by you and entered by us at your direction. Prices resolve on the server from one file, so an order cannot carry a price the file does not hold.",
      },
      {
        lead: "Shipping, handling and tax.",
        text: "What the checkout adds to a price follows the rules you give us in writing, and the product page says what the checkout charges. Sales tax is calculated under your own tax settings and remains your responsibility.",
      },
      {
        lead: "Fulfillment is yours.",
        text: "The site emails you each order (items, quantities, buyer, ship-to address, and a link to the payment in Square), and puts it in the back office if you take it, and you pack and ship it. Shipping, returns and the goods themselves are between you and your customer. Pallet and custom print requests arrive as quotes; the price and the freight on those are agreed between you and the buyer.",
      },
      {
        lead: "The records and card data.",
        text: "Orders, customer names and addresses, and the record of each payment live in your Square account and are your content under Section 4(a). Card numbers are never entered on or stored by the site; the card is entered on Square’s form. If we ever part ways we hand over the whole project under Section 4(c), and your Square account, its history and its payouts remain yours.",
      },
      {
        lead: "Availability and responsibility.",
        text: "The store runs on Square and on the hosting the monthly fee covers, and Section 7 applies to it. glazedweb is not responsible for a lost shipment, a damaged box, a refund, or an order lost to a failed or misdirected payment.",
      },
    ],

    /** Part 4: the back office as an add-on, the Mike's Place shape (its ordering add-on).
     *  The fix-versus-new line is Kevin's worry of 2026-12-02 written down: what we built
     *  is ours to keep working; anything new is scope. */
    moreTerms: [
      {
        title: "the back office",
        summary: "how the back office works and what it costs",
        intro:
          "The back office is an add-on to the site: a one-time $1,500, due when you ask for it, at signing or any time after. With it, the site and the back office together are $3,500. The monthly fee stays $150 and covers the back office from the day it is switched on. These terms apply to it from that day and are part of the agreement.",
        items: [
          {
            lead: "Your records.",
            text: "Your customers, quotes, orders, notes, the people you give a sign-in, and every email the back office sends are kept in the site’s database and are your content under Section 4(a). We do not sell or share them and use them only to run the site. Your customer list downloads as a spreadsheet from the back office at any time, and if we ever part ways the database goes with the rest of the project under Section 4(c).",
          },
          {
            lead: "Who signs in.",
            text: "Each person you name gets their own sign-in and chooses their own passcode, which nobody else, us included, ever sees. Owners decide who has a sign-in and whether they are an owner or staff, and turning someone off ends their access at once. Who you give a sign-in to is your responsibility.",
          },
          {
            lead: "The email you send.",
            text: "Newsletters and the reorder email go from your own address to the people on your list. The back office honors every unsubscribe and puts your postal address in each newsletter, as the CAN-SPAM Act requires. Who you email and what the email says are yours. We set up the sending records on your domain so your email reaches inboxes.",
          },
          {
            lead: "HubSpot.",
            text: "We bring your contacts in from a file you export from HubSpot. Your HubSpot account stays yours, and keeping or canceling it is your call; we never sign in to it.",
          },
          {
            lead: "Fixes, and new things.",
            text: "When something in the back office does not work as this exhibit describes it, we fix it at no charge. Something it does not do yet is a change of scope: a small one comes out of the included edits, and a larger one is quoted and approved by you before any work starts. The back office runs on the hosting the monthly fee covers, and Section 7 applies to it.",
          },
        ],
      },
    ],

    /** Three screens of the demo back office, taken 2026-11-30 with its sample customers
     *  (the same pictures as the second letter). */
    figures: [
      {
        src: "/agreement/ease/office-today.jpg",
        width: 1124,
        height: 820,
        alt: "The back office Today screen: tabs for Today, Quotes, Orders, Customers, Email, Boards, Reports and Settings; counts of to-dos, open quotes, paid orders waiting to ship and quiet customers; a call on the calendar; and the to-do list with Done, Price it and Ship it buttons, each line marked with who it is for.",
        caption: "With the back office, Today: what needs doing, worked out from your quotes and orders, with each line marked for the person who handles it.",
      },
      {
        src: "/agreement/ease/quote-phone.jpg",
        width: 780,
        height: 1688,
        alt: "A quote on a phone as the customer opens it: 500 custom printed event boxes at $5,450, shipping included, a 50 percent deposit, and an Accept this quote button.",
        caption: "A quote as your customer opens it, ready to accept and pay.",
      },
      {
        src: "/agreement/ease/customer-phone.jpg",
        width: 780,
        height: 1688,
        alt: "A customer's record on a phone: orders, lifetime spend, quote requests, buttons to write a quote or take an order, and every email newest first.",
        caption: "One customer, with every quote, order and email newest first.",
      },
    ],

    /**
     * THE BUILD PAGE, /build/ease (glaze/launch-page.md). Never restates scope; that is
     * Exhibit A above. `needs` boxes are OURS to tick. No tryIt list: the demo is static,
     * its cart lives in the visitor's browser, and nothing on it leaves a trace they could
     * go and find afterwards (the Bates and MI Gas precedent).
     */
    project: {
      since: "2026-11-05",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "Who signs, their title, and the business’s registered name.",
          why: "They go on the agreement. Nothing else waits on this, and everything else waits on this.",
          done: false,
        },
        {
          id: "name",
          ask: "The one name the site should carry.",
          why: "The current site uses EASE Containers, TTC System, Party Time and Supply Your Party. We have planned for EASE Containers. If it should be another, every page changes, so this comes early.",
          done: true,
        },
        {
          id: "prices",
          ask: "The 10-pack prices, white and black.",
          why: "The page you designed says $129.99 and $149.99, and your current store charges $139.99 and $169.99. Pallets are quoted, so these are the only event box prices the site needs.",
          done: false,
        },
        {
          id: "sixpack",
          ask: "The price of the 14.5 inch kraft six-pack.",
          why: "The order page says $59.99 with shipping included and the catering page says $29.99 plus UPS Ground. The new site has one page for that box and needs one answer.",
          done: false,
        },
        {
          id: "rules",
          ask: "Your shipping, handling and returns rules, and how you charge sales tax.",
          why: "The checkout will charge what the product page promises, and the four policy pages are written from these answers. If your accountant has a rule for orders shipped out of state, that is the rule we need.",
          done: false,
        },
        {
          id: "inbox",
          ask: "The inbox orders and quotes should land in, and who reads it.",
          why: "The Contact page lists four people and five addresses. A quote that lands in a mailbox nobody opens is worse than no form.",
          done: false,
        },
        {
          id: "photos",
          ask: "Product photographs: each box set up with a liner, in white, black and kraft, and one at a real event.",
          why: "Every product today has one photograph, and it is of the shipping carton. We will send the list of shots.",
          done: false,
        },
        {
          id: "label",
          ask: "Who prints your carton label, and the file it is printed from.",
          why: "The reorder code goes on it. We send the code as an image at whatever size the label needs.",
          done: false,
        },
        {
          id: "hubspot",
          ask: "If you take the back office: your contacts exported from HubSpot, as a file.",
          why: "They go into the back office before launch, matched by email, so your whole list is there on the first day and the HubSpot plan can stop.",
          done: false,
        },
        {
          id: "people",
          ask: "If you take the back office: who should have a sign-in, with each person’s email, and which of them are owners.",
          why: "Each person signs in as themselves. Owners see reports, settings and email; staff work the quotes, orders and customers. Each gets a one-time link to choose their own passcode.",
          done: false,
        },
        {
          id: "square",
          ask: "The connection to your Square account.",
          why: "The store takes cards on your Square account, in your name. You approve the connection from your own login, and nothing takes a card until you have watched a test order land.",
          done: false,
        },
        {
          id: "domain",
          ask: "The login for wherever easedisposableboxes.com is registered, or whoever has it.",
          why: "Not needed until launch week. Pointing the domain at the new site is a ten-minute change, on launch day and not before.",
          done: true,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. This is the step that decides the date, and it is the only step we cannot do for you.",
        },
        {
          title: "Forms pointed at your real inbox.",
          detail: "And tested by sending real messages through them, not by trusting that they work.",
        },
        {
          title: "The back office set up, if you took it.",
          detail: "Your people have their sign-ins, your HubSpot contacts are in, and you price one real request from it before anything goes live. If you start with the store alone, this step comes whenever you add it.",
        },
        {
          title: "A test order lands.",
          detail: "A real order placed by you on your own card, through your Square account, and refunded afterward. Nothing takes a card before that.",
        },
        {
          title: "Live on easedisposableboxes.com.",
          detail: "Every address the current site uses is redirected to its new page the same day, so a link or a Google result that works today works after launch.",
        },
        {
          title: "The old store switched off.",
          detail: "WordPress and Flywheel stay up until you have seen orders arrive on the new site. Canceling them is your call, from your login.",
        },
      ],
      freebies: [
        {
          lead: "The blog posts.",
          text: "Both are hidden from Google by one switch in the Yoast settings on your current site. We will tell you which one, whether or not you buy anything else.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://ease.glazedweb.com/", note: "The back office beside HubSpot, what we found on the current site, and what it costs. It stays up." },
        { label: "The site", href: "https://ease.glazedweb.com/demo", note: "Where it lives until it is on easedisposableboxes.com." },
        { label: "The back office", href: "https://ease.glazedweb.com/demo/office", note: "With sample customers, so everything can be clicked. Nothing is sent." },
      ],
      monthlyIs: [
        "Send a text, get an edit. A price, a quantity break, a photo, a testimonial.",
        "Hosting, security, backups, and a person who answers when something looks wrong.",
        "The store kept running: the Square connection, the checkout and the order emails, watched by us.",
        "With the back office, everyone you give a sign-in, with nothing charged per person.",
      ],
    },
  },

  centerstage: {
    slug: "centerstage",
    /** The name on the logo, the printed guide and the newsletter, and on the demo. Page
     *  titles, Google and Facebook still say Center Stage Dance Studio; which name goes
     *  forward is theirs. */
    client: "Center Stage The Dance Collective",
    /** TODO Kevin: the registered entity. Founded 1984 as Center Stage Dance Studio, the
     *  name families and Google know; nothing public names an LLC or a corporation. */
    clientLegal: "Center Stage Dance Studio",
    /** Blank on purpose (Kevin, 2026-11-13): Lisa DuBois founded the studio in 1984, but he
     *  believes she has since sold it, so she is not the signer. The agreement form opens with
     *  the name and title empty for whoever signs. TODO Kevin: the current owner. */
    contactName: "",
    contactTitle: "",
    /** Published on their contact page. Its own domain, centerstagetdc.org (registered
     *  2026-08-31), shows a Launching Soon page. */
    email: "info@centerstagetdc.org",
    town: "Battle Creek, Michigan",
    /** Their choice (Kevin, 2026-12-04): the site goes on centerstagetdc.org, and
     *  centerstageds.org, their domain since 2012 on GoDaddy's site builder, forwards to it.
     *  Both stay theirs. */
    domain: "centerstagetdc.org",
    exhibit: "Exhibit A: Center Stage The Dance Collective, prepared 2026-11-13",
    /** A pitch: the letter is at centerstage.glazedweb.com (/), the demo at /demo and the
     *  teardown at /audit, all noindex. */
    live: false,
    pitchUrl: "https://centerstage.glazedweb.com/",

    /** $2,000 build, $150 a month (Kevin, 2026-11-13): the menu's Baker's Dozen, kept for a
     *  dance studio. The proposal page carries the same numbers, anchored to Project Cost
     *  Estimator's published $3,650 for a US dance studio site. */
    buildFee: 2000,
    buildFeePaid: false,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates, backups, the domain renewal, the workroom, and the edits you text us: a class time, a closing, a date on the calendar, a photo.",
    editExamples:
      "a class time, a closing, a date on the calendar, a photo, a line of copy. News posts, newsletters and flyers are not edits; you post those yourselves in the workroom, as often as you like.",

    scope: [
      "The site: home, classes, get started, the season calendar, news, staff, Showteam and about, on centerstagetdc.org, which stays in your name.",
      "Every class from your printed season guide, by level, with its ages, day and time, written once and shown the same on the classes page and the home page.",
      "Your Compete Studio form, kept as it works today: a parent who finds a class fills it out, it comes into Compete Studio as a prospect, and the front desk confirms and reaches out. Every class has a button to it. Nothing is booked or paid on the site; billing stays in Compete Studio.",
      "The season calendar in text: closings, recital week and the days money comes off the card on file, each date ready to add to a phone’s calendar, and the whole season in one file.",
      "A new staff page: each teacher with a portrait, their name and role, what they teach, and a short bio written with them from the one they have now, so a parent sees who teaches their dancer at a glance.",
      "A news corner for studio updates, the newsletter and flyers: newest first, older posts kept in an archive. A post is a headline, a few lines, and a photo or a PDF.",
      "The workroom, a passcode-locked page of the site where you post to the news corner yourselves and upload the newsletter and flyers, as often as you like.",
      "Listings: a business record with your phone, your address and the name you choose, in the form search engines read, a title and description on every page, and a pass over your Google Business Profile with you.",
      "centerstageds.org forwarded to centerstagetdc.org, each old page to its new one, so links in old posts and printed pieces keep working.",
      "The small studio credit in the footer, which on your site reads “Double Dipped by”.",
    ],
    notIncluded:
      "photography; copywriting beyond the pages listed; Compete Studio or any other studio software; collecting or processing tuition, which stays in Compete Studio; printed materials; and a second website on any other platform.",

    /** No `project` block on purpose (Kevin, 2026-11-13: "sign the agreement, pay the build
     *  fee, and pay the monthly fee. thats all it needs to be"). /build/centerstage stays a
     *  404 and the letter's four Launch buttons go straight to /agreement/centerstage. */
  },

  cascarellis: {
    slug: "cascarellis",
    client: "Cascarelli's of Homer",
    /** TODO Kevin: the legal entity as registered, and the form. */
    clientLegal: "Cascarelli's of Homer",
    /** Blank on purpose. Erin Cascarelli-Sullivan and her brother Ryan own and run it
     *  together (the family, 2026-11-30), and which of them signs is not on file, so the
     *  form opens with the name and title empty. Kevin's contact is Erin's daughter, also
     *  Erin. TODO Kevin: the signer. */
    contactName: "",
    contactTitle: "",
    /** TODO Kevin: no address on file. Left empty, Checkout asks for one on its own page
     *  (see checkoutEmail in lib/stripe.js) and the accept form asks for one too. */
    email: "",
    town: "Homer, Michigan",
    /** Registered through Vercel by glazedweb on 2026-12-06, auto-renewing; www is the
     *  primary host and the bare domain forwards. cascarellis.com is held by someone else. */
    domain: "cascarellisofhomer.com",
    exhibit: "Exhibit A: Cascarelli's of Homer, prepared 2026-12-06",
    /** Live on cascarellisofhomer.com and open to search since 2026-12-06. Built as a spec
     *  build with permission; there was no proposal page, so no pitchUrl. */
    live: true,

    /** Kevin, 2026-12-06: "their build fee is 2000 - paid", outside the card buttons, so
     *  Stripe does not know and the flag below is the record. The menu's Baker's Dozen; an
     *  early quote on file had said about $1,500 and $100 a month. */
    buildFee: 2000,
    buildFeePaid: true,
    /** Kevin, 2026-12-06: $150 a month. The first month is $165 "because of the year long
     *  domain purchase", and he rebills the $15 each year for the renewal. So the domain is
     *  NOT inside the monthly fee on this order, unlike the house line "domain renewal
     *  where we hold it": monthlyCovers leaves it out and domainNote says how it is billed. */
    monthly: 150,
    /** One-time lines on the first monthly payment (see firstInvoiceExtras below).
     *  `name` is the line on Stripe's checkout and receipt; `label` finishes the sentence
     *  "$15, one time, for ..." on the agreement page and in the acceptance record. */
    firstInvoice: [
      {
        name: "Domain registration: cascarellisofhomer.com, first year",
        label: "the first year of cascarellisofhomer.com",
        amount: 15,
      },
    ],
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates, backups, and the Scooplist account behind the drinks lists. The domain renewal is billed separately, once a year.",
    /** Finishes the price table's domain row and goes into the acceptance record. The
     *  yearly rebill is by hand (Kevin invoices it); nothing in the pay rail repeats it. */
    domainNote:
      "We registered it for you on 6 December 2026. It costs $15 a year. The first year is on your first monthly payment, and each renewal is billed once a year after that.",
    editExamples:
      "a price, your hours, a photo, a dish, a line of copy. What is on tap is not an edit; you change that yourselves in Scooplist, as often as you like.",

    scope: [
      "The site: home, menu, drinks, nuts, reservations, about, contact and employment, on cascarellisofhomer.com.",
      "Your 2026 printed menu on the menu page: every section, dish, description and price, the nut mark on the dishes that carry it, and the boxed dishes boxed.",
      "The drinks page: taps, wine, cocktails, whiskey and the zero-proof list, read from your Scooplist account. You change what is pouring from a phone and the website follows within a minute.",
      "The nuts page: each nut at its quarter, half and one pound price, and the number to call to order. Nothing is sold through the website.",
      "Reservations for holiday parties and groups of 8 to 45, the banquet room and the patio, by phone.",
      "The family history on the about page, 1897 to today, written from your own account and corrected by you.",
      "The open or closed line at the top of every page, read from your hours and the clock in Homer.",
      "Your photographs prepared for the web, and your round badge with the red tomato as the logo.",
      "Search, maps, structured data and link previews set up, and the site opened to Google on launch day.",
      "The domain cascarellisofhomer.com, registered for you on 6 December 2026.",
      "The small studio credit in the footer, which on your site reads “Double Dipped by”.",
    ],
    notIncluded:
      "photography; copywriting beyond the pages listed; online ordering, and selling the nuts through the website, which you chose to leave for later and which is quoted separately when you want it; point of sale or in-store hardware; printed materials; and a second website on any other platform.",

    /** Part 3: the master agreement has no clause for a live data feed or for who owns
     *  the drinks library. Same shape, clause for clause, as True North's and Copper's. */
    paymentsSummary: "how the drinks feed and your data work",
    paymentsTitle: "the drinks feed and your data",
    paymentsIntro:
      "The drinks lists on your website are fed by Scooplist, the board app we run, from the list you keep at the bar. These terms apply to that feed and are part of the agreement.",
    payments: [
      {
        lead: "The drinks data belongs to you.",
        text: "The library, every drink, every description and photo you add, and the record of what was on tap and when are your content under Section 4(a). We do not sell it, and we do not use it for anything but running your site.",
      },
      {
        lead: "You can take it out whenever you want.",
        text: "Scooplist will hand you the whole library and every board entry ever recorded, as one file, at any time, from a button in your own account.",
      },
      {
        lead: "The feed is an enhancement, never a dependency.",
        text: "If Scooplist is slow or unreachable, the website shows the drinks lists as they were last copied from your printed lists, and nothing on the page breaks. We do not promise the feed is never down. We do promise your website does not go down with it.",
      },
      {
        lead: "The account, and what happens if we part ways.",
        text: "glazedweb holds the Scooplist account for you and it is covered by the monthly fee. If either of us ends the agreement, we hand you the complete export of your drinks library and board history along with the rest of the project under Section 4(c), and the Scooplist account closes thirty days after. The export is yours to keep and to load anywhere.",
      },
      {
        lead: "Availability.",
        text: "The feed and the boards run on the same hosting and services the monthly fee covers, and Section 7 applies to them the same way it applies to the site.",
      },
    ],

    /** No `project` block: the site is built, paid for and live, so there is nothing for a
     *  build page to track and /build/cascarellis stays a 404. */
  },

  gathering: {
    slug: "gathering",
    /** The Gathering's website, one of two for Jason and Katy DeVine; the other is The
     *  Linden's, the `linden` row below. Katy asked for each to have its own site (by text
     *  to Kevin, 2026-12-07) and Kevin ruled two agreements the same day ("I would say 2
     *  agreements"), so each site has its own row, agreement, build page and monthly. */
    client: "The Gathering",
    /** TODO Kevin: the registered entity. Nothing public names one for the venue. Their
     *  earlier site (Wayback Machine, May 2024) says "DeVine Ventures" and "DeVine &
     *  Company"; DeVine Ventures LLC is the mailing name on the DeVine's price list. First
     *  item on the needs list below. */
    clientLegal: "The Gathering Event Venue",
    /** Katy asked for the quote (2026-12-07). The Google reviews name Katy and Jason as the
     *  hosts. TODO Kevin: who signs. */
    contactName: "Katy DeVine",
    contactTitle: "Owner",
    /** TODO Kevin: no address is published for the venue today. Left empty, the accept form
     *  asks for one. The DeVine's row uses the shop's Gmail; do not assume it is the same
     *  inbox. */
    email: "",
    town: "Marshall, Michigan",
    /** The new address, ruled by Kevin 2026-12-17 and bought on our Vercel account at $11.90
     *  a year. Its first year goes on her first monthly payment (firstInvoice below). The
     *  old one, thegatheringinmarshallmi.com, is being dropped and is no longer theirs
     *  (Kevin, same day). It still forwards to a for-sale page on cwdesigning.com, and
     *  Google, Facebook, Birdeye and eventplanner.net still print it.
     *  TODO Kevin: who pays the renewals. Nothing here or in the letter says. */
    domain: "thegatheringmarshall.com",
    domainNote:
      "We registered it for you. Its first year, $11.90, is on your first monthly payment. It replaces thegatheringinmarshallmi.com.",
    /** Kevin, 2026-12-17: Katy "is charged in her first monthly installment for the cost of
     *  the domain and then is dropped back to the 150 after that first payment". So the
     *  first payment is $161.90. */
    firstInvoice: [
      {
        name: "Domain registration: thegatheringmarshall.com, first year",
        label: "the first year of thegatheringmarshall.com",
        amount: 11.9,
      },
    ],
    exhibit: "Exhibit A: The Gathering, website, prepared 2026-12-07",
    /** A pitch. Letter at gathering.glazedweb.com, the demo at /demo. Nothing sent. */
    live: false,
    pitchUrl: "https://gathering.glazedweb.com/",

    /** $2,000 build and $150 a month. Kevin, 2026-12-07, first: "the quote will be 2000 and
     *  150/mo. I am thinking bc she is a reoccuring customer", then, once she asked for two
     *  sites: "we will do each site 2k and each 150/mo". The letter carries the same numbers.
     *  No back office: Kevin, 2026-12-07, "remove the back office as an option for these
     *  proposals". Date requests arrive by email and every change to the site comes through
     *  us, inside the usual 2 hours a month. */
    buildFee: 2000,
    /** Paid in full by check. Kevin, 2026-12-26: "the gathering build fee has been paid, fyi",
     *  then "katy paod for the gathering build fee via check to me". He gave no date, and
     *  buildFeePaidOffline needs one (lib/buildfee.js), so it is the hand flag. */
    buildFeePaid: true,
    /** The monthly may start today, before the site is opened to Google. Kevin, 2026-12-22:
     *  she will "just pay me the monthly 150 for the linden and 150 for the gathering"; and
     *  2026-12-26 he asked for the link to The Gathering’s monthly to send to Katy. Delete
     *  this once `live` is true. */
    monthlyNow: true,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates and backups, the date-request emails, and the edits you send us: a rate, a holiday closure, a new photograph.",
    editExamples:
      "a rate, a date on the calendar, a holiday closure, a new photograph, a line of copy.",

    scope: [
      "The Gathering’s site: home, the space, events, a calendar, rates and booking, ask about a date, and visit, in the venue’s look, on an address that is yours.",
      "The date form: name, phone number, the day, the head count and the extras wanted, delivered by email to the inbox you choose.",
      "A calendar of the events anyone can come to. You send us a date, we put it up, and it takes itself down the day after.",
      /** Jason, 2026-12-22 (forwarded by Katy): no rates on the site, and no word that any
       *  are coming. People call him or send the date form. */
      "A rates and booking page that lists the extras a host can add and how booking works. It prints no price, as you asked, and tells people to call Jason or send the date form.",
      "A link to The Linden’s site and one back from it, since the lounge is inside the venue.",
      "Listings: an event venue record in the form search engines read, a title and description on every page, and the website link and hours corrected with you on Google, Facebook, Birdeye, eventplanner.net and The Knot.",
      "The address: thegatheringmarshall.com, registered for you and pointed at the site.",
      "Photographs: the ones you send us sized and placed, each used only with your OK.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). */
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "an owner sign-in for changing the site yourself; a calendar of booked days; ticket sales for dinners or classes; card payments or deposits taken through the site; an online shop; the earlier address, thegatheringinmarshallmi.com; copywriting beyond the pages listed; printed materials; The Linden’s website, which has an agreement of its own; and a site on any other platform.",

    /**
     * THE BUILD PAGE, /build/gathering (glaze/launch-page.md). Never restates scope; that is
     * Exhibit A above. `needs` boxes are OURS to tick. No tryIt list: the demo is static and
     * nothing on it leaves a trace.
     */
    project: {
      since: "2026-12-07",
      accepted: true, // Katy, 2026-12-29, from the acceptance email (agr_my8wzm5gcokvf1)
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "The registered name of the business that owns the venue.",
          why: "You accepted the agreement as Katy DeVine, Owner, on December 29. The registered name goes on our records, and nothing else waits on it. Tell us whether the venue is the same company as the flower shop or its own.",
          done: false,
        },
        {
          id: "reopening",
          ask: "The day the room reopens: January 15, 2027.",
          why: "You sent it on December 27 and the site says so. You corrected the November 26 Facebook post on December 29.",
          done: true,
        },
        {
          id: "rates",
          ask: "A read of the list of extras, and your three packages once they are settled.",
          why: "The site prints no price and tells people to call Jason, as he asked. The events page says to call him for custom packages and names none.",
          done: false,
        },
        {
          id: "room",
          ask: "Whether about 50 is still right for inside, how many it holds standing, and whether the tables and chairs inside come with the room.",
          why: "The site says about 50 inside and 32 outside, and lists the round tables and chairs on the lawn as an extra.",
          done: false,
        },
        {
          id: "calendar",
          ask: "For each of your five dinners: the time, the ticket price, how many seats there are and one line about it. Your classes too, when they are set.",
          why: "The five dates you sent on December 27 are on the site, and the examples are gone.",
          done: false,
        },
        {
          id: "old",
          ask: "What from the earlier site is coming back: the ticketed dinners, the workshops, the incubator kitchen.",
          why: "Search engines still list those pages. What is still true gets a place on the new site, and the rest stops being promised.",
          done: false,
        },
        {
          id: "story",
          ask: "A read of the paragraph about the two of you, and anything you want changed.",
          why: "It is taken from the Our Story page of your earlier site, which was written in 2024.",
          done: false,
        },
        {
          id: "inbox",
          ask: "The email address date requests should go to: Jason's Party Time address.",
          why: "You named it on December 29. The form is built, and it starts sending once we switch it on.",
          done: true,
        },
        {
          id: "photos",
          ask: "A few photographs of the room in January, and the name of any photographer to credit.",
          why: "The ones you sent on December 17 are on the site now, and they have Christmas decorations in them. The pictures you sent of your brown chairs on the lawn and the garden arch are on the site too.",
          done: false,
        },
        {
          id: "google",
          ask: "Ten minutes with you signed in to your Google Business profile.",
          why: "To fix the website link. You stay the owner of the listing.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is paid, so the monthly plan starts from the same page whenever you are ready.",
        },
        {
          title: "The address.",
          detail: "thegatheringmarshall.com is registered for you and already opens the demo. Your Google listing, Facebook and The Knot will all point to it.",
        },
        {
          title: "Content in.",
          detail: "The list above. It is the only step we cannot do for you.",
        },
        {
          title: "The date form, pointed at your real inbox.",
          detail: "And tested by sending real requests through it, not by trusting that it works.",
        },
        {
          title: "The Gathering goes live.",
          detail: "On thegatheringmarshall.com. The demo is deliberately hidden from Google today. That comes off on launch day.",
        },
        {
          title: "Google and the listings.",
          detail: "The website link corrected the week the site goes up, then Facebook, Birdeye, eventplanner.net and The Knot.",
        },
      ],
      freebies: [
        {
          lead: "The for-sale link, taken down.",
          text: "The website link on your Google listing and on The Gathering’s Facebook profile opens another company’s for-sale page. We walk you through taking it off both on the phone, whether or not anything else here goes ahead.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://gathering.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "The Gathering’s site", href: "https://gathering.glazedweb.com/demo", note: "Where it lives until it is on your own address." },
        { label: "The Linden’s build page", href: "https://www.glazedweb.com/build/linden", note: "The lounge’s site has a page and an agreement of its own." },
      ],
      monthlyIs: [
        "Send a change, get an edit. A rate, a holiday closure, a new photograph.",
        "Hosting, security, backups, and a person who answers when something looks wrong.",
        "Your Google listing and your site kept saying the same thing.",
      ],
    },
  },

  linden: {
    slug: "linden",
    /** The Linden's website, the second of two for Jason and Katy DeVine (see the
     *  `gathering` row above). The lounge is inside The Gathering at 800 Industrial Road and
     *  opened 2026-11-28. The printed card says "The Linden, a botanical lounge, at The
     *  Gathering Venue"; her own posts and the Google listing say "The Linden Lounge". */
    client: "The Linden",
    /** TODO Kevin: the registered entity. Nothing public names one for the lounge, and it
     *  may be the same company as the venue. First item on the needs list below. */
    clientLegal: "The Linden Lounge",
    /** TODO Kevin: who signs. */
    contactName: "Katy DeVine",
    contactTitle: "Owner",
    /** TODO Kevin: no address is published for the lounge. Left empty, the accept form asks
     *  for one. */
    email: "",
    town: "Marshall, Michigan",
    /** Chosen by Kevin 2026-12-17 and bought on our Vercel account at $11.90 a year. Its
     *  first year goes on her first monthly payment (firstInvoice below). It replaces the
     *  thelindenmarshall.com suggestion, which was never registered.
     *  TODO Kevin: who pays the renewals. Nothing here or in the letter says. */
    domain: "thelindenlounge.com",
    domainNote:
      "We registered it for you. Its first year, $11.90, is on your first monthly payment.",
    /** Kevin, 2026-12-17: "charge katy the 150/mo plus the cost of the domain for the first
     *  month. just like were doing w the gathering one". So the first payment is $161.90. */
    firstInvoice: [
      {
        name: "Domain registration: thelindenlounge.com, first year",
        label: "the first year of thelindenlounge.com",
        amount: 11.9,
      },
    ],
    exhibit: "Exhibit A: The Linden, website, prepared 2026-12-07, revised 2026-12-22",
    /** Not launched: the site is up at thelindenlounge.com but hidden from Google, and the
     *  content list is open. The letter is shared with The Gathering's row and lives at
     *  gathering.glazedweb.com. */
    live: false,
    pitchUrl: "https://gathering.glazedweb.com/",

    /** $2,000 build and $150 a month, the same as The Gathering's site. Kevin, 2026-12-07:
     *  "we will do each site 2k and each 150/mo". No back office (Kevin, same day: "remove
     *  the back office as an option for these proposals"): the menu, the prices and the
     *  hours change through us, inside the usual 2 hours a month. */
    buildFee: 2000,
    buildFeePaid: false,
    /** Kevin, 2026-12-22: "we are goin to keep the linden site live and connected to the
     *  gathering site. she is going to hold off on the build fee and just pay me the monthly
     *  150 for the linden ... going to reassess the linden as a business in 3 to 6 months and
     *  if its legit and still going she will pay me the 2k build fee." So the build row
     *  shows this sentence and no pay button, and the monthly may start today (monthlyNow).
     *  The last clause is the published terms' own rule on ownership. When the fee comes
     *  due, delete buildFeeHold and the build buttons return.
     *  TODO Kevin: nothing here says what happens if the lounge has closed by then. */
    buildFeeHold:
      "Not due now. We look at the lounge together between March and June 2027, and if it is still going, the build fee is due then, by card here or by invoice. Until then the site runs on the monthly fee alone, and it becomes yours when the build fee is paid.",
    monthlyNow: true,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates and backups, and the edits you send us: a new season’s menu, a price, the hours, a holiday closure, a new photograph.",
    editExamples:
      "a new season’s menu, a price, the hours, a holiday closure, a new photograph.",

    scope: [
      "The Linden’s site: a front page, the menu, the lounge, and visit, in the deep green of its printed card, on an address of its own.",
      "The menu: every drink and price typed out from your printed menu, readable on a phone and by search engines.",
      "The hours in one place, with a line on every page that says whether the lounge is open by the clock in Marshall.",
      "A link to The Gathering’s site and one back from it, since the lounge is inside the venue.",
      "Listings: a lounge record in the form search engines read, a title and description on every page, and a Google listing of its own for The Linden set up with you.",
      "The address: thelindenlounge.com, registered for you and pointed at the site.",
      "Photographs: one morning in the lounge for the drinks and the bar, each picture used only with your OK.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). */
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "an owner sign-in for changing the site yourself; ordering ahead; ticket sales for classes; the register at the bar, which stays on Square; card payments taken through the site; an online shop; copywriting beyond the pages listed; printed materials; The Gathering’s website, which has an agreement of its own; and a site on any other platform.",

    /**
     * THE BUILD PAGE, /build/linden (glaze/launch-page.md). Never restates scope; that is
     * Exhibit A above. `needs` boxes are OURS to tick. No tryIt list: the demo is static.
     */
    project: {
      since: "2026-12-07",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "The name the agreement should carry: yours, and the registered name of the business that owns the lounge.",
          why: "They go on the agreement, and nothing else waits on them. Tell us whether the lounge is the same company as the venue or its own.",
          done: false,
        },
        {
          id: "hours",
          ask: "The lounge’s hours from January, and the days it closes because the room is booked.",
          why: "Your posts have given four sets of hours since November 26. The demo prints December’s, which match Google. January’s go on the site and into Google the day you set them.",
          done: false,
        },
        {
          id: "logo",
          ask: "The Linden’s logo file.",
          why: "The mark on the demo is a photograph of your printed card.",
          done: false,
        },
        {
          id: "menu",
          ask: "A read of the menu on the demo against the one on the bar.",
          why: "It was typed from a photograph of your printed menu, and we corrected one spelling.",
          done: false,
        },
        {
          id: "story",
          ask: "A few sentences on why you opened The Linden and where the name comes from.",
          why: "The site has a page about the lounge, and that reads better in your words than in ours.",
          done: false,
        },
        {
          id: "phone",
          ask: "Whether the lounge answers the venue’s number or has one of its own.",
          why: "The demo prints the venue’s number.",
          done: false,
        },
        {
          id: "photos",
          ask: "A morning that suits you for photographs, and the originals of the ones in your Facebook posts.",
          why: "The demo uses the pictures from those posts, which are smaller copies.",
          done: false,
        },
        {
          id: "google",
          ask: "Ten minutes with you signed in to your Google Business profile.",
          why: "To set up The Linden’s own listing, with its own hours and its own website link. You stay the owner.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The monthly plan starts from the same page. The build fee is on hold until we look at the lounge together between March and June 2027.",
        },
        {
          title: "The address.",
          detail: "thelindenlounge.com is registered for you and already opens the site. The Linden’s own Google listing and Facebook will point to it.",
        },
        {
          title: "Content in, and the photo morning.",
          detail: "The list above. It is the only step we cannot do for you.",
        },
        {
          title: "Google can find it.",
          detail: "The site is open at thelindenlounge.com and deliberately hidden from Google today. That comes off when the list above is in and you say go.",
        },
        {
          title: "Its own Google listing.",
          detail: "Set up with you the same week, with the lounge’s hours and the new address.",
        },
      ],
      freebies: [
        {
          lead: "The hours on your announcement.",
          text: "Your November 26 post still gives the first hours, Mondays included, and it is the one most people saw. We walk you through editing it on the phone, whether or not anything else here goes ahead.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://gathering.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "The Linden’s site", href: "https://thelindenlounge.com/", note: "Open now, at its own address." },
        { label: "The Gathering’s build page", href: "https://www.glazedweb.com/build/gathering", note: "The venue’s site has a page and an agreement of its own." },
      ],
      monthlyIs: [
        "Send a change, get an edit. A new season’s menu, a price, the hours, a new photograph.",
        "Hosting, security, backups, and a person who answers when something looks wrong.",
        "Your Google listing and your site kept saying the same thing.",
      ],
    },
  },

  burmacenter: {
    slug: "burmacenter",
    /** The Burma Center, Springfield MI: a cold pitch (we reached out), the six-section
     *  letter at burmacenter.glazedweb.com, the demo at /demo. Research and every finding's
     *  source are in hershock48/burmacenter README.md. Nothing sent. */
    client: "Burma Center",
    /** The legal name printed on their site and their Form 990s. */
    clientLegal: "Burmese American Initiative, Inc.",
    /** Kevin, 2026-12-09: the letter is addressed to the executive director. TODO Kevin:
     *  who signs; a nonprofit's board may need to approve. */
    contactName: "Christina Khim",
    contactTitle: "Executive Director",
    /** Her address on their staff page. TODO Kevin: confirm she wants the agreement there
     *  and not office@. */
    email: "ck@burmacenterusa.org",
    town: "Springfield, Michigan",
    /** Registered 2015 through Tucows, renews 2027-04-08. Staff email is Microsoft 365 on
     *  the same address, so the move touches the website records only. */
    domain: "burmacenterusa.org",
    domainNote:
      "Your staff email runs on this address through Microsoft 365. Moving the website changes the records that point at the site and leaves the email records alone.",
    exhibit: "Exhibit A: Burma Center, website, prepared 2026-12-09",
    live: false,
    pitchUrl: "https://burmacenter.glazedweb.com/",

    /** $2,000 build and $150 a month. Kevin, 2026-12-09: "the cost will be 2000 and
     *  150/mo." The letter carries the same numbers, plain, with no anchor. */
    buildFee: 2000,
    buildFeePaid: false,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates and backups, the rental and interpreter request emails, and the edits you send us, each on the site within one business day: a new THRIVE season, the Friendraiser date, a translated page.",
    editExamples:
      "a new THRIVE season, the Friendraiser date, a translated page your staff wrote, a new photograph.",

    scope: [
      "The Burma Center’s site: home, how we help, rent a space, languages, about, and give, on burmacenterusa.org.",
      "The rental request form: the space, the date, the size of the group, a name and a phone number, delivered by email to the inbox you choose.",
      "The interpreter and translation request form for partners, delivered the same way.",
      /** Kevin, 2026-12-09: the menu and home page in four languages moved into the build.
       *  Their staff write the words; we build the pages. */
      "The menu and the home page in Burmese, Falam, Hakha and Tedim/Zomi, built from the words your staff write, and a page for each language holding every translated document you have today.",
      "Staff and board with the right email beside each name, and every annual report and Form 990.",
      "Listings: a nonprofit record in the form search engines read, a real title and description on every page, old pages taken off the list Google reads, and old page addresses pointed at the right new pages.",
      "Photographs: the ones on your current site, sized and placed, and any you send us.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). */
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "writing the translations (your staff write them; the menu and home page in four languages are in the build, and putting up any other page they translate is part of the monthly); rental payments or deposits taken through the site; a booking calendar; donation processing beyond linking your Zeffy form; an online shop; copywriting beyond the pages listed; printed materials; and a site on any other platform.",

    /**
     * THE BUILD PAGE, /build/burmacenter (glaze/launch-page.md). Never restates scope; that
     * is Exhibit A above. `needs` boxes are OURS to tick. The full question list lives on
     * the demo at /demo/before-launch; these are the items that gate launch.
     */
    project: {
      since: "2026-12-09",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "Who signs for the Burma Center, and whether the board approves first.",
          why: "It goes on the agreement, and nothing else waits on it.",
          done: false,
        },
        {
          id: "domain",
          ask: "Who has the login for burmacenterusa.org.",
          why: "We need it for ten minutes at launch to point the address at the new site. Your email records are not touched.",
          done: false,
        },
        {
          id: "questions",
          ask: "Answers to the before-launch list on the demo.",
          why: "Each dashed tag on the demo links to one question: which photograph shows which room, this year’s numbers, the THRIVE and class details, the board titles.",
          done: false,
        },
        {
          id: "rates",
          ask: "Whether rental prices go on the site, and if so, the rates.",
          why: "With a starting price a request arrives already knowing the cost. Without one, the form still collects everything Rita needs in one message.",
          done: false,
        },
        {
          id: "inbox",
          ask: "The inbox each form should land in: rentals, and interpreter requests.",
          why: "Rentals go to Rita today. Tell us who reads interpreter requests.",
          done: false,
        },
        {
          id: "translations",
          ask: "The words for the menu and the home page in Burmese, Falam, Hakha and Tedim/Zomi.",
          why: "They are in the build. Your staff write them and we build the pages. Any other page they translate later goes up as part of the monthly.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. It is the only step we cannot do for you.",
        },
        {
          title: "The forms, pointed at your real inboxes.",
          detail: "And tested by sending real requests through them, not by trusting that they work.",
        },
        {
          title: "The Burma Center goes live.",
          detail: "On burmacenterusa.org, with staff email working the whole time and the old page addresses pointed at the new pages. The demo is deliberately hidden from Google today. That comes off on launch day.",
        },
        {
          title: "Google.",
          detail: "Your Google listing pointed at the new site, and the old pages dropped from search as Google rereads the site.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://burmacenter.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "The Burma Center’s site", href: "https://burmacenter.glazedweb.com/demo", note: "Where it lives until it is on burmacenterusa.org." },
        { label: "Before launch", href: "https://burmacenter.glazedweb.com/demo/before-launch", note: "The questions only your team can answer." },
      ],
      monthlyIs: [
        "Send a change, get an edit. A new THRIVE season, the Friendraiser date, a translated page.",
        "Hosting, security, backups, and a person who answers when something looks wrong.",
        "Your Google listing and your site kept saying the same thing.",
      ],
    },
  },

  titleresource: {
    slug: "titleresource",
    /** Title REsource Agency, 26 offices in Michigan and northern Indiana, the title
     *  partner of the brokerage Kevin is an agent with. A cold pitch through the owner
     *  (Kevin's lever, 2026-12-11): the six-section letter at titleresource.glazedweb.com,
     *  the demo at /demo. Research and every finding's source are in
     *  hershock48/titleresource README.md. Nothing sent.
     *
     *  RESPA: Kevin refers buyers to title companies, so this is priced at our standard
     *  rate (the same $4,500 + $195 as Dark Horse), scoped in writing, and never tied to
     *  where any buyer closes. No free agent sites or agent marketing in any version. */
    client: "Title REsource Agency",
    /** Their own privacy policy: "West Michigan Realtors Title Company, LLC dba Title
     *  REsource Agency". */
    clientLegal: "West Michigan Realtors Title Company, LLC",
    /** Kevin, 2026-12-11: "His name is Mike Cole." Public profiles list him as President,
     *  so the signature box starts there; he can change it when he signs. */
    contactName: "Mike Cole",
    contactTitle: "President",
    /** TODO Kevin: no owner address is published anywhere. */
    email: "",
    town: "Grand Rapids, Michigan",
    /** Registered 2014 at GoDaddy, renews 2028-04-04. Staff email is Microsoft 365 on the
     *  same address, so the move touches the website records only. */
    domain: "titlera.com",
    domainNote:
      "Your staff email runs on this address through Microsoft 365. Moving the website changes the records that point at the site and leaves the email records alone.",
    exhibit: "Exhibit A: Title REsource Agency, website, prepared 2026-12-11",
    live: false,
    pitchUrl: "https://titleresource.glazedweb.com/",

    /** $4,500 build and $195 a month. Kevin, 2026-12-11: "Yes to pricing suggestion."
     *  The letter carries the same numbers: $6,840 the first twelve months, $2,340 a
     *  year after. */
    buildFee: 4500,
    buildFeePaid: false,
    monthly: 195,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates and backups, the order and contact forms, and the edits any office sends us, each on the site within one business day: a new closer, an office’s hours, a change to your wire rule.",
    editExamples:
      "a new closer, an office’s hours, an office that moves, a new line in your wire rule, a new underwriter.",

    scope: [
      "Title REsource Agency’s site on titlera.com: home, order a title, offices, your closing, wire safety, who we serve, about and contact.",
      "A page for each of your 26 offices: address, phone, fax, directions, hours that say whether the office is open right now, the people who work there, a button that saves the office’s real number to a phone’s contacts, an order button that goes straight to that office, and a button that asks customers for a Google review, each with its own title and the office record search engines read.",
      "The order form: about twenty questions in five steps a phone can finish, sent to the office nearest the property’s town unless the sender picks another, delivered by email to that office with a copy and a reference number to the sender. A half-finished order and the sender’s own details can stay on the sender’s device for next time. It asks for no Social Security or bank account numbers, and the site keeps no database of orders.",
      "An office finder: all 26 offices on a map and by region, a town search that names the office for a property, and a button that lists the offices nearest the visitor.",
      "Your closing: the steps from offer to keys for buyers and sellers, what title insurance covers, what to bring, and Track your closing on every page, opening your Qualia Connect sign-in. An agent can send the guide to a buyer from the page, and it prints as a handout.",
      "Wire safety: your rule in your own words near the top of every page, and a page of its own with a short check anyone can run on an email or text about money, the steps before any wire, a section for sellers on protecting their sale money, the warning signs, and what to do if money already went out. It can be sent and printed the same way.",
      "Who we serve, with the answers lenders check for and a path each for buyers and sellers, our story and underwriters, each testimonial once, careers and useful links.",
      "Listings: a company record and an office record for each office in the form search engines read, a real title and description on every page, and every old page address pointed at the right new page.",
      "An accessibility page that says how the site was built and checked, and who to tell when something on it does not work for you.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). */
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "changes to your title software; a Qualia subscription; connecting the order form to Qualia so a web order opens a file on its own (Qualia approves that first, and we price it then); photography; copywriting beyond the pages listed; the net sheet app, which stays with PalmAgent as it is today; printed materials; and a site on any other platform.",

    /**
     * THE BUILD PAGE, /build/titleresource (glaze/launch-page.md). Never restates scope;
     * that is Exhibit A above. `needs` boxes are OURS to tick. The full question list
     * lives on the demo at /demo/before-launch; these are the items that gate launch.
     */
    project: {
      since: "2026-12-11",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "The name the agreement should carry, and who signs for the company.",
          why: "It goes on the agreement, and nothing else waits on it.",
          done: false,
        },
        {
          id: "domain",
          ask: "Who has the login for titlera.com.",
          why: "It is registered at GoDaddy. We need it for ten minutes at launch to point the address at the new site. Your email records are not touched.",
          done: false,
        },
        {
          id: "questions",
          ask: "Answers to the before-launch list on the demo.",
          why: "Each dashed tag on the demo links to one question: the right office count, your underwriters, how you take money to close, and your wire rule in your own words.",
          done: false,
        },
        {
          id: "routing",
          ask: "Which office takes orders for which towns and counties, and the inbox each order should land in.",
          why: "The demo sends an order to the office nearest the property’s town, in the same state. That is our guess, and the form follows your real routing once we have it.",
          done: false,
        },
        {
          id: "offices",
          ask: "Each office’s hours, people and Google review link.",
          why: "A closer’s name on each office page is what a nervous buyer looks for, with hours each page can say whether the office is open right now, and the review link sends each customer straight to that office’s Google review form.",
          done: false,
        },
        {
          id: "connect",
          ask: "The Qualia Connect sign-in address your closers send buyers.",
          why: "Every Track your closing button on the site opens it.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. It is the only step we cannot do for you.",
        },
        {
          title: "The order form, pointed at each office’s real inbox.",
          detail: "And tested by sending a real order to every office, not by trusting that it works.",
        },
        {
          title: "Title REsource Agency goes live.",
          detail: "On titlera.com, with staff email working the whole time and the old page addresses pointed at the new pages. The demo is deliberately hidden from Google today. That comes off on launch day.",
        },
        {
          title: "Google.",
          detail: "Your Google listings pointed at the new office pages, and the old pages dropped from search as Google rereads the site.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://titleresource.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "Title REsource Agency’s site", href: "https://titleresource.glazedweb.com/demo", note: "Where it lives until it is on titlera.com." },
        { label: "Before launch", href: "https://titleresource.glazedweb.com/demo/before-launch", note: "The questions only your team can answer." },
      ],
      monthlyIs: [
        "Send a change, get an edit. A new closer, an office’s hours, a line in your wire rule.",
        "Hosting, security, backups, and a person who answers when something looks wrong.",
        "Your Google listings and your site kept saying the same thing.",
      ],
    },
  },

  suipis: {
    slug: "suipis",
    /** Suipi's East End Eatery, 915 W Territorial Rd, Battle Creek: a Burmese restaurant.
     *  A warm pitch (Kevin, 2026-12-11: "I know her, warm intro"; she has not asked): the
     *  six-section letter at suipis.glazedweb.com, the demo at /demo, and Kevin delivers it
     *  himself. Research and every finding's source are in hershock48/suipis README.md.
     *  Nothing sent. */
    client: "Suipi’s East End Eatery",
    /** TODO Kevin: the registered business name. Nothing public names one; LARA was not
     *  searched. First item on the needs list below. */
    clientLegal: "Suipi’s East End Eatery",
    /** The owner is Za Nei Thuai, known as Suipi (Second Wave Media, 2023-11-02). TODO
     *  Kevin: the name she signs with, and her title. */
    contactName: "Suipi",
    contactTitle: "Owner",
    /** TODO Kevin: no address is published. Left empty, the accept form asks for one. */
    email: "",
    town: "Battle Creek, Michigan",
    /** The Website on her Google listing. Registered 2025-12-16 through DomainPeople,
     *  expires 2027-12-16, last changed 2026-12-01; on 2026-12-11 it does not resolve (its
     *  nameservers refuse the zone). Holder unknown. Fallback: suipiseastendeatery.com was
     *  unregistered on 2026-12-11 (Verisign RDAP 404). */
    domain: "suipis.com",
    domainNote:
      "Someone set this address up in December 2025 and it is paid through December 2027, but today it opens nothing. We find the login with you and point it at the new site. If nobody can, suipiseastendeatery.com was free on December 11 and gets registered in your name.",
    exhibit: "Exhibit A: Suipi’s East End Eatery, website, prepared 2026-12-11",
    live: false,
    pitchUrl: "https://suipis.glazedweb.com/",

    /** $2,000 build and $150 a month, ordering a $500 add-on. Kevin, 2026-12-11, first "2000
     *  plus 150. Not worried about ordering online setup", then the same day: "Actually add
     *  the online order setup for 500." So part 3 below carries the ordering terms (the Soggy
     *  Bottom shape). The letter carries the same numbers, plain, with no anchor: $3,800 the
     *  first twelve months, $4,300 with ordering, $1,800 a year after. */
    buildFee: 2000,
    buildFeePaid: false,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates and backups, the domain renewal, the catering request emails, and the edits you text us, each on the site within one business day: a new weekend special, a price change, a holiday closure. The Today board is yours to set from your phone as often as you like, and never counts as an edit.",
    editExamples:
      "a new weekend special, a price change, a new dish, a holiday closure, a new photograph.",

    scope: [
      "The site: home, today, menu, catering, our story, and visit, on a domain registered in your name.",
      /** The live board is a Scooplist org (scooplist.glazedweb.com/login/suipis), on a
       *  restaurant preset whose live word is "cooking", read by the site through
       *  glaze/assets/scooplist-feed. The demo board is a static stand-in. TODO Kevin: the
       *  preset does not exist yet; creating the org is a create-org run only you can do. */
      "The Today board: you sign in from your phone and mark each dish cooking, sold out or not today, and the home page and the Today page show it at once. Once online ordering is on, the same switches decide what can be ordered.",
      "The menu typed from your printed menu at the counter prices, with the Burmese names and what is in each dish, readable by search engines as a menu.",
      "Hours in one place: an open-or-closed line worked out from the clock in Battle Creek, and holiday closings set once, shown on every page, and taken down when the dates have passed.",
      "The catering request form: the date, how many people, pickup or delivery, and a phone number, delivered by email to the inbox you choose.",
      "Call buttons for pickup and links to your DoorDash page for delivery. Online ordering on the site itself is an add-on, priced and described in part 3, and it stays off until you take it.",
      "Listings: your Google Business Profile and Facebook page pointed at the new site, and a restaurant record with hours, address and menu in the form search engines read.",
      "Photographs: the ones on your Facebook page, sized and placed, and any you send us.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). The demo
       *  footer reads "Double Dipped by Glazed Web", carried over from Soggy Bottom. */
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "online ordering on the site, unless the add-on in part 3 is taken; DoorDash, its fees, and its menu and prices; online card processing, which runs on your own processor account at that processor’s rates; photography; copywriting beyond the pages listed; printed menus; point of sale or in-store hardware, including a tablet or printer for orders; and anything else not listed above.",

    /**
     * Part 3: the Soggy Bottom ordering terms, rail-neutral ("your processor"). Web orders run
     * on a processor account in her name and show up on the order screen at her counter, and
     * the Today board's switches decide what can be ordered. DoorDash is untouched.
     */
    moreTerms: [
      {
        title: "online ordering and the order fee",
        summary: "how online ordering and its fee work",
        intro:
          "Online ordering on the site is an add-on: a one-time $500, due when you ask for it to be switched on, whether that is launch day or later. Once on, the site takes pickup orders paid in advance by card on a payment processor account in your name, or paid at the counter. These terms apply to that service from the day it is switched on and are part of the agreement.",
        items: [
          {
            lead: "Your processor account, your money.",
            text: "Orders placed on the website are paid through your own processor account and settle to the bank account you designate, on the processor’s schedule, exactly like a card sale at the counter. glazedweb holds none of the money from a sale, takes no percentage of any order, and is not a party to the sale of anything you make. Your card processing rate is whatever the processor charges you, shown in your own account, and is your cost, unchanged by us.",
          },
          {
            lead: "The order fee.",
            text: "A flat order fee of 99¢ is added at checkout to each order placed through the website, shown as its own line and named before the customer pays. The customer pays it; it is never deducted from your proceeds. It is collected by glazedweb as an application fee on that payment through our developer connection to your processor, and it is glazedweb’s revenue, covering the ordering service. It applies only to orders paid through the website. A phone order, a walk-up, an order through DoorDash, and anything paid at the counter carry no fee, because none of them was paid through the site.",
          },
          {
            lead: "Tax and reporting.",
            text: "Sales tax on website orders is calculated and collected on your processor account under your own tax settings, on the items and, where Michigan requires it, on the order fee. You remain responsible for the tax and the reporting on your own sales, as you are for every sale at the counter; glazedweb is responsible for the tax on its own fee revenue.",
          },
          {
            lead: "What the service is, and is not.",
            text: "Pickup only, on the dishes your Today board has on, inside the hours you set. A dish you mark sold out or not today cannot be ordered. Orders show up on an order screen that runs in the web browser of a tablet or phone at your counter, and print on a ticket printer if you name one; the tablet and any printer are yours. Delivery stays on DoorDash, and nothing about DoorDash changes. Connecting your processor account for card payment is scoped with you before it is switched on; nothing takes a card until you have said so and seen it work. Whether a pickup can be changed or refunded is your policy, stated on the site as you direct, and honored by you at the counter.",
          },
          {
            lead: "Records, card data, and responsibility.",
            text: "Order records and customer contact details are your content under Section 4(a). Card numbers are never entered on or stored by the site; the card is entered on the processor’s form. If we part ways, your order history is already in your processor account and stays there with the rest of the project under Section 4(c). Section 7 applies to the ordering service as it does to the site: glazedweb is not responsible for a missed pickup, a wrong order, a refund, or an order lost to a failed or declined payment.",
          },
        ],
      },
    ],

    /**
     * THE BUILD PAGE, /build/suipis (glaze/launch-page.md). Never restates scope; that is
     * Exhibit A above. `needs` boxes are OURS to tick. No tryIt list: the demo is static
     * and its Today switches keep their state in the visitor's own browser, so nothing on
     * it leaves a trace they could go and find (the Bates precedent).
     */
    project: {
      since: "2026-12-11",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "Your full name, your title, and the restaurant’s registered business name.",
          why: "They go on the agreement. Nothing else waits on this, and everything else waits on this.",
          done: false,
        },
        {
          id: "domain",
          ask: "Who set up suipis.com, and the login if it can be found.",
          why: "It is the website on your Google listing and it opens nothing today. Whoever holds the login decides where it points. If nobody can find it, we register a new address in your name.",
          done: false,
        },
        {
          id: "prices",
          ask: "A look at the menu prices, and what the Chicken Biryani costs at the counter.",
          why: "We typed the menu from customers’ photos of it on Google, which carry no date. The biryani is on DoorDash but not on the printed menu.",
          done: false,
        },
        {
          id: "inbox",
          ask: "The email catering requests should go to.",
          why: "The form sends each request there the moment someone sends it, and you call them back.",
          done: false,
        },
        {
          id: "story",
          ask: "A read of the Our story page.",
          why: "We wrote it from the 2023 Second Wave story. Anything you would rather say, or leave out, changes.",
          done: false,
        },
        {
          id: "photos",
          ask: "Any photos you like better than ours: the room, the rice bowl, a pot of soup.",
          why: "The demo uses the ones on your Facebook page at the sizes Facebook serves. Originals look better, and there is no photo of the Energy Rice Bowl yet.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "The domain.",
          detail: "In your name. We try to get suipis.com working first, and if we cannot, we register suipiseastendeatery.com the same day.",
        },
        {
          title: "Content in.",
          detail: "The list above. It is the only step we cannot do for you.",
        },
        {
          title: "Your Today board.",
          detail: "We set up your sign-in and walk through the switches with you on your phone, at the counter, before the site goes live.",
        },
        {
          title: "Live on your domain.",
          detail: "The site is deliberately hidden from Google today, because a copy of your restaurant on our address would compete with you for your own name. That comes off on launch day and not before.",
        },
        {
          title: "Listings pointed at it.",
          detail: "Your Google listing and your Facebook page get the new address the same week. Until ordering is on, pickup is a phone call. Delivery stays on DoorDash.",
        },
        {
          title: "Ordering on the site, when you want it.",
          detail: "An add-on, taken at launch or later. Orders can be paid at the counter at first if you like, and by card once your processor is connected and you have watched a test order come up on your counter screen.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://suipis.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "The site", href: "https://suipis.glazedweb.com/demo", note: "Where it lives until it is on your domain." },
        { label: "Your side of the board", href: "https://suipis.glazedweb.com/demo/suipi", note: "The page you would use each morning. Try the switches. What you tap stays on your phone, and nothing is sent." },
        { label: "The order page", href: "https://suipis.glazedweb.com/demo/order", note: "What ordering on your own site looks like. It follows the Today board. Nothing is charged and nothing is sent." },
      ],
      monthlyIs: [
        "Send a text, get an edit. A new weekend special, a price change, a holiday closure.",
        "Hosting, security, backups, the domain, and a person who answers when something looks wrong.",
        "Your Google listing, your Facebook page and your site kept saying the same hours.",
      ],
    },
  },
  soggybottom: {
    slug: "soggybottom",
    /** Soggy Bottom Bar, 613 M L King Ave, Flint. A cold pitch (Kevin, 2026-12-11: she has
     *  not asked): the six-section letter at soggybottom.glazedweb.com, the demo at /demo.
     *  The bar reopened under new management in May 2026. Research and every finding's
     *  source are in hershock48/soggybottom README.md. Nothing sent. */
    client: "Soggy Bottom Bar",
    /** TODO Kevin: confirm. "Soggy Bottom Bar, Inc." is the requester named in the MLCC
     *  licensing minutes of 2026-07-21 (request 2606-07084); the minutes were not read in
     *  full and LARA was not searched. */
    clientLegal: "Soggy Bottom Bar, Inc.",
    /** Kevin, 2026-12-11: "Shelly". TODO Kevin: her last name, for the agreement. */
    contactName: "Shelly",
    contactTitle: "Owner",
    /** Kevin, 2026-12-11: hers. Also the address on the bar's Facebook page. */
    email: "soggybottombarandgrille@gmail.com",
    town: "Flint, Michigan",
    /** PLACEHOLDER. The bar has no working domain: sbflint.com (registered 2020, renews
     *  2027-09-03) opens an Indonesian slot site, and soggybottombarflint.com (registered
     *  2024, renews 2027-03-11) forwards to a food blog. Holders unknown for both. We try
     *  to recover soggybottombarflint.com first; soggybottomflint.com was unregistered on
     *  2026-12-11 (Verisign RDAP 404) and is the fallback. */
    domain: "soggybottombarflint.com",
    domainNote:
      "This was the address of your events site and someone still holds it, through March 2027. We try to get it back first. If we cannot, soggybottomflint.com was free on December 11 and gets registered in your name.",
    exhibit: "Exhibit A: Soggy Bottom Bar, prepared 2026-12-11",
    live: false,
    pitchUrl: "https://soggybottom.glazedweb.com/",

    /** $3,000 build and $150 a month, ordering a $500 add-on (Kevin, 2026-12-11, the
     *  Stagecoach shape). The letter carries the same numbers with the $5,000 Untappd
     *  anchor: $4,800 the first twelve months, $5,300 with ordering, $1,800 a year after. */
    buildFee: 3000,
    buildFeePaid: false,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates and backups, the domain renewal, and the edits you text us, each on the site within one business day: a new tap, a special, a band on Saturday, a holiday closure.",
    editExamples:
      "a new tap, a price, a special, a band on Saturday, the holiday hours, a new photograph.",

    scope: [
      "The site: home, menu, drinks, this week, order, and visit, on a domain registered in your name.",
      "Hours in one place: the bar’s and the kitchen’s, an open-or-closed line worked out from the clock in Flint, and holiday hours set once, shown on every page, and taken down when the day has passed.",
      "The menu and the drinks, typed from your printed menus at your prices, readable by search engines as a menu.",
      "This week: trivia and the other nights you run, kept current from what you text us.",
      "Order buttons that open your Toast ordering page. Online ordering on the site itself is an add-on, priced and described in part 3, and it stays off until you take it.",
      "Listings: your Google Business Profile and Facebook page pointed at the new site, and a bar record with hours, address and menu in the form search engines read.",
      "Photographs: the ones on your Facebook page and Google listing, sized and placed, and any you send us.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). The demo
       *  footer reads "Double Dipped by Glazed Web". */
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "online ordering on the site, unless the add-on in part 3 is taken; photography; copywriting beyond the pages listed; Toast, its fees, and its settings beyond the online menu; online card processing, which runs on your own processor account at that processor’s rates; point of sale or in-store hardware; delivery of any kind; printed materials; and a site on any other platform.",

    /**
     * Part 3: the Mike's Place ordering terms, rail-neutral ("your processor"). Toast stays
     * at the register; web orders run on a processor account in her name and print on a
     * kitchen printer she names.
     */
    moreTerms: [
      {
        title: "online ordering and the order fee",
        summary: "how online ordering and its fee work",
        intro:
          "Online ordering on the site is an add-on: a one-time $500, due when you ask for it to be switched on, whether that is launch day or later. Once on, the site takes pickup orders paid in advance by card on a payment processor account in your name, or paid at the bar. These terms apply to that service from the day it is switched on and are part of the agreement.",
        items: [
          {
            lead: "Your processor account, your money.",
            text: "Orders placed on the website are paid through your own processor account and settle to the bank account you designate, on the processor’s schedule, exactly like a sale at the register. glazedweb holds none of the money from a sale, takes no percentage of any ticket, and is not a party to the sale of anything you make. Your card processing rate is whatever the processor charges you, shown in your own account, and is your cost, unchanged by us.",
          },
          {
            lead: "The order fee.",
            text: "A flat order fee of 99¢ is added at checkout to each order placed through the website, shown as its own line and named before the customer pays. The customer pays it; it is never deducted from your proceeds. It is collected by glazedweb as an application fee on that payment through our developer connection to your processor, and it is glazedweb’s revenue, covering the ordering service. It applies only to orders placed through the website. A phone order, a walk-up, an order through Toast, and anything rung at the bar carry no fee, because none of them came through the site.",
          },
          {
            lead: "Tax and reporting.",
            text: "Sales tax on website orders is calculated and collected on your processor account under your own tax settings, on the items and, where Michigan requires it, on the order fee. You remain responsible for the tax and the reporting on your own sales, as you are for every register sale; glazedweb is responsible for the tax on its own fee revenue.",
          },
          {
            lead: "What the service is, and is not.",
            text: "Pickup only, on the menu you publish, inside the hours you set for the kitchen. Tickets print on a kitchen printer you name; nothing about Toast or the register changes. Connecting your processor account for card payment is scoped with you before it is switched on; nothing takes a card until you have said so and seen it work. Whether a pickup can be changed or refunded is your policy, stated on the site as you direct, and honored by you at the bar.",
          },
          {
            lead: "Records, card data, and responsibility.",
            text: "Order records and customer contact details are your content under Section 4(a). Card numbers are never entered on or stored by the site; the card is entered on the processor’s form. If we part ways, your order history is already in your processor account and stays there with the rest of the project under Section 4(c). Section 7 applies to the ordering service as it does to the site: glazedweb is not responsible for a missed pickup, a wrong order, a refund, or an order lost to a failed or declined payment.",
          },
        ],
      },
    ],

    /**
     * THE BUILD PAGE, /build/soggybottom (glaze/launch-page.md). Never restates scope; that
     * is Exhibit A above. `needs` boxes are OURS to tick. No tryIt list: the demo is static
     * and its order bag lives in the visitor's own browser, so nothing on it leaves a trace
     * they could go and find (the Bates precedent). The letter has no "Want to test it
     * first?" line for the same reason.
     */
    project: {
      since: "2026-12-11",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "Your full name, your title, and the bar’s registered business name.",
          why: "They go on the agreement. Nothing else waits on this, and everything else waits on this.",
          done: false,
        },
        {
          id: "domains",
          ask: "Who set up sbflint.com and soggybottombarflint.com, and any login for either.",
          why: "One opens a gambling site and the other a food blog. Whoever holds a domain decides where it sends people, and a login in an old email account is worth finding now.",
          done: false,
        },
        {
          id: "hours",
          ask: "The bar’s closing time, and the kitchen’s.",
          why: "Google says midnight and Toast says 10:30. The site prints one set of hours on every page, so it has to be the right one.",
          done: false,
        },
        {
          id: "week",
          ask: "Whether karaoke and Wagyu Wednesday run every week, what time, and what the Wagyu burger costs.",
          why: "Thursday trivia is on Facebook every week. The other two are in posts from October, so the demo marks them as questions.",
          done: false,
        },
        {
          id: "prices",
          ask: "The House salad price, and the prices for the salad add-ons.",
          why: "They sit under the glare on our photo of the menu. Every other price on the demo is typed from your printed menus.",
          done: false,
        },
        {
          id: "inbox",
          ask: "The inbox the site’s email link should go to, and who reads it.",
          why: "Your Facebook page lists soggybottombarandgrille@gmail.com. If a person opens that, it is the answer.",
          /** Kevin, 2026-12-11: it is Shelly's. */
          done: true,
        },
        {
          id: "toast",
          ask: "Who has the Toast admin login.",
          why: "The online menu, the online hours and the ordering switch all change there. We switch your food on with you, at the bar; we never need the password ourselves.",
          done: false,
        },
        {
          id: "photos",
          ask: "Any photos you like better than ours: the room, the bar, a burger.",
          why: "The demo uses the ones on your Facebook page and Google listing at the sizes they serve. Originals look better, and there is a dashed box on the home page waiting for a burger.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "The domain.",
          detail: "In your name. We try to get soggybottombarflint.com back first, and if we cannot, we register soggybottomflint.com the same day.",
        },
        {
          title: "Content in.",
          detail: "The list above. It is the only step we cannot do for you.",
        },
        {
          title: "Live on your domain.",
          detail: "The site is deliberately hidden from Google today, because a copy of your bar on our address would compete with you for your own name. That comes off on launch day and not before.",
        },
        {
          title: "Listings pointed at it.",
          detail: "Your Google listing and your Facebook page get the new address the same week. The Order buttons open your Toast page until you say otherwise.",
        },
        {
          title: "Ordering on the site, when you want it.",
          detail: "An add-on, taken at launch or later. Pay at the bar first if you like, card payment once your processor is connected and you have watched a test order print in the kitchen.",
        },
      ],
      freebies: [
        {
          lead: "Your Toast ordering page.",
          text: "It is switched on and sells sodas and kids’ meals under a heading meant for the back office. We sit with you at the bar and put the food on it, or switch it off, whether or not anything else here goes ahead.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://soggybottom.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "The site", href: "https://soggybottom.glazedweb.com/demo", note: "Where it lives until it is on your domain." },
        { label: "The order page", href: "https://soggybottom.glazedweb.com/demo/order", note: "What ordering on your own site looks like. Nothing is charged and nothing is sent." },
      ],
      monthlyIs: [
        "Send a text, get an edit. A new tap, a special, a band on Saturday, a holiday closure.",
        "Hosting, security, backups, the domain, and a person who answers when something looks wrong.",
        "Your Google listing, your Facebook page and your site kept saying the same hours.",
      ],
    },
  },
  firekeepers: {
    slug: "firekeepers",
    /** FireKeepers Casino Hotel, 11177 East Michigan Avenue, Battle Creek, owned by the
     *  Nottawaseppi Huron Band of the Potawatomi. A cold pitch. The proposal is at
     *  firekeepers.glazedweb.com, the rebuilt site (every page in their sitemap, at the same
     *  addresses) at /demo, the full audit at /audit. Research and every finding's source are
     *  in hershock48/firekeepers README.md. Nothing sent.
     *
     *  Room booking (Windsurfer), Etix, OpenTable and rGuest reservations, Red Hot Rewards,
     *  the iCasino and sportsbook app, hiring and staff email are out of scope and stay. */
    client: "FireKeepers Casino Hotel",
    /** TODO Kevin: the legal name on the agreement. Their site names the Nottawaseppi Huron
     *  Band of the Potawatomi as owner; the contracting entity is not published. */
    clientLegal: "FireKeepers Casino Hotel",
    /** TODO Kevin: who decides and who signs. The proposal is addressed to Jim Wise, Vice
     *  President of Marketing, named in their own December release. Left empty, the accept
     *  form asks for a name and a title. */
    contactName: "",
    contactTitle: "",
    email: "",
    town: "Battle Creek, Michigan",
    /** Registered 2001-10-24, renews 2028-10-24, records at GoDaddy (Verisign RDAP and NS
     *  lookup, 2026-12-12). firekeeperscasino.com has no mail records; staff email is on
     *  firekc.com, its own mail server, so the move touches the website records only. */
    domain: "firekeeperscasino.com",
    domainNote:
      "Your staff email runs on firekc.com, a different address, and your booking engine, Etix and the rewards sign-in run on their own systems. The first phase goes live beside your current site. Every other page of that site, and all of those systems, stay exactly as they are.",
    exhibit: "Exhibit A: FireKeepers Casino Hotel, website, first phase, prepared 2026-12-23",
    live: false,
    pitchUrl: "https://firekeepers.glazedweb.com/",

    /** Kevin, 2026-12-12: "go with those numbers". $7,500 first phase, $25,000 full rebuild
     *  with the first phase credited, $950 a month. The proposal carries the same numbers
     *  with the published hotel range as the anchor.
     *  Kevin, 2026-12-23: "Agreement for the first phase: $7,500 now, with the full rebuild
     *  as a written option at $17,500 more. This matches how the proposal sells it." So this
     *  row is the first phase, and the option is the first entry in moreTerms.
     *  The monthly starts the day the first phase is live, as the proposal says.
     *  Kevin, 2026-12-23: "8 hours seems like a lot to me", then "merge with 2 hours". Two
     *  hours a month, the same as most rows. Past that the hourly rate applies. */
    buildFee: 7500,
    buildFeePaid: false,
    monthlyFromLaunch: true,
    monthly: 950,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates and backups, the staff panel, and your weekly changes done for you when you would rather send them: a new show, a promotion, a menu, an hours change.",
    editExamples:
      "a new show, a new promotion, a menu or price change, holiday hours, a new press release, a new photograph.",

    scope: [
      "The first phase of FireKeepers Casino Hotel’s public site, built from the words and photos on the site today and live on firekeeperscasino.com beside the rest of your current site.",
      "Every other page of your current site stays where it is and as it is, along with booking, Etix, reservations, rewards and staff email.",
      "The home page, listed on Google again: real words over the photo, a strip for what is open and on today, and a date bar that opens your booking engine on the dates a guest picks.",
      "Every show on its own page with the date, the doors, the price and the Etix button, taken down by itself the morning after.",
      "The Cake Shop order page: size, flavor, writing and pickup time, with each order sent to the bakery and a copy to the guest.",
      "A staff panel screen where marketing adds or changes a show from a short form.",
      "Listings for these pages: a real title, description and share picture on each, and the records Google reads for the casino and each show.",
      "Every page we build passes our accessibility audit, and the home page shows its main picture inside 2.5 seconds on our slow-phone test, both checked before launch. If the home page misses that at launch, we keep working at no charge until it does.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). */
      "The small studio credit in the footer of the pages we build.",
    ],
    /**
     * THE OPTION. Kevin, 2026-12-23: the full rebuild is a written option at $17,500 more.
     * The proposal: "The first phase counts toward it, so going on from there is $17,500",
     * and the whole site in twelve weeks with the first phase live in week four, which
     * leaves eight weeks for the rest.
     * TODO Kevin: how long the $17,500 is held was not ruled. Six months from the day the
     * first phase goes live is our draft.
     */
    moreTerms: [
      {
        title: "the full rebuild, your option",
        summary: "your option to go on to the full rebuild for $17,500 more",
        intro:
          "The first phase is the start of a full rebuild, and going on is your choice. These terms say what the rest is, what it costs and how you take it. They are part of the agreement.",
        items: [
          {
            lead: "What it adds.",
            text: "Every other page in your sitemap at the address it has now: all nine restaurants with every menu as text, rooms and suites with each room on its own button into your booking engine, the casino, promotions, VIP and Red Hot Rewards pages, events, meetings and weddings with a short inquiry sent to Catering Sales, one calendar by date for shows, promotions and events, all 197 press releases at their old addresses, and the rest of the staff panel: promotions, menus, hours and press releases. All of it is already built and open to you at firekeepers.glazedweb.com/demo.",
          },
          {
            lead: "What it costs.",
            text: "$17,500, one time. The $7,500 for the first phase counts toward the $25,000 full rebuild, so this is the whole difference. It is due half when you take the option and half when the full site goes live, or in one go.",
          },
          {
            lead: "How you take it.",
            text: "Tell us in writing, and an email to kevin@glazedweb.com is enough. We send an updated Exhibit A that lists the full site, and the work starts when you accept it. The full site goes live eight weeks from that day.",
          },
          {
            lead: "How long the price holds.",
            text: "The $17,500 is held for six months from the day the first phase goes live. After that we quote it again.",
          },
          {
            lead: "The monthly does not change.",
            text: "The monthly service fee stays $950 a month with the full site, with the same edit allowance.",
          },
          {
            lead: "If you do not take it.",
            text: "Nothing more is owed. The first phase stays live and stays yours, on the same monthly terms.",
          },
        ],
      },
    ],
    notIncluded:
      "changes to your room booking engine, Etix, OpenTable or rGuest reservations, Red Hot Rewards, the iCasino and sportsbook app, the hiring system or staff email; advertising campaigns and the tags they use; legal and privacy review, which stays with your counsel; stock photography; new photography; copywriting beyond the pages listed.",

    /**
     * THE BUILD PAGE, /build/firekeepers (glaze/launch-page.md). Never restates scope; that
     * is Exhibit A above. `needs` boxes are OURS to tick. This is the first phase’s list: who signs, the
     * Cake Shop facts, who runs the site today and the domain login. Room codes, suite
     * photos and menu prices belong to the full rebuild and are asked for when the option
     * is taken.
     */
    project: {
      since: "2026-12-12",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "The name the agreement should carry, and who signs for FireKeepers.",
          why: "It goes on the agreement, and nothing else waits on it.",
          done: false,
        },
        {
          id: "cake",
          ask: "Cake Shop prices by size, how much notice the bakery needs, and whether an order takes a deposit.",
          why: "The order page shows the price as a guest picks, and it will not offer a pickup time the bakery cannot make.",
          done: false,
        },
        {
          id: "site",
          ask: "The name of whoever runs the site today.",
          why: "One conversation about putting the first phase live beside your current site, and about the domain at launch.",
          done: false,
        },
        {
          id: "domain",
          ask: "Who has the login for firekeeperscasino.com.",
          why: "Its records are kept at GoDaddy. We need the login for ten minutes at launch. Your email, on firekc.com, is not touched.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The first phase is $7,500, invoiced half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. It is the only step we cannot do for you.",
        },
        {
          title: "The first phase goes live.",
          detail: "In four weeks, on firekeeperscasino.com beside the rest of your current site: the home page back on Google, every show selling from its own page, and the Cake Shop taking orders. Booking, Etix, reservations, rewards and staff email keep working the whole time. The monthly starts that day.",
        },
        {
          title: "The show panel, in your team’s hands.",
          detail: "A walk-through with whoever adds the shows, on the real panel with your real shows.",
        },
        {
          title: "If you go on: every page finished, then walked.",
          detail: "The full rebuild is your option, at $17,500 more. Restaurants and menus, the hotel, the casino and promotions, events and weddings, and every press release, each checked against your site and walked by your team before it is marked done.",
        },
        {
          title: "If you go on: the whole site goes live.",
          detail: "Eight weeks after you take the option, with every old page address pointed at the new pages and the rest of the panel walked with your team: promotions, menus, hours and press releases. The demo is deliberately hidden from Google today. That comes off on launch day.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://firekeepers.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "FireKeepers Casino Hotel’s site", href: "https://firekeepers.glazedweb.com/demo", note: "Every page, rebuilt. Where it lives until it is on firekeeperscasino.com." },
        { label: "The full audit", href: "https://firekeepers.glazedweb.com/audit", note: "Every finding, each with the page that shows it." },
      ],
      monthlyIs: [
        "Send a change, get it done. A new show, a promotion, a menu, holiday hours.",
        "Hosting, security, backups, the staff panel, and a person who answers when something looks wrong.",
        "Your Google listings and your site kept saying the same thing.",
      ],
    },
  },

  stryker: {
    slug: "stryker",
    /** Stryker, the medical device maker headquartered in Portage. A cold pitch Kevin asked
     *  for 2026-12-23, built on one division of stryker.com/us: Trauma and Extremities. The
     *  proposal is at stryker.glazedweb.com, the 120 rebuilt pages at /demo, the breakdown
     *  at /audit. Every finding's source is in hershock48/stryker README.md. Nothing sent.
     *
     *  Kevin, 2026-12-24: the security and privacy findings go in the proposal and the
     *  breakdown. The two unowned web addresses, the staff server addresses and the staff
     *  email addresses are printed nowhere, and never in this file.
     *
     *  Their content system, every other division, the careers site, the sales library and
     *  the documents themselves are out of scope and stay. */
    client: "Stryker",
    /** TODO Kevin: the legal name on the agreement. The parent is Stryker Corporation; the
     *  contracting entity for a division's web work is not published. */
    clientLegal: "Stryker Corporation",
    /** TODO Kevin: who decides and who signs. Trauma and Extremities sits under Dylan Crotty,
     *  Group President, Orthopaedics. The owner of these pages was not found. Left empty, the
     *  accept form asks for a name and a title. */
    contactName: "",
    contactTitle: "",
    email: "",
    town: "Portage, Michigan",
    domain: "stryker.com",
    domainNote:
      "The rebuilt pages go live at the addresses they have today, one address at a time, pointed there by your own team. Every other page of stryker.com, your content system, your document library and every other system you run stay exactly as they are.",
    exhibit: "Exhibit A: Stryker Trauma and Extremities, website, first phase, prepared 2026-12-26",
    live: false,
    pitchUrl: "https://stryker.glazedweb.com/",

    /** Kevin, 2026-12-26: "yes" to $7,500 for the first phase, $25,000 for the whole division
     *  and $950 a month, the FireKeepers shape. So this row is the first phase, and the whole
     *  division is the option in moreTerms at $17,500 more. The proposal says the same:
     *  "The $7,500 first phase counts toward it." Two hours of changes a month, as the
     *  proposal's monthly card says. The monthly starts the day the first phase is live. */
    buildFee: 7500,
    buildFeePaid: false,
    monthlyFromLaunch: true,
    monthly: 950,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "The pages and the nightly check kept running in an account you own, the morning report, security updates and backups, and changes done for you when you would rather send them.",
    editExamples:
      "a new product page, a changed document link, a retired product, a new section on a page.",

    scope: [
      "The first phase of Stryker’s Trauma and Extremities pages on stryker.com/us, live at the addresses those pages have today, beside the rest of your current site.",
      "Work starts the day your security review clears. We answer your questionnaire in writing first.",
      "A nightly check that tries every link on all 120 Trauma and Extremities pages, and a report to your team each morning that lists every link that did not open.",
      "The 47 product pages that carried a document link that did not open on December 24, 2026, rebuilt. A link that does not open is held back from the public page that night and returns when it opens again or its owner retires it.",
      "Your approved copy moves across unchanged. Your regulatory and legal reviewers compare each rebuilt page with the live one before it goes out.",
      "The section headed Internal resources is left off the public version of each page we rebuild.",
      "One main heading, a description and a share picture on each page we rebuild.",
      "Every page we rebuild passes our accessibility audit, checked before launch.",
      "The pages and the check run in an account you own, in writing, from the first payment.",
    ],
    /**
     * THE OPTION. The whole division is $25,000 with the first phase credited, so $17,500
     * more. The proposal: weeks 5 to 12 for the other 73 pages, the search and the division
     * home, which is eight weeks.
     * TODO Kevin: how long the $17,500 is held was not ruled. Six months from the day the
     * first phase goes live is our draft, the same as FireKeepers.
     */
    moreTerms: [
      {
        title: "the whole division, your option",
        summary: "your option to go on to the whole division for $17,500 more",
        intro:
          "The first phase is the start of the whole division, and going on is your choice. These terms say what the rest is, what it costs and how you take it. They are part of the agreement.",
        items: [
          {
            lead: "What it adds.",
            text: "The other 73 Trauma and Extremities pages, the division home, a search across every product and every document that opens, and the 15 older addresses that forward to a newer page today, each forwarding to the same page. All of it is already built as a demonstration and open to you at stryker.glazedweb.com/demo.",
          },
          {
            lead: "What it costs.",
            text: "$17,500, one time. The $7,500 for the first phase counts toward the $25,000 for the whole division, so this is the whole difference. It is due half when you take the option and half when the last pages go live, or in one go.",
          },
          {
            lead: "How you take it.",
            text: "Tell us in writing, and an email to kevin@glazedweb.com is enough. We send an updated Exhibit A that lists every page, and the work starts when you accept it. The pages are reviewed and switched the same way as the first phase, and the last of them go live eight weeks from that day.",
          },
          {
            lead: "How long the price holds.",
            text: "The $17,500 is held for six months from the day the first phase goes live. After that we quote it again.",
          },
          {
            lead: "The monthly does not change.",
            text: "The monthly service fee stays $950 a month with the whole division, with the same edit allowance.",
          },
          {
            lead: "If you do not take it.",
            text: "Nothing more is owed. The first phase stays live and stays yours, on the same monthly terms.",
          },
        ],
      },
    ],
    notIncluded:
      "changes to your content system, your document library, your sales library or the server your staff write the site on; restoring or approving any document, which stays with its owner; pages outside Trauma and Extremities and sites outside the United States; the careers site and its cookie notice; registering web addresses on your behalf; regulatory, legal and privacy review, which stay with your teams; new photography; copywriting.",

    /**
     * THE BUILD PAGE, /build/stryker (glaze/launch-page.md). Never restates scope; that is
     * Exhibit A above. `needs` boxes are OURS to tick. The list is the proposal's "what we
     * need" line, with who signs and the security review ahead of it. No tryIt list: the
     * demonstration is static, so nothing on it leaves a trace to find afterwards.
     */
    project: {
      since: "2026-12-26",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "The name the agreement should carry, and who signs for Stryker.",
          why: "It goes on the agreement, and nothing else waits on it.",
          done: false,
        },
        {
          id: "security",
          ask: "Your security questionnaire, and the name of the person who clears it.",
          why: "We answer it in writing, and no work starts until your team has cleared it.",
          done: false,
        },
        {
          id: "owner",
          ask: "One named owner for the Trauma and Extremities pages.",
          why: "The morning report goes to that person, and so does every question about a page.",
          done: false,
        },
        {
          id: "documents",
          ask: "A decision on each document that does not open: restore the file or retire the link.",
          why: "The report lists them. Until each one has an answer its link stays off the public page.",
          done: false,
        },
        {
          id: "addresses",
          ask: "The name of whoever can point an address on stryker.com at its rebuilt page.",
          why: "Your team makes that change, one address at a time. We never need a login to your systems.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The first phase is $7,500, invoiced half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Your security review.",
          detail: "We answer your questionnaire in writing. The four weeks are counted from the day it clears.",
        },
        {
          title: "The first morning report.",
          detail: "In week one the check runs against your live pages, and your team gets the list before anything is rebuilt.",
        },
        {
          title: "The pages are rebuilt, then read.",
          detail: "In week two the 47 pages are rebuilt on a private address. In week three your regulatory and legal reviewers read each one beside the live page.",
        },
        {
          title: "The first phase goes live.",
          detail: "In week four your team points those 47 addresses at the rebuilt pages. The rest of stryker.com is untouched. The monthly starts that day.",
        },
        {
          title: "If you go on: the whole division.",
          detail: "Your option, at $17,500 more. The other 73 pages, the search and the division home, reviewed and switched the same way over eight weeks.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://stryker.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "The rebuilt pages", href: "https://stryker.glazedweb.com/demo", note: "All 120 Trauma and Extremities pages, at the addresses they have today." },
        { label: "The morning report", href: "https://stryker.glazedweb.com/demo/report", note: "The run of December 24, 2026: every document link that did not open, by page." },
        { label: "The full breakdown", href: "https://stryker.glazedweb.com/audit", note: "Every finding, with the day we saw it and how we checked." },
      ],
      monthlyIs: [
        "The check runs every night, and the report reaches your team every morning.",
        "Hosting, security updates and backups, in an account you own, and a person who answers when something looks wrong.",
        "Two hours of changes a month, done for you: a new page, a changed link, a retired product.",
      ],
    },
  },

  mccu: {
    slug: "mccu",
    /** Marshall Community Credit Union, 839 West Green Street, Marshall: three branches
     *  (Marshall, Battle Creek, Coldwater), chartered 1951. A cold pitch with a warm edge:
     *  Kevin banks there (2026-12-12: "Yes i am a member there"), and the letter says so
     *  once. The six-section letter is at mccu.glazedweb.com, the demo at /demo, the full
     *  audit at /audit. Research and every finding's source are in hershock48/mccu
     *  README.md. Nothing sent.
     *
     *  Their public site is rented from Kasasa (FIRSTBranch), which also supplies their
     *  four Kasasa accounts. Whether that agreement ties the accounts to the website is
     *  unverified and is the second item on the needs list. Online banking, the app,
     *  MeridianLink, the mortgage application and MessagePay are out of scope and stay.
     *  Online banking and the app are already moving to Mahalo Banking, with a move to
     *  Corelation's KeyStone core, by MCCU's own choice (Mahalo news, 2026-02-19; no
     *  switch date public). The demo's /demo/new-banking page is the page for that move;
     *  it is in scope below and waits on their dates (the "switch" need). */
    client: "Marshall Community Credit Union",
    /** TODO Kevin: the name on their charter. Nothing we read gives a different one. */
    clientLegal: "Marshall Community Credit Union",
    /** TODO Kevin: who decides and who signs. Nobody is named on their site in a way that
     *  says so. Left empty, the accept form asks for a name and a title. */
    contactName: "",
    contactTitle: "",
    /** TODO Kevin: no decision-maker's address is published. */
    email: "",
    town: "Marshall, Michigan",
    /** Registered 2000-04-19, renews 2029-04-19, records at Cloudflare (Verisign RDAP,
     *  2026-12-12). Staff email is Microsoft 365 on the same address, so the move touches
     *  the website records only. */
    domain: "marshallcommunitycu.com",
    domainNote:
      "Your staff email runs on this address through Microsoft 365, and online banking has an address of its own. Moving the website changes the records that point at the public site and leaves both of those alone.",
    exhibit: "Exhibit A: Marshall Community Credit Union, website, prepared 2026-12-12",
    live: false,
    pitchUrl: "https://mccu.glazedweb.com/",

    /** $9,500 build and $350 a month. Kevin, 2026-12-12, asked what we charge for the full
     *  rebuild (105 pages, 90 news posts, rates kept in one place, staff panel), picked
     *  "$9,500 + $350/mo". The letter carries the same numbers: $13,700 the first twelve
     *  months, $4,200 a year after. Its price counts down from the low end of So Much
     *  Good's published range for a full credit union build ($40,000 to $80,000 or more,
     *  March 2026), with the source under it.
     *  TODO Kevin: the edit allowance at this monthly was not ruled; the house two hours
     *  stands until you say otherwise. */
    buildFee: 9500,
    buildFeePaid: false,
    monthly: 350,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates and backups, the staff panel, and the edits any branch sends us, each on the site within one business day: a holiday closing, a new promotion, a change to the alert bar.",
    editExamples:
      "a holiday closing, a new promotion, a change to the alert bar, a new news post, a new photograph.",

    scope: [
      "Marshall Community Credit Union’s public site on marshallcommunitycu.com, rebuilt from the words, rates and photos on the site today: home, rates, every checking, savings, certificate, loan, card and business page, services, about, careers and disclosures.",
      "No password field and no request for a Social Security number, account number or date of birth anywhere on the public site. Sign in is a button on every page that opens your online banking system’s own sign-in page.",
      "Rates kept in one place with the effective date a person sets. Each product page shows its own rate from that one table, and the auto loan page figures an example payment from your terms and member tiers.",
      "On the auto loan page: the rate and Apply on the first screen, the dealership option, and a short question form that goes to a loan officer and asks only for a name, a way to reach the member and the question.",
      "What do you need: the common member questions answered on the home page as the member types, with both lost-card numbers and the routing number on the first screen.",
      "Branches and hours for Marshall, Battle Creek and Coldwater: lobby and drive-through hours, whether the lobby is open right now, holiday closings, tap to call and directions.",
      "A page for the move to your new online banking and app: where things stand, the stages of the switch, what carries over, a scam warning and the questions members will ask, with your dates added as you set them and one line on the home page pointing to it.",
      "Applications handed to the systems you already use: join, auto, personal, card and mortgage open where they do today. The debit card request no longer collects a Social Security number on the website.",
      "All 90 news posts moved with their dates, each under its own headline, and your 121 community photos sized for the screen with a date and a caption.",
      "A Skip-A-Pay request on the page, asking for the last four digits only, as your paper form does.",
      "A staff panel for rates and their effective date, hours and holiday closings, the alert bar, promotions and news.",
      "Listings: a record for the credit union and each branch in the form search engines read, a real title, description and share picture on every page, and every old page address pointed at the right new page.",
      "Every page passes our accessibility audit on its own and shows its first screen inside 2.5 seconds on our slow-phone test, both checked before launch.",
      "Launch: marshallcommunitycu.com pointed at the new site on the day you choose. Your email and your online banking address are not touched.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). The letter
       *  does not mention a credit; say so there or take this line out before it is sent. */
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "changes to online banking, your mobile app, MeridianLink, the mortgage application or MessagePay; legal and compliance review, which stays with your compliance officer; advertising campaigns and the tags they use; stock photography; new photography; copywriting beyond the pages listed.",

    /**
     * THE BUILD PAGE, /build/mccu (glaze/launch-page.md). Never restates scope; that is
     * Exhibit A above. `needs` boxes are OURS to tick.
     */
    project: {
      since: "2026-12-12",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "The name the agreement should carry, and who signs for the credit union.",
          why: "It goes on the agreement, and nothing else waits on it.",
          done: false,
        },
        {
          id: "kasasa",
          ask: "Whether your Kasasa agreement ties the Kasasa accounts to the Kasasa website.",
          why: "We have not seen the agreement and cannot tell from outside. One email to your Kasasa representative answers it, and the answer decides how the four Kasasa pages are handled.",
          done: false,
        },
        {
          id: "domain",
          ask: "Who has the login for marshallcommunitycu.com.",
          why: "Its records are kept at Cloudflare. We need the login for ten minutes at launch to point the address at the new site. Your email and online banking records are not touched.",
          done: false,
        },
        {
          id: "rates",
          ask: "The real effective date of your rates, and who keeps them current.",
          why: "Today the Rates page prints the visitor’s own date. The new page shows the date a person set, and that person gets the panel first.",
          done: false,
        },
        {
          id: "compliance",
          ask: "Who reads each page before it goes live.",
          why: "Every page with a rate, a fee or a disclosure is read by your compliance officer before launch, and we build the review into the schedule.",
          done: false,
        },
        {
          id: "tags",
          ask: "The advertising tags marketing still uses.",
          why: "Tags from ten companies load on your home page today. The ones you keep go on marketing pages only, never on a page with a form, and your Privacy page names each one.",
          done: false,
        },
        {
          id: "card",
          ask: "Where the debit card application should go.",
          why: "Today it is a form on the public website. It can join your other applications in MeridianLink, or become a short request a staff member finishes by phone or at a branch.",
          done: false,
        },
        {
          id: "switch",
          ask: "Your dates for the move to new online banking, once they are set.",
          why: "The page for the switch is built and waits only on your dates. Each one goes up the day you send it.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. It is the only step we cannot do for you.",
        },
        {
          title: "Every page rebuilt, then read.",
          detail: "Each page is built from the words on your site today and goes to your compliance officer before it is marked done.",
        },
        {
          title: "The panel, in your staff’s hands.",
          detail: "A walk-through with whoever keeps rates, hours and news, on the real panel with your real rates.",
        },
        {
          title: "Marshall Community Credit Union goes live.",
          detail: "On marshallcommunitycu.com, with online banking, the app and staff email working the whole time and the old page addresses pointed at the new pages. The demo is deliberately hidden from Google today. That comes off on launch day.",
        },
        {
          title: "Google.",
          detail: "Your three Google listings pointed at the new branch pages, and the old pages dropped from search as Google rereads the site.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://mccu.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "Marshall Community Credit Union’s site", href: "https://mccu.glazedweb.com/demo", note: "Where it lives until it is on marshallcommunitycu.com." },
        { label: "The full audit", href: "https://mccu.glazedweb.com/audit", note: "Every finding, each with the page that shows it." },
      ],
      monthlyIs: [
        "Send a change, get an edit. A holiday closing, a new promotion, a line in the alert bar.",
        "Hosting, security, backups, the staff panel, and a person who answers when something looks wrong.",
        "Your Google listings and your site kept saying the same thing.",
      ],
    },
  },

  marshallrec: {
    slug: "marshallrec",
    /** The Marshall Recreation Department, City of Marshall: a cold pitch Kevin started
     *  ("How about a website for the marshall rec department"), the six-section letter at
     *  marshallrec.glazedweb.com, the demo at /demo. Research and every finding's source are
     *  in hershock48/marshall-rec README.md. Nothing sent. */
    client: "Marshall Recreation Department",
    /** The department is part of the city, so the city signs. TODO Kevin: confirm. */
    clientLegal: "City of Marshall",
    /** Who signs for the city is still open; it is the first item in `needs`. */
    contactName: "",
    contactTitle: "",
    email: "",
    town: "Marshall, Michigan",
    /** Registered 2016-02-05 at GoDaddy, expires 2027-02-05. It forwards to CivicRec today. */
    domain: "marshallrec.com",
    domainNote:
      "The address stays in whatever name it is in now. The public record shows it expiring on February 5, 2027, so please check that it is set to renew. Your catalog stays at its own CivicRec address the whole time.",
    exhibit: "Exhibit A: Marshall Recreation Department, website, prepared 2026-12-18",
    live: false,
    pitchUrl: "https://marshallrec.glazedweb.com/",

    /** $2,000 build and $150 a month, confirmed by Kevin 2026-12-18. The letter carries the
     *  same numbers: $3,800 the first twelve months, $1,800 a year after. */
    buildFee: 2000,
    buildFeePaid: false,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates and backups, each new season’s program pages, calendar and flyers made from the list you send, and the small edits your office sends us, each on the site within one business day.",
    editExamples:
      "a new closing date, a game moved to another gym, a photograph from opening day, a change to your refund rule.",

    scope: [
      "The department’s site on marshallrec.com: home, programs, calendar, parks, rentals, pickleball, river rentals, volunteer, and about with your policies.",
      "A page for every program with its own short address: who it is for, the days and times, both prices, the late fee and its date, what to bring, directions, and a button that adds a session to a phone’s calendar.",
      "A Sign up button on each program that opens your CivicRec catalog on that program. Payments, family accounts and rosters stay in CivicRec.",
      "A letter-size flyer to print for every program, with a code that opens its page.",
      "The notice line: one sentence your staff turn on and off from a phone, shown across every page with the date it went up.",
      "The volunteer form, delivered by email to the inbox you choose.",
      "The spring, summer and fall seasons, built from the list of programs, dates and prices you send.",
      "Listings: a real title, description and share picture on every page, each program’s dates in the form search engines read, and the pages list Google reads.",
      "Accessibility checked against WCAG 2.1 AA on every page before launch.",
      "Photographs: the ones on the demo you approve, sized and placed, and any you send us.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). */
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "changes inside CivicRec; taking payments or registrations on the new site; an automatic feed from CivicRec, which is quoted separately if CivicRec offers one; the pages on cityofmarshall.com; new photography; printing; translation; and legal review of policies or of the accessibility rule, which stays with the city.",

    /**
     * THE BUILD PAGE, /build/marshallrec (glaze/launch-page.md). Never restates scope; that
     * is Exhibit A above. `needs` boxes are OURS to tick. The full question list lives on
     * the demo at /demo/before-launch; these are the items that gate launch.
     */
    project: {
      since: "2026-12-18",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "who",
          ask: "Who signs for the city, and whether the Parks, Recreation and Cemetery Board sees it first.",
          why: "It goes on the agreement. The proposal has a six-line summary to forward to the board.",
          done: false,
        },
        {
          id: "domain",
          ask: "Who has the GoDaddy login for marshallrec.com.",
          why: "We need it for ten minutes at launch. The public record shows the name expiring on February 5, 2027, so it is worth finding now.",
          done: false,
        },
        {
          id: "questions",
          ask: "Answers to the sixteen questions on the demo.",
          why: "Each dashed tag on the demo links to one: the last day for camp, what city residents pay for the pavilion, whether the late fee is $10 on everything.",
          done: false,
        },
        {
          id: "policies",
          ask: "Your refund, weather and photo rules, one short answer each.",
          why: "The Policies box in the catalog opens empty today, so families have nowhere to read them.",
          done: false,
        },
        {
          id: "photos",
          ask: "Photographs you like from hockey, hoops and camp, and a yes to the ones on the demo.",
          why: "The demo uses your own public photos. Somebody there should say which are fine to keep using.",
          done: false,
        },
        {
          id: "inbox",
          ask: "The inbox the volunteer form should land in, and who may post a notice.",
          why: "The notice line is your staff’s own, so we set up the people who can use it.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. It is the only step we cannot do for you.",
        },
        {
          title: "Every Sign up button, tested.",
          detail: "Each one opened on a phone to see that it lands on its own program in your catalog, and the volunteer form tested by sending a real one.",
        },
        {
          title: "Your notice line.",
          detail: "We put one up and take it down with your staff, on their own phones.",
        },
        {
          title: "Marshall Rec goes live.",
          detail: "On marshallrec.com. The catalog keeps running behind the Sign up buttons the whole time, so no registration is interrupted. The demo is deliberately hidden from Google today. That comes off on launch day.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://marshallrec.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "Marshall Rec’s site", href: "https://marshallrec.glazedweb.com/demo", note: "Where it lives until it is on marshallrec.com." },
        { label: "Before launch", href: "https://marshallrec.glazedweb.com/demo/before-launch", note: "The sixteen questions only your office can answer." },
        { label: "The full audit", href: "https://marshallrec.glazedweb.com/audit", note: "Every finding, each with the place it shows." },
      ],
      monthlyIs: [
        "Send us the season, get the pages, the calendar and the flyers.",
        "Hosting, security, backups, and a person who answers when something looks wrong.",
        "Small edits on the site within one business day.",
      ],
    },
  },
  fug: {
    slug: "fug",
    /** FUG, Inc., screen printing and embroidery on Woolley Drive: a cold pitch Kevin asked for
     *  2026-12-18, the letter at fug.glazedweb.com, the demo at /demo. On 2026-12-19 he asked for
     *  the store to be built in, in place of their InkSoft one. Every finding's source is in
     *  hershock48/fug README.md. Nothing sent. */
    client: "FUG, Inc.",
    /** Their own site calls the company FUG, Inc. TODO Kevin: confirm the legal name when they sign. */
    clientLegal: "FUG, Inc.",
    /** Tim and Jamie Howell own it, per the Marshall chamber. Which of them signs is theirs to say. */
    contactName: "",
    contactTitle: "",
    email: "",
    town: "Marshall, Michigan",
    /** Registered 2010-09-02 at GoDaddy, paid through 2030-09-02. */
    domain: "fugonline.com",
    domainNote:
      "The address stays in whatever name it is in now, and your email at it keeps working the whole time.",
    exhibit: "Exhibit A: FUG, Inc., website and store, prepared 2026-12-19",
    live: false,
    pitchUrl: "https://fug.glazedweb.com/",

    /** $3,000 build and $150 a month for the website, confirmed by Kevin 2026-12-19. The same day he
     *  asked for the store as a second monthly on top; $150 is that number, and the letter carries
     *  it (STORE in hershock48/fug tools/pages.mjs). This page bills one monthly, so `monthly` is the
     *  two added: $6,600 the first twelve months, $3,600 a year after. */
    buildFee: 3000,
    buildFeePaid: false,
    monthly: 300,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "It is two prices added together. $150 is the website: hosting, SSL, security updates and backups, new photos and jobs added as you send them, and the small edits you send us, each on the site within one business day. $150 is the store: the shop, the design page, quotes with payment, the shop desk and as many team stores as you open, kept working and up to date.",
    editExamples:
      "a new job for the work page, a new item in the shop, a photo of the new press, a holiday note.",

    scope: [
      "A new site on fugonline.com: home, services, our work, shop, design your own, team stores, about, contact and the quote page.",
      "The shop: the items in your InkSoft store, 426 of them on December 19, 2026, moved over at the same prices, sizes and colors. The picture is the supplier’s where the supplier allows it, and a drawing of the garment where it does not. You change a price, add an item or take one off sale from the shop desk, or send us a style number and we add it.",
      "Design your own: a customer puts words, a picture or both on the front and the back, sees them on the garment, enters the sizes and watches the price add up from the prices you set. They pay by card, or ask you for a price first.",
      "Quotes: a customer picks the item, the color and the sizes, gives a date and adds artwork. Each request reaches your inbox and your shop desk with the artwork attached. You send back a price, and the customer approves the artwork and pays on one page.",
      "Team stores: one for each team, with its own short address, a printable flyer with a code, prices you set and a day it closes. You open and close them yourself. Families pay by card, and the money goes to a card account in your name.",
      "Three team stores to start, set up with you.",
      "One order sheet for each store, counted by item and size and then listed by family, to print or to open as a spreadsheet.",
      "The shop desk: your private page, behind a sign-in, to open and close stores, price quotes, change the shop, read the order sheets, set the hours and post a note across the top of the site.",
      "The move from InkSoft: with you signed in, we copy out the products, customers and past orders your account lets us export, and hand you the files. The products go into the new shop. Both stores run side by side until you say the new one is ready.",
      "Our work: twenty-five jobs from your current site, each with the customer’s name and what you made, and the new ones you send before launch.",
      "Listings: a title, description and share picture on every page, and your address, hours and phone number in the form search engines read.",
      "Accessibility checked against WCAG 2.1 AA on every page before launch.",
      "Your old page addresses lead to the new ones.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). */
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "InkSoft’s own charges until your account there ends; the card company’s own fees; sales tax advice or filing; shipping labels; a library of ready-made designs; a live count of a supplier’s stock; purchase orders to suppliers and production scheduling; permission to use a school’s or a team’s name or logo, which comes from the school or the team; new photography; drawing or redrawing a customer’s artwork; and stocking, printing or delivering anything sold on the site.",

    /**
     * Part 3: online orders, the order fee and the move from InkSoft. The Mike's Place terms
     * fitted to a print shop. Kevin ruled the house 99¢ customer-paid order fee in on 2026-12-19;
     * the letter says the same, on every order paid for on the site.
     */
    moreTerms: [
      {
        title: "online orders, the order fee and the move from InkSoft",
        summary: "how online payments, the order fee and the move from InkSoft work",
        intro:
          "The store is part of this build: the shop, the design page, paid quotes and team stores. Customers pay in advance by card on a payment processor account in your name. These terms apply from the day the first order can be paid for on the site and are part of the agreement.",
        items: [
          {
            lead: "Your processor account, your money.",
            text: "Orders are paid through your own processor account and settle to the bank account you designate, on the processor’s schedule. glazedweb holds none of the money from a sale, takes no percentage of any order, and is not a party to the sale of anything you make. Your card processing rate is whatever the processor charges you, shown in your own account, and is your cost, unchanged by us.",
          },
          {
            lead: "The order fee.",
            text: "A flat order fee of 99¢ is added at checkout to each order paid for on the site, in the shop, on the design page, in a team store or on an approved quote. It is shown as its own line and named before the customer pays. The customer pays it; it is never deducted from your proceeds. It is collected by glazedweb as an application fee on that payment through our developer connection to your processor, and it is glazedweb’s revenue, covering the ordering service. Asking for a quote, phone orders, walk-ups and anything paid at your shop carry no fee.",
          },
          {
            lead: "Money raised for a team.",
            text: "When a store includes an amount for a team or a cause, the store adds it up for you. The amount settles to your account with the rest of the order, and paying it to the team is between you and the team.",
          },
          {
            lead: "Names and logos.",
            text: "Before a store opens, you get the permission of the school, team or other owner of any name or logo sold in it. Artwork a customer sends is between you and the customer, and whether to print it is your decision.",
          },
          {
            lead: "Tax and reporting.",
            text: "Sales tax on orders is calculated and collected on your processor account under your own tax settings, on the items and, where Michigan requires it, on the order fee. You remain responsible for the tax and the reporting on your own sales; glazedweb is responsible for the tax on its own fee revenue.",
          },
          {
            lead: "Changes and refunds.",
            text: "Whether an order can be changed or refunded is your policy, stated on the site as you direct, and honored by you. Nothing takes a card until you have said so and seen a test order work.",
          },
          {
            lead: "Records, card data, and responsibility.",
            text: "Order records and customer contact details are your content under Section 4(a). Card numbers are never entered on or stored by the site; the card is entered on the processor’s form. If we part ways, your payment history is already in your processor account, and the order records go with the rest of the project under Section 4(c). Section 7 applies to the store as it does to the rest of the site: glazedweb is not responsible for a late or wrong order, a refund, or an order lost to a failed or declined payment.",
          },
          {
            lead: "The store is yours too.",
            text: "When the build fee is paid, Section 4 gives you the store with the rest of the site: the code, the hosting and the logins. Parts of it are general-purpose tools under Section 4(e), which glazedweb may use for other shops. Your name, prices, customers, orders and artwork are never among them.",
          },
          {
            lead: "Your InkSoft account.",
            text: "Your account with InkSoft is between you and InkSoft. You decide when to end it and give the notice yourself, after you have the files we copied out and have checked them. InkSoft’s charges are yours until the account ends.",
          },
        ],
      },
    ],

    /**
     * THE BUILD PAGE, /build/fug (glaze/launch-page.md). Never restates scope; that is
     * Exhibit A above. `needs` boxes are OURS to tick. The full question list lives on the
     * demo at /demo/questions; these are the items that gate launch.
     */
    project: {
      since: "2026-12-19",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "name",
          ask: "The name the agreement should carry, and which of you signs.",
          why: "Your site says FUG, Inc. The agreement should carry the exact legal name.",
          done: false,
        },
        {
          id: "domain",
          ask: "The GoDaddy login for fugonline.com, for about ten minutes.",
          why: "We point the address at the new site on launch day and leave your email settings as they are.",
          done: false,
        },
        {
          id: "inksoft",
          ask: "An hour with your InkSoft account open.",
          why: "We copy out your products, customers and past orders together, and you show us which parts of it you use.",
          done: false,
        },
        {
          id: "logo",
          ask: "The file for the green lettering.",
          why: "The demo’s lettering is traced from your truck door, with the green from your Facebook Page. The real file will be cleaner.",
          done: false,
        },
        {
          id: "questions",
          ask: "Answers to the twelve questions on the demo.",
          why: "Each dashed tag on the demo links to one. The first is your hours, because your website and your Facebook Page disagree.",
          done: false,
        },
        {
          id: "cards",
          ask: "Which company takes your cards now.",
          why: "Order money should land in your own account. We connect the one you have if it allows it, or help you open one.",
          done: false,
        },
        {
          id: "photos",
          ask: "Twenty photos from this year, and a yes to the ones on the demo.",
          why: "The photos on your website went up in 2023. New ones show what the shop does now.",
          done: false,
        },
        {
          id: "team",
          ask: "The team for the first store on the new site, and its yes to using the logo.",
          why: "We set that one up together so it is ready to open on launch day.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. It is the only step we cannot do for you.",
        },
        {
          title: "Your items, moved over.",
          detail: "Everything in your InkSoft store, at the same prices, with you checking the list. InkSoft stays on.",
        },
        {
          title: "Quotes and cards, tested.",
          detail: "A real quote request with artwork, priced from your desk, approved and paid. Then a real order in the first team store. Both are refunded.",
        },
        {
          title: "Your shop desk.",
          detail: "We sit down with you on Woolley Drive. You price a quote, open a store, print an order sheet and change the hours on your own phone.",
        },
        {
          title: "FUG goes live.",
          detail: "On fugonline.com. The demo is deliberately hidden from Google today. That comes off on launch day. When you are happy with the new store, you give InkSoft its notice.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://fug.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "Your new site", href: "https://fug.glazedweb.com/demo", note: "Where it lives until it is on fugonline.com." },
        { label: "Your shop desk", href: "https://fug.glazedweb.com/demo/shop-desk", note: "Open a store, price a quote and read the order sheet." },
        { label: "Twelve questions", href: "https://fug.glazedweb.com/demo/questions", note: "The ones only you can answer." },
        { label: "The full audit", href: "https://fug.glazedweb.com/audit", note: "Every finding, each with the place it shows." },
      ],
      monthlyIs: [
        "Send us photos, finished jobs and style numbers, and they go on the site.",
        "Hosting, security, backups, and a person who answers when something looks wrong.",
        "The store kept working and up to date, with as many team stores as you open.",
      ],
    },
  },
  ogma: {
    slug: "ogma",
    /** Ogma Brewing Co., brewery and kitchen in downtown Jackson: a cold pitch Kevin asked for
     *  2026-12-22, the letter at ogma.glazedweb.com, the whole site rebuilt at /demo. Every
     *  finding's source is in hershock48/ogma README.md. Nothing sent. */
    client: "Ogma Brewing Co.",
    /** Their site and footer say Ogma Brewing Co. TODO Kevin: confirm the legal name when they sign. */
    clientLegal: "Ogma Brewing Co.",
    /** Kevin, 2026-12-22: it goes to Troy. Troy Craft is one of the three founders, with Kevin Craft and
     *  Andrew Volk (Life in Michigan, "Ogma Brewing Turns One Year Old"). His title and email are not
     *  known yet, so both stay empty until he gives them. */
    contactName: "Troy Craft",
    contactTitle: "",
    email: "",
    town: "Jackson, Michigan",
    domain: "ogmabrewing.com",
    domainNote:
      "The address stays in whatever name it is in now, and your email at it keeps working the whole time.",
    exhibit: "Exhibit A: Ogma Brewing Co., website and shop, prepared 2026-12-22",
    live: false,
    pitchUrl: "https://ogma.glazedweb.com/",

    /** Kevin ruled on the price 2026-12-22 ("The price is good"): $3,000 and $195 a month, set
     *  beside Dark Horse ($4,500 + $195) and FUG ($3,000 + $300). The letter
     *  reads the same two numbers from BUILD and MONTH in hershock48/ogma tools/pages.mjs:
     *  $5,340 the first twelve months, $2,340 a year after. Change both places together. */
    buildFee: 3000,
    buildFeePaid: false,
    monthly: 195,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "hosting, SSL, security updates and backups; the shop, the tap list and the owners’ page kept working and up to date; and the small edits you send us, each on the site within one business day.",
    editExamples:
      "new photos of The Hollow, a new page for a beer release, a change to the mug club perks, a news post you wrote.",

    scope: [
      "A new site on ogmabrewing.com: home, beer, food menu, what’s on, The Hollow, mug club, shop, visit, taproom rental, jobs and news.",
      "The food menu on your own page: every dish with its description and price, 23 on December 22, 2026. The order buttons open your Toast page, and Toast stays at the register.",
      "The tap list, read from the board you already keep in Untappd and printed on the page. You keep updating it where you do now.",
      "Open or closed right now in the header of every page, with the phone number and directions one tap away, and holiday hours you set yourself.",
      "What’s on: the weekly member specials, a calendar you post to, and The Hollow with a way to ask about booking it.",
      "The owners’ page: your private page, behind a sign-in, to post a notice, set holiday hours, add an event, open or close a job and mark a dish sold out.",
      "The shop: mug club memberships that renew each year, gift cards and merch, at your prices. Customers pay by card on a card account in your name.",
      "The move from Shopify: your products, prices and photos carried over. With you signed in, we copy out the customers and past orders your account lets us export, and hand you the files. Members renew on the new site when their year comes up.",
      "The contact, rental, jobs and membership waitlist forms, each reaching the inbox you name.",
      /** Kevin, 2026-12-22: "yes add the privacy pages". The audit's policy finding promises them. */
      "Privacy, terms, refund and shipping pages for the shop, written from your answers in plain words and linked from every footer.",
      "Listings: a title, description and share picture on every page, and your address, hours, phone number and menu in the form search engines read.",
      "Accessibility checked against WCAG 2.1 AA on every page before launch.",
      "Your old page addresses lead to the new ones.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). */
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "Your Toast, DoorDash and Untappd plans; Shopify’s own charges until your plan there ends; the card company’s own fees; ordering food on the site itself, which stays with Toast; sales tax advice or filing; shipping; new photography; writing your news posts; and stocking or delivering anything sold on the site.",

    /**
     * Part 3: the shop and the order fee. The FUG terms fitted to a brewery's shop. The 99¢
     * customer-paid order fee is the house default (Kevin ruled it in for FUG 2026-12-19);
     * the letter says the same, and Kevin approved the price as the letter states it 2026-12-22.
     */
    moreTerms: [
      {
        title: "the shop, the order fee and the move from Shopify",
        summary: "how shop payments, the order fee and the move from Shopify work",
        intro:
          "The shop is part of this build: memberships, gift cards and merch. Customers pay in advance by card on a payment processor account in your name. These terms apply from the day the first order can be paid for on the site and are part of the agreement.",
        items: [
          {
            lead: "Your processor account, your money.",
            text: "Orders are paid through your own processor account and settle to the bank account you designate, on the processor’s schedule. glazedweb holds none of the money from a sale, takes no percentage of any order, and is not a party to the sale of anything you sell. Your card processing rate is whatever the processor charges you, shown in your own account, and is your cost, unchanged by us.",
          },
          {
            lead: "The order fee.",
            text: "A flat order fee of 99¢ is added at checkout to each order paid for in the shop. It is shown as its own line and named before the customer pays. The customer pays it; it is never deducted from your proceeds. It is collected by glazedweb as an application fee on that payment through our developer connection to your processor, and it is glazedweb’s revenue, covering the shop service. Food and drink orders placed with Toast or DoorDash, and anything paid at the bar, carry no fee from us.",
          },
          {
            lead: "Memberships and gift cards.",
            text: "A membership renews on the customer’s card each year until they cancel, on the terms you set and state on the site. Gift card balances are yours to honor. How a gift card bought on the site is redeemed at the bar is agreed with you before the shop opens.",
          },
          {
            lead: "Tax and reporting.",
            text: "Sales tax on orders is calculated and collected on your processor account under your own tax settings, on the items and, where Michigan requires it, on the order fee. You remain responsible for the tax and the reporting on your own sales; glazedweb is responsible for the tax on its own fee revenue.",
          },
          {
            lead: "Changes and refunds.",
            text: "Whether an order can be changed or refunded is your policy, stated on the site as you direct, and honored by you. Nothing takes a card until you have said so and seen a test order work.",
          },
          {
            lead: "Records, card data, and responsibility.",
            text: "Order records and customer contact details are your content under Section 4(a). Card numbers are never entered on or stored by the site; the card is entered on the processor’s form. If we part ways, your payment history is already in your processor account, and the order records go with the rest of the project under Section 4(c). Section 7 applies to the shop as it does to the rest of the site: glazedweb is not responsible for a late or wrong order, a refund, or an order lost to a failed or declined payment.",
          },
          {
            lead: "The shop is yours too.",
            text: "When the build fee is paid, Section 4 gives you the shop with the rest of the site: the code, the hosting and the logins. Parts of it are general-purpose tools under Section 4(e), which glazedweb may use for other shops. Your name, prices, customers and orders are never among them.",
          },
          {
            lead: "Your Shopify, Toast, DoorDash and Untappd accounts.",
            text: "Those accounts are between you and each company. You decide when to end the Shopify plan and give the notice yourself, after you have the files we copied out and have checked them. The tap list on the site depends on your Untappd board staying up.",
          },
        ],
      },
    ],

    /**
     * THE BUILD PAGE, /build/ogma (glaze/launch-page.md). Never restates scope; that is
     * Exhibit A above. `needs` boxes are OURS to tick.
     */
    project: {
      since: "2026-12-22",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "name",
          ask: "The name the agreement should carry, and which of you signs.",
          why: "Your site says Ogma Brewing Co. The agreement should carry the exact legal name.",
          done: false,
        },
        {
          id: "domain",
          ask: "The login for wherever ogmabrewing.com is registered, for about ten minutes.",
          why: "We point the address at the new site on launch day and leave your email settings as they are.",
          done: false,
        },
        {
          id: "shopify",
          ask: "Half an hour with your Shopify account open.",
          why: "We copy out your products, members and past orders together, and you show us how memberships renew today.",
          done: false,
        },
        {
          id: "photos",
          ask: "A photo of the Kid’s Cheesy Rice, and any photos you would rather we use.",
          why: "The demo uses the dish photos from your Toast page and six photos from your Facebook page, The Hollow among them. Toast has none of that one dish.",
          done: false,
        },
        {
          id: "calendar",
          ask: "What is on for the next two months.",
          why: "The three events on the demo are examples. Yours go in before launch, and after that you post them yourself.",
          done: false,
        },
        {
          id: "jobs",
          ask: "Which jobs are open today.",
          why: "Your jobs page is dated May 27, 2024.",
          done: false,
        },
        {
          id: "type",
          ask: "Your logo file and the typefaces you use.",
          why: "The demo’s two typefaces stand in for yours.",
          done: false,
        },
        {
          id: "age",
          ask: "Whether the 21 and over question stays.",
          why: "Your site asks on a first visit and the demo does not. It is your call.",
          done: false,
        },
        {
          id: "cards",
          ask: "Which card account the shop should pay into.",
          why: "Shop money should land in your own account. We connect the one you have if it allows it, or help you open one.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. It is the only step we cannot do for you.",
        },
        {
          title: "Your shop, moved over.",
          detail: "Every product in your Shopify store, at the same prices, with you checking the list. Shopify stays on.",
        },
        {
          title: "Cards, tested.",
          detail: "A real membership and a real gift card, bought on the new site and paid by card. Both are refunded.",
        },
        {
          title: "Your owners’ page.",
          detail: "We sit down with you on Michigan Avenue. You post a show, set a holiday and mark a dish sold out on your own phone.",
        },
        {
          title: "Ogma goes live.",
          detail: "On ogmabrewing.com. The demo is deliberately hidden from Google today. That comes off on launch day. When you are happy with the new shop, you close the Shopify plan.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://ogma.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "Your new site", href: "https://ogma.glazedweb.com/demo", note: "Where it lives until it is on ogmabrewing.com." },
        { label: "Your owners’ page", href: "https://ogma.glazedweb.com/demo/desk", note: "Post a notice, set a holiday and mark a dish sold out." },
        { label: "The full audit", href: "https://ogma.glazedweb.com/audit", note: "Every finding, each with the place it shows." },
      ],
      monthlyIs: [
        "Send us photos, pages and posts, and they go on the site.",
        "Hosting, security, backups, and a person who answers when something looks wrong.",
        "The shop, the tap list and the owners’ page kept working and up to date.",
      ],
    },
  },
  nonnas: {
    slug: "nonnas",
    /** Nonna’s: The Trattoria, 584 Ada Dr SE, Ada. A cold pitch Kevin asked for 2026-12-22
     *  ("Do a glazed Web teardown of Nonna's Italian restaurant", at the quality of the
     *  FireKeepers one): the proposal at nonnas.glazedweb.com, the whole site rebuilt at
     *  /demo, the findings at /audit. Every finding's source is in hershock48/nonnas
     *  README.md. Nothing sent. */
    client: "Nonna’s: The Trattoria",
    /** Their footer says NONNA'S: THE TRATTORIA. LARA was not searched.
     *  TODO Kevin: confirm the legal name when they sign. */
    clientLegal: "Nonna’s: The Trattoria",
    /** Ron Cook is named as the owner, with Jean Cook, in the press this session could read;
     *  Nick Oostendorp is the general manager on their contact page. The proposal is addressed
     *  to both. TODO Kevin: who it goes to. The only address the site prints is the general
     *  manager's, so email stays empty until Kevin says. */
    contactName: "Ron Cook",
    contactTitle: "Owner",
    email: "",
    town: "Ada, Michigan",
    domain: "eatwithnonna.com",
    domainNote:
      "The address stays at Namecheap in whatever name it is in now, and your email keeps working the whole time.",
    exhibit: "Exhibit A: Nonna’s: The Trattoria, website, prepared 2026-12-23",
    live: false,
    pitchUrl: "https://nonnas.glazedweb.com/",

    /** A RECOMMENDATION UNTIL KEVIN RULES ON IT. $3,000 build and $150 a month, the Stagecoach
     *  and Soggy Bottom shape: a restaurant site with no card payments on it (reservations
     *  stay with OpenTable, gift cards stay with their gift card store, catering is a
     *  request). The proposal reads the same two numbers from BUILD and MONTH in
     *  hershock48/nonnas tools/pages.mjs: $4,800 the first twelve months, $1,800 a year
     *  after. Change both places together. */
    buildFee: 3000,
    buildFeePaid: false,
    monthly: 150,
    editAllowance: "2 hours per month",
    hourlyRate: 125,
    monthlyCovers:
      "Hosting, SSL, security updates and backups; the owners’ page kept working; and the changes you send us, each on the site within one business day.",
    editExamples:
      "a new seasonal menu, new photographs, a wine dinner, a change to your catering list.",

    scope: [
      "A new site on eatwithnonna.com: home, the menus, drinks, catering, gift cards and contact, with every page you have today.",
      "A page and an address for each menu: breakfast, lunch, dinner, brunch and dessert, each dish with its description and price, and the one being served right now marked.",
      "The wine list and the cocktails on their own page, with the wines searchable by name and by the glass.",
      "Your OpenTable booking box built into the home page, and Reserve on every screen opening that same box. Bookings land in your OpenTable account as they do today. OpenTable stays where it is.",
      "Chef’s features: a card on the home page and above the dinner menu that you change from your page, and a place for your wine dinners.",
      "Open or closed right now in the header of every page, with Call and Directions one tap away, and holiday hours you set once that come off when the day has passed.",
      "The owners’ page: your private page, behind a sign-in, to post a notice, set a holiday or an early closing, change the chef’s features, mark a dish sold out and change a price.",
      "Catering: your catering list with prices, and a request form that reaches the inbox you name. No payment is taken on the site.",
      "The contact form, delivered to the inbox you name.",
      "The gift cards page, with the button that opens your gift card store. The store stays where it is.",
      "Privacy and terms pages in plain words, linked from every footer.",
      "Listings: a title, description and share picture on every page; your name, address, hours, phone number and menus in the form search engines read; and your Google listing checked against the new site.",
      "Accessibility checked against WCAG 2.1 AA on every page before launch.",
      "Your old page addresses lead to the new ones.",
      /** TODO Kevin: the credit wording is asked per client (glaze/standards.md). */
      "The small studio credit in the footer.",
    ],
    notIncluded:
      "your OpenTable plan and its fees; your gift card store and its fees; your register and anything paid at the restaurant; online ordering or card payments on the site; new photography; Squarespace’s own charges until your plan there ends; printed menus; and delivery of any kind.",

    /**
     * THE BUILD PAGE, /build/nonnas (glaze/launch-page.md). Never restates scope; that is
     * Exhibit A above. `needs` boxes are OURS to tick.
     */
    project: {
      since: "2026-12-23",
      accepted: false,
      liveOnDomain: false,
      needs: [
        {
          id: "name",
          ask: "The name the agreement should carry, and who signs.",
          why: "Your site says Nonna’s: The Trattoria. The agreement should carry the exact legal name.",
          done: false,
        },
        {
          id: "prices",
          ask: "Your prices for breakfast, lunch, brunch and dessert, and for 17 cocktails.",
          why: "Your site prints prices for dinner and the wine list only. A photo of each printed menu is enough.",
          done: false,
        },
        {
          id: "domain",
          ask: "Your Namecheap login, where eatwithnonna.com is registered, for about ten minutes.",
          why: "We change one setting to point the address at the new site on launch day and leave your email settings as they are.",
          done: false,
        },
        {
          id: "inbox",
          ask: "The inbox for catering requests and for the contact form.",
          why: "Both forms reach a person. You choose who.",
          done: false,
        },
        {
          id: "spelling",
          ask: "A look at the 13 spelling changes listed in the audit.",
          why: "We corrected them on the demo. A name on a wine list is yours to rule on.",
          done: false,
        },
        {
          id: "photos",
          ask: "Any photographs you would rather we use.",
          why: "The demo uses photographs from your site, your Instagram and your Google listing. Tell us if any should come off, and send any you like better.",
          done: false,
        },
        {
          id: "hours",
          ask: "Your weekend hours.",
          why: "Your site, your Instagram and your OpenTable page each say something different for Saturday and Sunday.",
          done: false,
        },
        {
          id: "google",
          ask: "Access to your Google listing, as a manager.",
          why: "So the listing and the site say the same name, address and hours on launch day.",
          done: false,
        },
      ],
      steps: [
        {
          title: "You sign.",
          detail: "The agreement page. The build fee is invoiced, half now and half at launch, or paid in one go on the same page.",
        },
        {
          title: "Content in.",
          detail: "The list above. It is the only step we cannot do for you.",
        },
        {
          title: "Both sites, side by side.",
          detail: "The new site goes up at a private address with your real menus and prices while the old one stays on. We book a real table through it and send a real catering request.",
        },
        {
          title: "Your owners’ page.",
          detail: "We come to Ada Drive. You post a notice, set a holiday and mark a dish sold out on your own phone.",
        },
        {
          title: "Nonna’s goes live.",
          detail: "On eatwithnonna.com. The demo is deliberately hidden from Google today. That comes off on launch day. When you are happy with the new site, you close the Squarespace plan.",
        },
      ],
      links: [
        { label: "The proposal", href: "https://nonnas.glazedweb.com/", note: "What we found, what it costs, and the reasoning. It stays up." },
        { label: "Your new site", href: "https://nonnas.glazedweb.com/demo", note: "Where it lives until it is on eatwithnonna.com." },
        { label: "Your owners’ page", href: "https://nonnas.glazedweb.com/demo/desk", note: "Post a notice, set a holiday and mark a dish sold out." },
        { label: "The full audit", href: "https://nonnas.glazedweb.com/audit", note: "Every finding, each with the place it shows." },
      ],
      monthlyIs: [
        "Send us a menu, a photo or a date, and it goes on the site.",
        "Hosting, security, backups, and a person who answers when something looks wrong.",
        "Your Google listing and your site kept saying the same name and hours.",
      ],
    },
  },
};

export function getCustomOrder(slug) {
  return Object.prototype.hasOwnProperty.call(CUSTOM_ORDERS, slug) ? CUSTOM_ORDERS[slug] : null;
}

/** "$2,000", and "$11.90" when there are cents. */
export const money = (n) =>
  `$${n.toLocaleString("en-US", Number.isInteger(n) ? undefined : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Dollars to whole cents, the unit Stripe takes. 11.9 * 100 is not exactly 1190 in floating point. */
export const toCents = (n) => Math.round(n * 100);

/**
 * One-time lines on a client's FIRST monthly payment, and nothing after it.
 * Cascarelli's, 2026-12-06: the domain was registered for them and Kevin bills its
 * first year, $15, with the first month, so the first payment is $165 and every one
 * after is $150. An order declares them as
 *   firstInvoice: [{ name, label, amount }]
 * with the amount in dollars, cents allowed (The Gathering's is 11.9).
 * lib/monthly.js adds each as a one-time line on the
 * subscription's Checkout, so Stripe puts it on the first invoice only; the agreement
 * page, the acceptance record and the webhook note all read the same list from here.
 * Anything malformed is dropped, never charged: a typo in the registry must not put a
 * wrong amount on a card.
 */
export function firstInvoiceExtras(order) {
  const list = Array.isArray(order?.firstInvoice) ? order.firstInvoice : [];
  return list.filter((x) => x && typeof x.name === "string" && x.name && typeof x.label === "string" && x.label && Number.isFinite(x.amount) && x.amount > 0 && Math.abs(x.amount * 100 - toCents(x.amount)) < 1e-6);
}

/** What the first monthly payment comes to, in dollars. Added up in cents, so it matches the card. */
export const firstPaymentTotal = (order) =>
  (toCents(order.monthly) + firstInvoiceExtras(order).reduce((sum, x) => sum + toCents(x.amount), 0)) / 100;

/** "$15, one time, for the first year of cascarellisofhomer.com". Empty when there are none. */
export const firstInvoicePhrase = (order) =>
  firstInvoiceExtras(order)
    .map((x) => `${money(x.amount)}, one time, for ${x.label}`)
    .join(" and ");

/**
 * "Your content: 3 of 11." The one number on the project page that goes
 * up, computed from the registry so it cannot disagree with the list under
 * it. Missing or malformed `needs` counts as nothing to collect, never as a
 * crash on a page a client was sent a link to.
 */
export function contentProgress(order) {
  const needs = Array.isArray(order?.project?.needs) ? order.project.needs : [];
  return { done: needs.filter((n) => n && n.done === true).length, total: needs.length };
}

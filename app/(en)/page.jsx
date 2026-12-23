"use client";

import { LogoDefs, Mark, AnimatedMark, DripDivider, HeroDrip, OpenSign } from "@/components/Logo";
import { WorkCase } from "@/components/WorkCase";
import { CONTACT_EMAIL } from "@/lib/contact";
import { PRICING, usd, num } from "@/lib/pricing";
import { useHomeEffects } from "@/components/homeEffects";

export default function Home() {
  // Scroll effects live in components/homeEffects.js, shared with the Spanish
  // page at /do so the two homepages can't drift apart in behavior.
  useHomeEffects();

  return (
    <>
      <LogoDefs />

      <header>
        <div className="navwrap">
          {/* Was href="#", so the logo did nothing when clicked. Home is the
              one link every visitor expects a wordmark to be. */}
          <a className="brand" href="/">
            <Mark />
            <span className="bw">
              glazed<span>web</span>
            </span>
          </a>
          <nav>
            <a href="#menu">Menu</a>
            <a href="#process">Process</a>
            <a href="#work">Work</a>
            <a className="btn" href="/order">
              Get a site
            </a>
            {/* The ES pill that lived here is gone by Kevin's call (Aug 2026):
                it read as clutter to the US audience, and Dominican visitors
                never need it because middleware.js geo-routes them to /do on
                arrival. /do keeps its EN toggle as the escape hatch for a
                wrong geo guess; hreflang alternates in the layout still tell
                Google the two pages are the same site in two languages. */}
          </nav>
        </div>
      </header>

      <div className="hero">
        <div>
          <div className="kicker">Small-batch web studio · Marshall, MI</div>
          <h1>
            Websites people actually{" "}
            <em>
              crave
              <svg viewBox="0 0 200 14" preserveAspectRatio="none">
                <path
                  d="M4 10 C 40 2, 90 2, 120 7 C 150 11, 180 9, 196 5"
                  fill="none"
                  stroke="#BFE07A"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </svg>
            </em>
          </h1>
          <p className="sub">
            Hand-built sites for restaurants, shops, and anywhere with a counter. No templates, no third-party
            apps, no off-brand widgets. Order it like a donut: pick a flavor, we bake it fresh, it ships{" "}
            <span className="glazed">glazed</span>.
          </p>
          <div className="ctas">
            <a className="btn big" href="/order">
              Start your order
            </a>
            <a className="btn big ghost" href="#menu">
              See the menu
            </a>
          </div>
          <div className="proof">
            Launched in as little as <b>2 weeks</b> · Simple pricing · You own everything
          </div>
        </div>
        <div className="mark">
          <AnimatedMark />
        </div>
      </div>

      {/* Glaze band in place of the old scrolling ticker. The hero sits on
          --cream and #menu on --cream-2, so a cream-on-cream drip would be
          invisible; the band wears the mark's glaze instead — gradient, sheen,
          falling droplets — all inside HeroDrip. */}
      <HeroDrip />

      <section id="menu">
        <OpenSign />
        <div className="inner">
          <div className="sec-kicker" style={{ color: "var(--fern)" }}>
            The menu
          </div>
          <h2 className="sec-title">Order it like a donut.</h2>
          <p className="sec-sub">
            Three flavors. One build price, one small monthly that keeps your site hosted, secure, and up to date,
            with no surprise invoices. Every site is made from scratch, never from a template.
          </p>
          <div className="menu-grid">
            <div className="mcard reveal">
              <h3>The Original</h3>
              <div className="flavor">One-pager · classic glaze</div>
              <div className="price">
                <span className="was" aria-hidden="true">
                  market <s>{usd(PRICING.us.original.market)}</s>
                </span>
                $<span className="price-num" data-from={PRICING.us.original.market} data-to={PRICING.us.original.build}>{num(PRICING.us.original.build)}</span> <small>+ {usd(PRICING.us.original.monthly)}/mo</small>
              </div>
              <ul>
                <li>A single sharp page that says who you are and gets people to call</li>
                <li>Mobile-first, fast, and found on Google</li>
                <li>Contact form, map, hours. The essentials, done right</li>
                <li>Live in 2 weeks, then the monthly covers hosting, security, and small edits forever</li>
              </ul>
              <a className="btn ghost" href="/order?flavor=original">
                Order this
              </a>
            </div>
            <div className="mcard featured reveal">
              <div className="tag">Most popular</div>
              <h3>The Baker&apos;s Dozen</h3>
              <div className="flavor">Full site · double dipped</div>
              <div className="price">
                <span className="was" aria-hidden="true">
                  market <s>{usd(PRICING.us.dozen.market)}</s>
                </span>
                $<span className="price-num" data-from={PRICING.us.dozen.market} data-to={PRICING.us.dozen.build}>{num(PRICING.us.dozen.build)}</span> <small>+ {usd(PRICING.us.dozen.monthly)}/mo</small>
              </div>
              <ul>
                {/* Ordering leads, per Kevin's 2026-09-01 focus ruling: the
                    studio's audience is businesses that take orders, and the
                    most differentiated line item goes first, not third. */}
                <li>Online ordering or booking, built into your own site</li>
                <li>Up to 6 pages: services, about, gallery, the works</li>
                <li>Custom design that looks like you, not a theme</li>
                <li>SEO foundations + Google Business tune-up</li>
                <li>Monthly covers hosting, updates, edits, and a check-in</li>
              </ul>
              <a className="btn" href="/order?flavor=dozen">
                Order this
              </a>
            </div>
            <div className="mcard reveal">
              <h3>Custom Order</h3>
              <div className="flavor">Special recipe</div>
              <div className="price">Let&apos;s talk</div>
              <ul>
                <li>Online ordering, POS integration, stores, web apps</li>
                <li>Rebrands and redesigns of existing sites</li>
                <li>Care plan scoped to fit: hosting, updates, and edits</li>
                <li>If you can sketch it on a napkin, we can build it</li>
              </ul>
              <a className="btn ghost" href="/order?flavor=custom">
                Get a quote
              </a>
            </div>
          </div>
          {/* The counter, named where the menu is read. EN-only because it
              points at an English SEO page; /do mirrors the bullet order but
              its ordering story is still WhatsApp-first. */}
          <p className="menu-note">
            Take orders? We build the counter too: ordering on your own site, tied into your register, with no
            percentage commission. <a href="/online-ordering-website-michigan">How ordering works</a>
          </p>
          {/* Logo and brand work, mentioned here and nowhere bigger. Kevin's
              ask, 2026-12-17: "Add a mention". The number is the floor in
              lib/pricing.js. That floor buys a logo on its own, so the
              sentence says logo design starts there and leaves the brand kit
              unpriced. Written as a statement because the note above already
              opens on a question, and two in a row reads as a habit. The link
              sits inside the first sentence and the note ends on the price
              facts: a first draft closed on the link as its own short line and
              tells.mjs counted it as a second landing line on the page. It
              lands on /order, where the form asks whether the business has a
              logo. EN-only: no peso price is set, so /do says nothing. */}
          <p className="menu-note">
            If you need a logo, <a href="/order">tell us on the order form</a> and we can design one along with your
            site. Logo design starts at {usd(PRICING.us.brandKit.from)}, and a brand kit adds your colors and fonts.
          </p>
        </div>
      </section>

      <DripDivider fill="#FFFDF8" bg="var(--cream)" />

      <section id="process">
        <div className="inner">
          <div className="sec-kicker" style={{ color: "var(--fern)" }}>
            The process
          </div>
          <h2 className="sec-title">Out of the fryer in four steps.</h2>
          <div className="steps">
            <div className="step reveal">
              <div className="num">1</div>
              <h4>Pick your flavor</h4>
              <div className="sub">Discovery</div>
              <p>A 30-minute call. You talk about your business; we take notes and pick the right package together.</p>
            </div>
            <div className="step reveal">
              <div className="num">2</div>
              <h4>Mix the dough</h4>
              <div className="sub">Design</div>
              <p>We design your homepage first and show you. You react, we adjust. No big reveals, no surprises.</p>
            </div>
            <div className="step reveal">
              <div className="num">3</div>
              <h4>Into the fryer</h4>
              <div className="sub">Build</div>
              <p>We build the real thing: fast, mobile-first, accessible. You watch progress on a live link the whole time.</p>
            </div>
            <div className="step reveal">
              <div className="num">4</div>
              <h4>Glazed &amp; delivered</h4>
              <div className="sub">Launch</div>
              <p>Domain connected, Google set up, everything handed over. You own it all: code, content, accounts.</p>
            </div>
          </div>
        </div>
      </section>

      <DripDivider fill="#FDF6EC" bg="var(--chocolate-2)" />

      <section id="work">
        <div className="inner">
          <div className="sec-kicker">The case</div>
          <h2 className="sec-title" style={{ color: "#F3EAE1" }}>
            Straight from the shop.
          </h2>
          <p className="sec-sub">Recent work, and room in the case for yours.</p>
          {/* The cards are pictures of each client's live homepage. They are
              built in components/WorkCase.jsx so this page and /do cannot
              drift; only the words under each name live here. */}
          <WorkCase
            altLead="Homepage of"
            kinds={{
              devine: "Florist · Marshall, MI",
              copperac: "Sports bar · Marshall, MI",
              beanumber: "Nonprofit · child sponsorship · beanumber.org",
            }}
          />
        </div>
      </section>

      <DripDivider fill="#201712" bg="var(--raspberry)" />

      <section className="ctaband" id="order">
        <div className="inner">
          <h2>Hungry yet?</h2>
          <p>
            Tell us about your business in two minutes. We&apos;ll reply within one business day with a plan and a price.
            No calls required until you want one.
          </p>
          <a className="btn big" href="/order">
            Start your order →
          </a>
        </div>
      </section>

      <DripDivider fill="#E84D8A" bg="var(--chocolate-2)" />

      <footer>
        <div className="inner">
          <div className="foot-top">
            <div>
              <div className="foot-brand">
                <Mark width={30} height={38} hole="#201712" />
                <span className="bw">
                  glazed<span>web</span>
                </span>
              </div>
              <p style={{ marginTop: "var(--space-4)", fontSize: "var(--text-ui)", maxWidth: 260, lineHeight: 1.6 }}>
                Small-batch websites for small businesses. Baked in Marshall, Michigan, serving the whole state and
                everywhere else.
              </p>
            </div>
            <div className="foot-links">
              <div className="col">
                <b>Shop</b>
                <a href="#menu">The menu</a>
                <a href="#process">Process</a>
                <a href="#work">Work</a>
              </div>
              {/* Internal links are how Google discovers and weighs the
                  service pages; the sitemap alone is a hint, not a vote. */}
              <div className="col">
                <b>Services</b>
                <a href="/restaurant-website-design-michigan">Restaurant websites</a>
                <a href="/online-ordering-website-michigan">Online ordering</a>
                <a href="/restaurant-pos-integration-michigan">POS integration</a>
                <a href="/small-business-web-design-michigan">Small business sites</a>
              </div>
              <div className="col">
                <b>Contact</b>
                <span style={{ display: "block", color: "#A6907F", fontSize: "var(--text-ui)", marginBottom: "var(--space-2)" }}>
                  Marshall, Michigan
                </span>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                {/* Instagram and Facebook links lived here as href="#".
                    Neither account exists yet, so they went nowhere at all.
                    When the accounts are real, add them back here and add a
                    sameAs array to the Organization JSON-LD in layout.jsx at
                    the same time, which is what actually tells Google the
                    profiles belong to this business. */}
              </div>
            </div>
          </div>
          <div className="foot-bottom">
            <span>© 2026 Glazed Web. All rights reserved.</span>
            <span>Websites, fresh daily.</span>
          </div>
        </div>
      </footer>
    </>
  );
}

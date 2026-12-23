import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { LogoDefs, Mark } from "@/components/Logo";
import { CONTACT_EMAIL } from "@/lib/contact";
import { getCustomOrder, money, firstInvoicePhrase, firstPaymentTotal, AGREEMENT_VERSION, PROVIDER } from "@/lib/customOrders";
import { monthlyStatus } from "@/lib/monthly";
import { buildStatus, installments, paidHow, partAmount, partFee, partWord } from "@/lib/buildfee";
import { acceptCookieName, mayPay, validPass } from "@/lib/acceptance";
import CustomOrderAccept from "@/components/CustomOrderAccept";

/**
 * A Custom Order's own agreement page: /agreement/{slug}.
 *
 * SHAPE: the general terms are NOT restated here. They are the published
 * glazedweb Client Agreement v1.1 at /agreement, linked and incorporated by
 * reference, exactly the way the menu-order clickwrap works. What this page
 * adds is what the master leaves blank: Exhibit A with the client's scope
 * and numbers, where things stand (build fee paid, monthly plan running),
 * the buttons that pay the build fee and start the monthly plan on
 * glazedweb's Stripe (lib/buildfee.js, lib/monthly.js), and the acceptance
 * itself. The buttons stay hidden until the agreement is accepted
 * (lib/acceptance.js).
 *
 * Everything about the client comes from lib/customOrders.js. The monthly
 * status is read live from Stripe on every view (lib/monthly.js), so the
 * circle turns green the moment the plan starts, with no database.
 *
 * Noindex, not in the sitemap, not in any nav: the link Kevin sends is the
 * only way in. The URL is not a secret, and does not need to be; there is
 * nothing on it a client would mind their competitor reading, and the
 * acceptance and the card form both stand on their own.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const order = getCustomOrder(slug);
  return {
    title: order ? `Agreement for ${order.client} | Glazed Web` : "Agreement | Glazed Web",
    description: order ? `The custom-order agreement for ${order.client}: scope, pricing, and acceptance.` : undefined,
    robots: { index: false, follow: false },
    // Its own card, not the homepage's. The image comes from
    // opengraph-image.jsx beside this file; this block exists so the title
    // and description stop inheriting "Web Design in Michigan" from the
    // layout (Next replaces openGraph wholesale, glaze/link-cards.md).
    openGraph: order
      ? {
          siteName: "Glazed Web",
          type: "website",
          url: `https://www.glazedweb.com/agreement/${order.slug}`,
          title: `${order.client}: agreement and payments`,
          description: "Your agreement with Glazed Web. Accept it and pay on the same page.",
        }
      : undefined,
  };
}

function niceDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default async function CustomOrderPage({ params, searchParams }) {
  const { slug } = await params;
  const order = getCustomOrder(slug);
  if (!order) notFound();
  // A pay-rail-only entry (devine): the agreement's one home is on the
  // client's own host, and this page must never render a sparse twin of it.
  if (order.agreementUrl) redirect(order.agreementUrl);
  const sp = (await searchParams) || {};
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : undefined;
  const [status, build] = await Promise.all([monthlyStatus(order, sessionId), buildStatus(order, sessionId)]);
  // Pay buttons wait for the acceptance (Kevin, 2026-12-23; lib/acceptance.js).
  // `ok` is the pass in the client's signed copy; it rides along on the pay
  // links because this page cannot set the cookie itself.
  const ok = typeof sp.ok === "string" && validPass(order.slug, sp.ok) ? sp.ok : null;
  const saved = (await cookies()).get(acceptCookieName(order.slug))?.value;
  const payOpen = mayPay(order, { build, monthly: status, passes: [ok, saved] });
  const okQuery = ok ? `&ok=${ok}` : "";
  const payBase = `/api/pay/${order.slug}`;
  const payHref = `${payBase}?what=monthly${okQuery}`;
  const buildHref = `${payBase}?what=build${okQuery}`;
  const halfHref = `${payBase}?what=part${okQuery}`;
  const monthlyRunning = status.state === "active";
  const buildPaid = build.state === "paid";
  const buildHalf = build.state === "part";
  // No build fee at all (beanumber): the row and the price table say so in
  // words rather than printing "$0: paid", which reads like a bug.
  const noBuild = order.buildFee === 0;
  /*
    A build fee on hold (The Linden, Kevin 2026-12-22): the lounge is new, so
    the fee waits for a look at the business in three to six months and only
    the monthly is charged until then. `buildFeeHold` is the sentence that
    says so; while it is set and nothing is paid, the row shows it and offers
    no build button. Delete the field from the order when the fee comes due.
  */
  const hold = !buildPaid && !buildHalf && !noBuild && typeof order.buildFeeHold === "string" ? order.buildFeeHold : null;
  /*
    How the fee is split. Two parts (half to start, half at launch) unless
    the order says otherwise: Ruin the Party pays in three, the first the
    day the site goes live (2026-10-03). `order.schedule` is the sentence
    that says when each part is due; `each` is one part; `nextDue` is the
    part the button sells, which is the next unpaid one.
  */
  const n = installments(order);
  const word = partWord(order);
  const each = partFee(order);
  const half = each;
  const nextDue = buildHalf ? build.next : partAmount(order, 0);
  const schedule = order.schedule || "half to start and half at launch";
  const firstLabel = n === 2 ? `Pay half now, ${money(each)}` : `Pay the first ${word}, ${money(each)}`;
  const nextLabel = n === 2 ? `Pay the balance, ${money(nextDue)}, at launch` : build.remaining > nextDue ? `Pay the next ${word}, ${money(nextDue)}` : `Pay the last ${word}, ${money(nextDue)}`;
  // How and when the money so far came in: " by card on May 2, 2026", " by
  // check on ...", or just " on ..." when it came both ways (lib/buildfee
  // counts checks entered by hand alongside card payments).
  const howWhen = build.when ? `${paidHow(build.how) ? ` ${paidHow(build.how)}` : ""} on ${niceDate(build.when)}` : "";
  // A part paid outside Stripe on a deployment with no Stripe key: there is
  // no card door to offer, so the balance is invoiced.
  const cardOff = build.mode === "off";
  /*
    The monthly does not start until the build is paid in full AND the site
    is live on their domain (Kevin, 9 Sep 2026: "that should probably start
    once it's paid in full and launched"). Until then the row says when, and
    offers no button. `order.live` is the registry's word for launched.
    The "pay the build and start the monthly today" door went with it, for
    the same reason: it started the monthly before launch.
    `monthlyFromLaunch` is the exception an order can declare: the monthly
    starts the day the site is live whatever the build fee's state (Ruin the
    Party, whose build fee is paid in thirds after launch; Kevin, 2026-10-03).
  */
  // `monthlyNow` is the other exception: the plan may start today, before the
  // build is paid and before launch (The Linden, whose build fee is on hold).
  const canStartMonthly = ((buildPaid || order.monthlyFromLaunch === true) && order.live === true) || order.monthlyNow === true;
  /*
    One-time lines on the first monthly payment (Cascarelli's first year of the
    domain, 2026-12-06). The card form shows the larger first amount, so the
    page has to say it first, beside the button and again in the price table,
    or the client meets $165 on a page that promised $150.
  */
  const firstExtras = firstInvoicePhrase(order);
  const firstTotal = firstPaymentTotal(order);
  // Which row a ?pay= note belongs under: the build row for the build doors.
  const noteOnBuild = sp.what === "build" || sp.what === "both" || sp.what === "half" || sp.what === "part";
  /* A missing array is a typo in the registry, not a reason to 500 a legal
     page in front of the client who was sent the link. */
  const scope = Array.isArray(order.scope) ? order.scope : [];
  const payments = Array.isArray(order.payments) ? order.payments : [];
  const moreTerms = Array.isArray(order.moreTerms) ? order.moreTerms.filter((t) => t && t.title) : [];
  // Optional real screens of the build, sample data, between the scope and
  // the price (Anchor first, 2026-09-10). Never a substitute for the scope
  // text: a picture is not a term.
  const figures = Array.isArray(order.figures) ? order.figures.filter((f) => f && f.src) : [];
  // "…what it costs, and how the flavor feed and your data work, and how
  // online ordering and its fee work." One clause per part that has terms.
  const summaries = [
    ...(payments.length && order.paymentsSummary ? [order.paymentsSummary] : []),
    ...moreTerms.map((t) => t.summary).filter(Boolean),
  ];

  let payNote = null;
  if (sp.pay === "cancelled") payNote = "No charge was made. The button is here whenever you are ready.";
  if (sp.pay === "accept" && !payOpen) payNote = "Nothing was charged. Accept the agreement first, and the pay button appears here.";
  if (sp.pay === "held") payNote = "The build fee is on hold, so the card page was not opened and nothing was charged.";
  if (sp.pay === "failed") payNote = `The card page could not be opened just now. Try again in a minute, or email ${CONTACT_EMAIL}.`;
  if (sp.pay === "paid") payNote = "The build fee is already paid; nothing more is owed on it.";
  if (sp.pay === "running") payNote = "Your monthly plan is already running, so a second one was not started. The build fee is paid on its own, with the buttons here.";
  if (sp.pay === "half-paid" || sp.pay === "part-paid")
    payNote = n === 2 ? "The deposit is already paid. Only the balance is left, and it is due at launch." : `Part of the build fee is already paid. The rest is sold one ${word} at a time, from the button below.`;

  // Stands where the pay buttons will be until the agreement is accepted. When
  // Stripe cannot be read they may have paid already, so nothing is offered and
  // the row's own "refresh in a minute" line speaks instead.
  const acceptFirst = build.unsure || status.unsure ? null : (
    <span className="agr-btns">
      <a className="btn" href="#accept">
        Accept the agreement first
      </a>
    </span>
  );

  return (
    <>
      <LogoDefs />
      <header>
        <div className="navwrap">
          {/*
            The mark goes back to where he came from, the proposal, when the
            client has one (Kevin, 9 Sep 2026). A page that exists for one
            client should not dump him on the studio's homepage. Clients
            without a proposal, Chism, keep the default.
          */}
          <a className="brand" href={order.pitchUrl || "/"} aria-label={order.pitchUrl ? "glazedweb, back to the proposal" : "glazedweb home"}>
            <Mark />
            <span className="bw">
              glazed<span>web</span>
            </span>
          </a>
          <nav>
            <Link href="/agreement">The terms</Link>
            <a className="btn" href={`mailto:${CONTACT_EMAIL}`}>
              Ask Kevin
            </a>
          </nav>
        </div>
      </header>

      <main className="legal-wrap">
        <div className="sec-kicker" style={{ color: "var(--fern)" }}>
          Custom Order · {order.client}
        </div>
        <h1>Your agreement, in plain English.</h1>
        <p className="legal-lead">
          Two documents make the whole deal, and both are on this page or one tap from it. The first is the{" "}
          <Link href="/agreement">{AGREEMENT_VERSION}</Link>, the same published terms every glazedweb client gets: you
          own the site outright, month to month, thirty days&rsquo; notice, no penalty, Michigan law. The second is the
          Exhibit A below, which fills in {order.live ? "what was built" : "what we build"} for you, what it costs
          {summaries.map((s) => `, and ${s}`).join("")}. Accepting at the bottom accepts both together.
        </p>
        <p className="agr-note">
          If anything is unclear, ask before accepting: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>

        <section className="legal">
          <h2>Where things stand</h2>
          <ul className="agr-status">
            <li>
              <span className={`st-ic ${buildPaid ? "done" : buildHalf ? "half" : "open"}`} aria-hidden="true" />
              <div>
                <b>
                  {noBuild ? "No build fee" : `Build fee, ${money(order.buildFee)}`}
                  {noBuild ? "" : buildPaid ? ": paid" : buildHalf ? (n === 2 ? ": half paid" : `: ${build.count} of ${n} paid`) : hold ? ": on hold" : ""}
                  {!buildPaid && build.mode === "test" ? <span className="agr-mode">test mode</span> : null}
                </b>
                {noBuild ? (
                  <span>None on this order. The site is yours: code, content, and accounts.</span>
                ) : buildPaid ? (
                  <span>
                    Paid in full{paidHow(build.how) ? howWhen : ""}. The site is yours: code, content, and accounts.
                  </span>
                ) : buildHalf ? (
                  <span>
                    {n === 2
                      ? `Half paid, ${money(build.paid)}${howWhen}. The balance, ${money(build.remaining)}, is due at launch${cardOff ? "; we invoice it." : ", from the same button below whenever you are ready."}`
                      : `${money(build.paid)} paid so far (${build.count} of ${n}), the last on ${niceDate(build.when)}. ${money(build.remaining)} to come, ${schedule}; ${cardOff ? "we invoice each one." : `the next ${word} is the button below.`}`}
                  </span>
                ) : hold ? (
                  <span>{hold}</span>
                ) : build.state === "off" ? (
                  <span>Due on acceptance. We invoice it, {schedule}; nothing is owed until the invoice arrives.</span>
                ) : (
                  <span>
                    {n === 2
                      ? "Due on acceptance. Half now and half at launch, or all of it in one go, by card here; or we invoice it on the same terms. Nothing is owed until you choose."
                      : `In ${n} payments of ${money(each)}: ${schedule} By card here, one at a time, or all of it in one go; or we invoice it on the same terms.`}
                    {build.unsure ? " (We could not reach Stripe to check just now; if you already paid, refresh in a minute.)" : ""}
                  </span>
                )}
                {buildHalf ? (
                  cardOff ? null : (
                    <span className="agr-btns">
                      <a className="btn" href={halfHref}>
                        {nextLabel}
                      </a>
                    </span>
                  )
                ) : !buildPaid && !hold && build.state !== "off" && !payOpen ? (
                  acceptFirst
                ) : !buildPaid && !hold && build.state !== "off" ? (
                  <span className="agr-btns">
                    <a className="btn" href={halfHref}>
                      {firstLabel}
                    </a>
                    <a className="btn ghost" href={buildHref}>
                      Pay the build in full, {money(order.buildFee)}
                    </a>
                  </span>
                ) : null}
                {payNote && noteOnBuild && !buildPaid ? <span className="agr-paynote">{payNote}</span> : null}
              </div>
            </li>
            <li>
              <span className={`st-ic ${monthlyRunning ? "done" : "open"}`} aria-hidden="true" />
              <div>
                <b>
                  Monthly care, {money(order.monthly)} a month{monthlyRunning ? ": running" : ""}
                  {status.mode === "test" ? <span className="agr-mode">test mode</span> : null}
                </b>
                {monthlyRunning ? (
                  <span>
                    Started {niceDate(status.since)}. Charged to your card on the same day each month. Stop it any time
                    with thirty days&rsquo; notice{hold ? "" : ", and the site stays yours"}.
                    {status.pastDue ? " The last payment did not go through; Stripe will retry and email you." : ""}
                  </span>
                ) : !canStartMonthly ? (
                  <span>
                    Not started yet, and not due yet. It begins{" "}
                    {order.monthlyFromLaunch ? "the day the site is live on your domain" : "once the build fee is paid in full and the site is live on your domain"}
                    ; we send you the link then, and this circle turns green once the plan is running.
                  </span>
                ) : status.state === "off" ? (
                  <span>
                    Not started yet. The card link is not switched on yet; Kevin will text you when it is, and this circle
                    turns green once the plan is running.
                  </span>
                ) : (
                  <span>
                    Not started yet. One card form, the same as any online checkout, and it runs month to month from
                    today. You will get a receipt each month, and you can stop it any time.
                    {firstExtras
                      ? ` The first payment is ${money(firstTotal)}, which is the first month plus ${firstExtras}. Every month after that is ${money(order.monthly)}.`
                      : ""}
                    {status.unsure ? " (We could not reach Stripe to check just now; if you already started it, refresh in a minute.)" : ""}
                  </span>
                )}
                {canStartMonthly && !monthlyRunning && status.state !== "off" && !payOpen ? (
                  acceptFirst
                ) : canStartMonthly && !monthlyRunning && status.state !== "off" ? (
                  <a className="btn" href={payHref}>
                    Start the monthly plan
                  </a>
                ) : null}
                {payNote && !noteOnBuild && !monthlyRunning ? <span className="agr-paynote">{payNote}</span> : null}
              </div>
            </li>
          </ul>

          <h2>Exhibit A, part 1: {order.live ? "what was built" : "what we build"}</h2>
          <p>
            Custom Order, prepared for {order.clientLegal}, {order.town}. The site is {order.live ? "live" : "to be published"} at{" "}
            <a href={`https://${order.domain}`} target="_blank" rel="noopener noreferrer">
              {order.domain}
            </a>
            {order.live
              ? ". Design, build and launch are done, the two pre-launch revision rounds were used, and what continues is the hosting and care the monthly fee covers. Changes from here are included edits or quoted work, as in part 2."
              : "."}
          </p>
          <ol className="agr-scope">
            {scope.map((s) => (
              <li key={s.slice(0, 40)}>{s}</li>
            ))}
          </ol>
          <p>
            <b>Not included</b>, and quoted separately if wanted: {order.notIncluded}
          </p>

          {figures.length ? (
            <>
              <h2>What that looks like</h2>
              <p className="agr-note">
                Real screens from the build, with sample data. All of it is live and yours to click through before
                you accept.
              </p>
              <div className="agr-figs">
                {figures.map((f) => (
                  <figure key={f.src} className={f.width && f.height && f.height > f.width ? "tall" : undefined}>
                    <img src={f.src} width={f.width} height={f.height} alt={f.alt} loading="lazy" />
                    {f.caption ? <figcaption>{f.caption}</figcaption> : null}
                  </figure>
                ))}
              </div>
            </>
          ) : null}

          <h2>Exhibit A, part 2: what it costs</h2>
          <table className="agr-terms">
            <tbody>
              <tr>
                <td>Build fee</td>
                <td>
                  {noBuild ? "None. " : `${money(order.buildFee)}, one time. `}
                  {noBuild
                    ? "The site was built and launched at no charge, and nothing is owed on it."
                    : buildPaid
                    ? "Paid in full; nothing further is owed on it."
                    : buildHalf
                      ? n === 2
                        ? `Half paid, ${money(build.paid)}. The balance, ${money(build.remaining)}, is due at launch.`
                        : `${money(build.paid)} paid (${build.count} of ${n}). ${money(build.remaining)} to come, ${schedule}`
                      : hold
                        ? hold
                      : n === 2
                        ? "Due on acceptance: half to start and half at launch, or in full, by card above or invoiced separately."
                        : `In ${n} payments of ${money(each)}: ${schedule} By card above or invoiced separately.`}
                </td>
              </tr>
              <tr>
                <td>Monthly service fee</td>
                <td>
                  {money(order.monthly)} a month,{" "}
                  {order.monthlyNow && !order.live
                    ? "starting the day you start it above."
                    : order.live
                    ? order.monthlyFromLaunch
                      ? "from the day the site went live, started above."
                      : "starting the day you start it above."
                    : order.monthlyFromLaunch
                      ? "starting the day the site is live on your domain; we send you the link then."
                      : "starting once the build fee is paid in full and the site is live on your domain; we send you the link then."}{" "}
                  {order.monthlyCovers} Month to month; thirty days&rsquo; notice ends it{hold ? "" : ", and the site stays yours"}.
                  {firstExtras
                    ? ` The first payment also carries ${firstExtras}, so the first payment is ${money(firstTotal)} and every payment after it is ${money(order.monthly)}.`
                    : ""}
                </td>
              </tr>
              <tr>
                <td>Included edits</td>
                <td>
                  Up to {order.editAllowance} of small edits: {order.editExamples}
                </td>
              </tr>
              <tr>
                <td>Beyond scope</td>
                <td>
                  {money(order.hourlyRate)} per hour, always quoted and approved by you in writing before any work starts.
                  Nothing lands on a bill unannounced.
                </td>
              </tr>
              <tr>
                <td>The domain</td>
                <td>
                  {order.domain}. Yours, for the benefit of your business; transferred to any registrar account you name,
                  free, whenever you ask.
                  {order.domainNote ? ` ${order.domainNote}` : ""}
                </td>
              </tr>
            </tbody>
          </table>

          {/*
            Part 3 is the clause the master agreement has no home for, and it
            differs per client: Chism's is Square deposits, True North's is the
            flavor feed and who owns that data. A client with no such clause
            gets no part 3 at all, because an empty list under a live "these
            terms apply" heading is worse than no section.
          */}
          {payments.length ? (
            <>
              <h2>Exhibit A, part 3: {order.paymentsTitle}</h2>
              <p>{order.paymentsIntro}</p>
              <ol className="agr-scope">
                {payments.map((p) => (
                  <li key={p.lead}>
                    <b>{p.lead}</b> {p.text}
                  </li>
                ))}
              </ol>
            </>
          ) : null}

          {/*
            Further terms, one part each, numbered after part 3. True North's
            first is online ordering and the order fee (Kevin, 9 Sep 2026:
            "this will basically all be one build out"). Same shape as part 3
            so the acceptance record (api/agreement) and this page cannot
            disagree about what was accepted.
          */}
          {moreTerms.map((t, i) => (
            <div key={t.title}>
              <h2>
                Exhibit A, part {(payments.length ? 4 : 3) + i}: {t.title}
              </h2>
              {t.intro ? <p>{t.intro}</p> : null}
              <ol className="agr-scope">
                {(Array.isArray(t.items) ? t.items : []).map((p) => (
                  <li key={p.lead}>
                    <b>{p.lead}</b> {p.text}
                  </li>
                ))}
              </ol>
            </div>
          ))}

          {/* The margin keeps the heading clear of the sticky header when the button above jumps here. */}
          <h2 id="accept" style={{ scrollMarginTop: 84 }}>
            Accept
          </h2>
          <p>
            Typing your name and checking the box forms the agreement, the same way checking out online forms one. You
            will get a copy of the signed record by email, and so will we. That email records the version, the scope,
            the numbers, your name, and the time.
          </p>
          {/*
            What the accept panel offers AFTER "Accepted" mirrors the rows
            above: the half-down and full doors while the build is unpaid, the
            balance once a deposit is in, and the monthly only when it may
            start (paid in full and live). The "pay the build and start the
            monthly today" door is gone (Kevin, 9 Sep 2026), so bothHref is
            null, the value the panel already handled for every other state.
          */}
          <CustomOrderAccept
            slug={order.slug}
            business={order.client}
            contactName={order.contactName}
            contactTitle={order.contactTitle}
            email={order.email}
            payHref={canStartMonthly && !monthlyRunning && status.state !== "off" ? payHref : null}
            buildHref={!buildPaid && !buildHalf && !hold && build.state !== "off" ? buildHref : null}
            halfHref={!buildPaid && !hold && build.state !== "off" ? halfHref : null}
            halfAmount={money(nextDue)}
            balance={buildHalf}
            parts={n}
            partWord={word}
            schedule={schedule}
            bothHref={null}
          />

          <p className="agr-note agr-foot">
            {PROVIDER} · Kevin Hershock · Marshall, Michigan · {CONTACT_EMAIL} · {AGREEMENT_VERSION}
          </p>
        </section>
      </main>

      <footer className="order-foot">
        <Link href="/">← Glazed Web</Link>
        <span>Marshall, Michigan · {CONTACT_EMAIL}</span>
      </footer>
    </>
  );
}

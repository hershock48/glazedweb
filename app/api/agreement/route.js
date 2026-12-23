import { getCustomOrder, money, firstInvoicePhrase, firstPaymentTotal, AGREEMENT_VERSION, AGREEMENT_URL, AGREEMENT_PDF, PROVIDER } from "@/lib/customOrders";
import { record, EVENTS } from "@/lib/analytics";
import { ORDER_TO } from "@/lib/contact";
import { stripeMode } from "@/lib/stripe";
import { offlineParts, paidHow } from "@/lib/buildfee";
import { acceptCookie, acceptPass } from "@/lib/acceptance";

/**
 * Where a Custom Order acceptance lands. Clickwrap, the same mechanism as
 * the menu-order form on /order: the client reads the published v1.1 terms
 * plus the Exhibit A on their page, types their name, ticks the box, and
 * THE EMAIL IS THE RECORD. Both parties get a copy carrying the version,
 * the exhibit, the typed name and title, and the server's timestamp.
 *
 * glazedweb.com keeps no database, and this does not need one: the menu
 * orders have run on the email record since the first one. The full record
 * is logged before anything can fail, and when mail cannot be sent the page
 * hands the visitor a prefilled mailto carrying the same text rather than a
 * false "you're all set."
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FROM = process.env.ORDER_FROM_EMAIL || "orders@glazedweb.com";
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Part of the build fee paid outside Stripe before acceptance (lib/buildfee.js,
 *  offlineParts), so the signed record says what is already paid and what is owed. */
function offlineNote(order) {
  const parts = offlineParts(order);
  if (!parts.length) return "";
  const paid = parts.reduce((sum, p) => sum + p.amount, 0);
  const each = parts.map((p) => `${money(p.amount)} ${paidHow(p.how) || "paid"} on ${p.when.slice(0, 10)}`).join(", ");
  return paid >= order.buildFee
    ? `, paid in full before acceptance (${each}); nothing further owed on it`
    : `, ${money(paid)} of it paid before acceptance (${each}); ${money(order.buildFee - paid)} still owed`;
}

/** A build fee on hold (order.buildFeeHold), in the page's own sentence. */
function holdNote(order) {
  return typeof order.buildFeeHold === "string" && order.buildFeeHold ? `, on hold. ${order.buildFeeHold.replace(/\.$/, "")}` : "";
}

function recordText(order, a) {
  return [
    `AGREEMENT ACCEPTED`,
    ``,
    `${AGREEMENT_VERSION}`,
    `${order.exhibit}`,
    ``,
    `Provider:    ${PROVIDER} (Kevin Hershock)`,
    `Business:    ${a.business}`,
    `Accepted by: ${a.name}${a.title ? `, ${a.title}` : ""}`,
    `Email:       ${a.email}`,
    `Accepted at: ${a.acceptedAt} (server time)`,
    `Record id:   ${a.id}`,
    `From IP:     ${a.ip}`,
    ``,
    `Terms: ${AGREEMENT_URL} (v1.1), incorporated by reference.`,
    `Exhibit A as shown at glazedweb.com/agreement/${order.slug} on the acceptance date:`,
    ``,
    order.buildFee === 0
      ? `  Build fee: none. The site was built and launched at no charge; nothing is owed on it.`
      : `  Build fee ${money(order.buildFee)}${order.buildFeePaid ? ", paid in full before acceptance; nothing further owed on it" : offlineNote(order) || holdNote(order)}${!order.buildFeePaid && order.installments > 2 ? `, in ${order.installments} payments of ${money(Math.round(order.buildFee / order.installments))}: ${order.schedule || ""}` : ""}.`,
    `  Monthly service fee ${money(order.monthly)}, month to month, ${order.monthlyFromLaunch ? "from the day the site is live on the client's domain, " : ""}started by the client on glazedweb.com.`,
    /* One-time lines on the first payment, when the order has any, in the page's words. */
    ...(firstInvoicePhrase(order)
      ? [`  The first monthly payment also carries ${firstInvoicePhrase(order)}, so the first payment is ${money(firstPaymentTotal(order))} and every payment after it is ${money(order.monthly)}.`]
      : []),
    `  Edit allowance ${order.editAllowance}. Additional work ${money(order.hourlyRate)}/hour, quoted and approved in advance.`,
    `  The site is ${order.live ? "live" : "to be published"} at ${order.domain}.`,
    ...(order.domainNote ? [`  The domain: ${order.domainNote}`] : []),
    ``,
    /* Same guard as the page: a registry typo must not throw inside the one
       request that records a client's acceptance. And part 3 is per client,
       so a client without one gets no heading for it. */
    ...(Array.isArray(order.scope) ? order.scope : []).map((s, i) => `  Scope ${i + 1}. ${s}`),
    `  Not included: ${order.notIncluded}`,
    ``,
    ...(Array.isArray(order.payments) && order.payments.length
      ? [
          `  Exhibit A, part 3, ${order.paymentsTitle}:`,
          ...order.payments.map((p, i) => `  ${i + 1}. ${p.lead} ${p.text}`),
        ]
      : []),
    /* Further parts, numbered exactly as the page numbers them, so the
       record of what was accepted matches what was shown, clause for clause. */
    ...(Array.isArray(order.moreTerms) ? order.moreTerms : [])
      .filter((t) => t && t.title)
      .flatMap((t, i) => [
        ``,
        `  Exhibit A, part ${(Array.isArray(order.payments) && order.payments.length ? 4 : 3) + i}, ${t.title}:`,
        ...(t.intro ? [`  ${t.intro}`] : []),
        ...(Array.isArray(t.items) ? t.items : []).map((p, j) => `  ${j + 1}. ${p.lead} ${p.text}`),
      ]),
  ].join("\n");
}

/** For a browser poke while wiring things up: says whether the pieces exist,
    never what they are. */
export async function GET() {
  return Response.json({
    mail: !!process.env.RESEND_API_KEY,
    recordTo: process.env.AGREEMENT_TO ? "AGREEMENT_TO" : "default (orders inbox)",
    stripe: stripeMode(),
    webhook: !!process.env.STRIPE_WEBHOOK_SECRET,
  });
}

export async function POST(req) {
  let raw;
  try {
    raw = await req.json();
  } catch {
    return Response.json({ error: "Empty submission." }, { status: 400 });
  }
  const p = raw ?? {};
  const order = getCustomOrder(str(p.slug, 40));
  if (!order) return Response.json({ error: "Unknown order." }, { status: 404 });

  const name = str(p.name, 120);
  const title = str(p.title, 120);
  const business = str(p.business, 160) || order.client;
  const email = str(p.email, 200);
  if (p.agreed !== true) return Response.json({ error: "The agreement box was not checked." }, { status: 400 });
  if (name.length < 2) return Response.json({ error: "A full name is required." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "A working email is required; your copy of the record goes there." }, { status: 400 });
  }

  const a = {
    id: `agr_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
    business,
    name,
    title,
    email,
    acceptedAt: new Date().toISOString(),
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown",
  };
  const text = recordText(order, a);
  console.log(`[agreement] acceptance ${a.id}:\n${text}`);

  const key = process.env.RESEND_API_KEY;
  const to = process.env.AGREEMENT_TO || ORDER_TO;
  if (!key) {
    console.log(`[agreement] acceptance ${a.id} NOT emailed: RESEND_API_KEY not set.`);
    return Response.json({ state: "unconfigured", record: text });
  }

  const send = (msg) =>
    fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: `glazedweb <${FROM}>`, to: [msg.to], reply_to: msg.replyTo, subject: msg.subject, text: msg.text }),
    });

  // Kevin's copy decides success; it is the countersignature record.
  try {
    const res = await send({ to, replyTo: email, subject: `Agreement accepted: ${business} (${AGREEMENT_VERSION})`, text });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    // A 2xx is not an acceptance. Resend answers an accepted message with a
    // body carrying an id, and that id is the only evidence it took the
    // countersignature record. A 2xx with any other body, which is what a
    // changed API surface or a proxy in front of the call looks like, queued
    // nothing, and THE EMAIL IS THE RECORD: state "sent" would tell a client
    // their acceptance is filed when no copy of it exists anywhere but the log.
    const accepted = await res.json().catch(() => null);
    if (!accepted || typeof accepted.id !== "string" || !accepted.id) {
      throw new Error(`${res.status} with no acceptance id`);
    }
  } catch (err) {
    console.error(`[agreement] acceptance ${a.id} send FAILED:`, err);
    return Response.json({ state: "send-failed", record: text });
  }

  // Accepting is what opens the pay buttons (lib/acceptance.js). The link in
  // the client's copy carries the pass, so it works on any device they open
  // the email on; the cookie below covers this browser.
  const pass = acceptPass(order.slug);
  const page = `https://www.glazedweb.com/agreement/${order.slug}`;

  // The client's copy is best-effort but AWAITED: fire-and-forget dies on
  // serverless the moment the response returns.
  try {
    await send({
      to: email,
      replyTo: to,
      subject: `Your signed copy: ${AGREEMENT_VERSION}, ${business}`,
      text: `This is your record of acceptance. Keep this email.\n\n${text}\n\nThe full terms: ${AGREEMENT_URL}\nPDF copy: ${AGREEMENT_PDF}\n\nYour agreement page, for payments whenever one is due: ${pass ? `${page}?ok=${pass}` : page}`,
    });
  } catch (err) {
    console.error(`[agreement] acceptance ${a.id} client copy not sent:`, err);
  }

  // Counted only once Kevin's copy, the countersignature record, is filed.
  record(EVENTS.AGREEMENT_ACCEPTED, { slug: order.slug });
  const cookie = acceptCookie(order.slug);
  return Response.json({ state: "sent", ok: pass }, { headers: cookie ? { "Set-Cookie": cookie } : {} });
}

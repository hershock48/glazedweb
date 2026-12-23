import { getCustomOrder } from "@/lib/customOrders";
import { record, EVENTS } from "@/lib/analytics";
import { createMonthlyCheckout, monthlyStatus } from "@/lib/monthly";
import { buildStatus, createBuildCheckout } from "@/lib/buildfee";
import { stripeKey } from "@/lib/stripe";
import { acceptCookie, acceptCookieName, acceptedOnRecord, mayPay, validPass } from "@/lib/acceptance";

/**
 * "Pay the build in full", "Pay half now", "Pay the next third", "Pay the
 * balance", or "Start the monthly plan". A plain link on /agreement/{slug}
 * lands here with ?what=build, ?what=part (?what=half is the same door),
 * ?what=both or ?what=monthly (the default); we open
 * a Stripe Checkout session for that and send them to it. No JavaScript
 * needed on the page, and nothing about the amount comes from the browser:
 * the number is read from lib/customOrders.js.
 *
 * Every failure goes back to the agreement page with a reason in the query,
 * where the page says so in words. A client should never see a JSON error.
 *
 * The build fee is refused twice over, because a stale tab can hold a link
 * the page no longer shows: paid in full means every build door redirects
 * to ?pay=paid; a part already paid means the full-fee doors redirect to
 * ?pay=part-paid and only the next part (another ?what=part) is sold.
 * Both doors that start a monthly plan are refused while one is running, for
 * the same reason. And when Stripe cannot say what is already paid or running,
 * no door opens: the client is asked to try again, never sold it twice.
 *
 * No door opens before the agreement is accepted (lib/acceptance.js): a typed
 * or stale link goes back to the page, which says to accept first.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req, { params }) {
  const { slug } = await params;
  const order = getCustomOrder(slug);
  if (!order) return new Response("Not found", { status: 404 });

  const proto = req.headers.get("x-forwarded-proto") || "https";
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "www.glazedweb.com";
  const origin = `${proto}://${host}`;
  // A client whose agreement lives on its own host (devine) goes back
  // there, never to a twin page here; lib/buildfee and lib/monthly honor
  // the same field for Stripe's success and cancel returns.
  const back = order.agreementUrl || `${origin}/agreement/${order.slug}`;

  const query = new URL(req.url).searchParams;
  const what = query.get("what");
  const kind = what === "build" || what === "both" ? what : what === "half" || what === "part" ? "part" : "monthly";
  if (!stripeKey()) return Response.redirect(`${back}?pay=off&what=${kind}`, 303);
  // A build fee on hold (order.buildFeeHold) is not for sale: the page shows no
  // button, and a typed or stale link must not charge what was agreed to wait.
  if (kind !== "monthly" && order.buildFeeHold && !order.buildFeePaid) return Response.redirect(`${back}?pay=held&what=${kind}`, 303);
  // What this visitor brought from accepting: the cookie, or `ok` from the link
  // in their signed copy. The link's pass is saved as the cookie on the way
  // out, so coming back from Stripe without paying does not lose the button.
  const ok = query.get("ok");
  const passes = [ok, req.cookies.get(acceptCookieName(order.slug))?.value];
  const cookie = validPass(order.slug, ok) ? acceptCookie(order.slug) : null;
  try {
    if (!acceptedOnRecord(order) && !passes.some((p) => validPass(order.slug, p))) {
      const [build, monthly] = await Promise.all([buildStatus(order), monthlyStatus(order)]);
      if (!mayPay(order, { build, monthly, passes })) {
        // Stripe unreachable: they may have paid already, so do not tell them to accept.
        const why = build.unsure || monthly.unsure ? "failed" : "accept";
        return Response.redirect(`${back}?pay=${why}&what=${kind}`, 303);
      }
    }
    if (kind !== "monthly") {
      const status = await buildStatus(order);
      if (status.unsure) return Response.redirect(`${back}?pay=failed&what=${kind}`, 303);
      if (status.state === "paid") return Response.redirect(`${back}?pay=paid`, 303);
      if (status.state === "part" && kind !== "part") return Response.redirect(`${back}?pay=part-paid`, 303);
    }
    if (kind === "monthly" || kind === "both") {
      // We send the monthly link to the client, so it gets opened twice. A second
      // Checkout would start a second plan and charge them twice a month.
      const plan = await monthlyStatus(order);
      if (plan.unsure) return Response.redirect(`${back}?pay=failed&what=${kind}`, 303);
      if (plan.state === "active") return Response.redirect(`${back}?pay=running&what=${kind}`, 303);
    }
    const url = kind === "monthly" ? await createMonthlyCheckout(order, origin) : await createBuildCheckout(order, origin, kind);
    // The click into Stripe, not the payment: paid is already known from
    // the webhook and lib/buildfee. The gap between the two is the number
    // that says whether the checkout page itself loses people.
    record(EVENTS.CHECKOUT_OPENED, { slug: order.slug, kind });
    return new Response(null, { status: 303, headers: { Location: url, ...(cookie ? { "Set-Cookie": cookie } : {}) } });
  } catch (err) {
    console.error(`[pay] ${kind} checkout for ${order.slug} failed:`, err);
    return Response.redirect(`${back}?pay=failed&what=${kind}`, 303);
  }
}

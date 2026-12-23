import { createHmac, timingSafeEqual } from "node:crypto";
import { stripeKey } from "@/lib/stripe";

/**
 * Accept first, then pay. Kevin, 2026-12-23: the pay buttons on
 * /agreement/{slug} only appear after someone accepts. Before this a client
 * could pay the whole build fee without agreeing to anything, because the
 * buttons sat above the accept form and /api/pay never asked.
 *
 * NO DATABASE, same as the rest of the page: the acceptance email is the
 * record. So paying is open when any one of these is true:
 *
 *   1. The registry says the order was accepted: `project.accepted`, or
 *      `agreementAccepted` on an order with no project block. Hand kept from
 *      the "Agreement accepted" email.
 *   2. Money has already come in on the order, by card, check or invoice. A
 *      client who is mid-way through paying is never locked out of the rest.
 *   3. This visitor carries the pass handed out when they accepted: a cookie
 *      in that browser, or `ok` in the pay link in their signed copy, which
 *      is what works on another device.
 *
 * The pass is an HMAC of the slug, keyed by the Stripe key, which is the one
 * secret every deployment that can take a payment already has. Changing that
 * key retires old passes; the client accepts again, or Kevin sets the flag.
 *
 * An order with `agreementUrl` (devine) is accepted on its own host, which
 * this site cannot see, so its pay links are left alone.
 */
const COOKIE_DAYS = 365;

export const acceptCookieName = (slug) => `agr_${slug}`;

/** The pass for one order, or null on a deployment that cannot take a payment. */
export function acceptPass(slug) {
  const key = stripeKey();
  if (!key) return null;
  return createHmac("sha256", key).update(`glazedweb:agreement-accepted:v1:${slug}`).digest("hex").slice(0, 40);
}

export function validPass(slug, value) {
  const want = acceptPass(slug);
  if (!want || typeof value !== "string" || value.length !== want.length) return false;
  const a = Buffer.from(value);
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** The Set-Cookie value that remembers an acceptance in this browser. */
export function acceptCookie(slug) {
  const pass = acceptPass(slug);
  return pass ? `${acceptCookieName(slug)}=${pass}; Path=/; Max-Age=${COOKIE_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax` : null;
}

/** True when the registry alone settles it, before Stripe is asked anything. */
export function acceptedOnRecord(order) {
  return Boolean(order.agreementUrl || order.agreementAccepted || order.project?.accepted === true);
}

/** Real money in. A $0 build reads as "paid" (lib/buildfee.js) and does not count. */
function moneyIn(order, build, monthly) {
  const buildMoney = order.buildFee > 0 && (build?.state === "paid" || build?.state === "part");
  return buildMoney || monthly?.state === "active";
}

/**
 * May this visitor be shown a pay button, or sent to one?
 * `passes` is whatever they brought: the cookie, the `ok` in the link.
 */
export function mayPay(order, { build, monthly, passes = [] }) {
  return acceptedOnRecord(order) || passes.some((p) => validPass(order.slug, p)) || moneyIn(order, build, monthly);
}

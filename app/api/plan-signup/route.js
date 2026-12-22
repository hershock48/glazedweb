import { ORDER_TO } from "@/lib/contact";
import { record, EVENTS } from "@/lib/analytics";

export const runtime = "nodejs";

// The sign-up form on bible900.com/30-days. Bible900 is a static site with no
// mail key of its own, so its vercel.json forwards /api/plan-signup here and
// the name lands in the same inbox as an order. The inbox is the list: this
// is a two-week test of whether anyone wants the plan, and a database would
// be more than the question needs.
const FROM = process.env.ORDER_FROM_EMAIL || "orders@glazedweb.com";
const PAGE = "https://www.bible900.com/30-days";

// A cap on what this route will send, because every accepted post is an email
// and the Resend allowance is shared with the order and call forms. The page
// gets a few sign-ups a week, so 20 an hour is far above real use and far
// below a flood. Requests arrive through bible900's forwarder, which hides the
// visitor's address, so the cap is on the route as a whole and not per person.
// It lives in memory, so each running copy of the route counts on its own:
// this slows a flood down, it does not make one impossible.
const HOUR = 60 * 60 * 1000;
const MAX_PER_HOUR = 20;
const sent = []; // send times, oldest first
const seen = new Map(); // address -> when it last signed up

function overTheCap(now) {
  while (sent.length && now - sent[0] > HOUR) sent.shift();
  for (const [address, at] of seen) if (now - at > HOUR) seen.delete(address);
  return sent.length >= MAX_PER_HOUR;
}

function esc(s) {
  return String(s ?? "").replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]));
}

// Answers true only when Resend returns a message id. A 2xx with any other
// body queued nothing; see the longer note in /api/order.
async function deliver({ email, days, speed }) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !ORDER_TO) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `bible900 <${FROM}>`,
        to: [ORDER_TO],
        reply_to: email,
        subject: `Bible900 plan sign-up: ${email}`,
        html: `<p><b>${esc(email)}</b> wants to know when the 30-day plan opens.</p><p>They had the page set to ${days} days at ${speed} words a minute.</p>`,
      }),
    });
    const accepted = r.ok ? await r.json().catch(() => null) : null;
    return typeof accepted?.id === "string" && accepted.id !== "";
  } catch {
    return false;
  }
}

export async function POST(req) {
  // The page's script sends JSON. Without JavaScript the browser posts the
  // form itself and needs a page to land on, so it gets a redirect.
  const isJson = (req.headers.get("content-type") || "").includes("application/json");
  const reply = (status, body) =>
    isJson
      ? Response.json(body, { status })
      : new Response(null, { status: 303, headers: { Location: `${PAGE}?joined=${body.ok ? 1 : 0}#join` } });

  let data;
  try {
    data = isJson ? await req.json() : Object.fromEntries(await req.formData());
  } catch {
    return reply(400, { ok: false, reason: "bad_request" });
  }

  // "website" is hidden from people, so only a form-filling bot sends it. The
  // bot is told it worked, which gives it no reason to try again.
  if (data?.website) return reply(200, { ok: true });

  const email = String(data?.email ?? "").trim();
  if (email.length > 254 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) {
    return reply(400, { ok: false, reason: "bad_email" });
  }
  const days = [30, 60, 90].includes(Number(data.days)) ? Number(data.days) : 30;
  const speed = Math.min(900, Math.max(300, Number(data.speed) || 900));

  // The same address again within the hour is already in the inbox. Say so
  // without sending a second email.
  const now = Date.now();
  const busy = overTheCap(now);
  if (seen.has(email.toLowerCase())) return reply(200, { ok: true });
  // The page turns any refusal into a prefilled email, so nobody is lost.
  if (busy) return reply(429, { ok: false, reason: "busy" });

  // Counted before the send, so a burst that arrives all at once is held to
  // the cap too.
  sent.push(now);
  if (!(await deliver({ email, days, speed }))) {
    return reply(502, { ok: false, reason: "send_failed" });
  }
  seen.set(email.toLowerCase(), now);
  record(EVENTS.PLAN_SIGNUP, { days, speed });
  return reply(200, { ok: true });
}

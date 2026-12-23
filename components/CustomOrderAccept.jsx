"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CONTACT_EMAIL } from "@/lib/contact";

/**
 * The acceptance form on a Custom Order page. Clickwrap: type the name,
 * tick the box, one button. Ported from anchor's AgreementAccept.
 *
 * THE FAILURE PATHS TELL THE TRUTH. "unconfigured" and "send-failed" both
 * hand the visitor a prefilled mailto carrying the server's own record
 * text, so the acceptance can still reach a person even when mail plumbing
 * cannot send it. A false "you're all set" on a legal record would be the
 * worst version of the bug.
 */
/*
  What is left to do after "Accepted" depends on what is still open, and the
  page decides that (it reads Stripe); this component only renders the props
  it is handed. halfHref is the half-down door: with buildHref beside it, it
  is the deposit; alone with `balance` set, it is the balance at launch.
  payHref arrives only once the monthly may start (paid in full and live),
  bothHref is kept for callers that still pass it and is null everywhere now.

  Accepting is what opens the pay doors (lib/acceptance.js). The server sets a
  cookie and also returns the pass, which goes on the links below so they work
  in a browser that refuses cookies; refresh() redraws the rows at the top of
  the page with their buttons.
*/
export default function CustomOrderAccept({
  slug,
  business,
  contactName,
  contactTitle,
  email,
  payHref,
  buildHref,
  bothHref,
  halfHref,
  halfAmount,
  balance = false,
  // How the fee is split: 2 is the half-and-half default; Ruin the Party is
  // 3. `schedule` is the sentence saying when each part is due.
  parts = 2,
  partWord = "half",
  schedule = "half to start and half at launch",
}) {
  const router = useRouter();
  const [state, setState] = useState({ step: "form" });
  const [name, setName] = useState(contactName || "");
  const [title, setTitle] = useState(contactTitle || "");
  const [biz, setBiz] = useState(business);
  const [mail, setMail] = useState(email || "");
  const [agreed, setAgreed] = useState(false);

  if (state.step === "done") {
    const pass = (href) => (href && state.ok && !href.includes("ok=") ? `${href}&ok=${state.ok}` : href);
    payHref = pass(payHref);
    buildHref = pass(buildHref);
    halfHref = pass(halfHref);
    return (
      <div className="agr-done" role="status">
        <h3>Accepted. Thank you.</h3>
        <p>A copy of the signed record is on its way to your email, and to ours.</p>
        {bothHref ? (
          <p>
            Two things left, and one card form does both: <a href={bothHref}>pay the build and start the monthly</a>.
            Or take them one at a time: <a href={buildHref}>pay the build in full</a>, or{" "}
            <a href={payHref}>start the monthly plan</a>. Same card form as any online checkout; the monthly can be
            stopped any time. If you would rather we invoice the build, do nothing here and it arrives by email.
          </p>
        ) : halfHref && buildHref ? (
          <p>
            One thing left, the build fee, and it is your choice how:{" "}
            <a href={halfHref}>
              {parts === 2 ? "pay half now" : `pay the first ${partWord}`}, {halfAmount}
            </a>
            , {parts === 2 ? "with the balance at launch" : `with the rest ${schedule.replace(/\.$/, "")}`}, or{" "}
            <a href={buildHref}>pay it in full</a>. Same card form as any online checkout. Or do nothing here and we
            invoice it on the same terms.
          </p>
        ) : halfHref && balance ? (
          <p>
            {parts === 2 ? "The deposit is paid. The balance" : `Part of the build fee is paid. The next ${partWord}`}, {halfAmount},{" "}
            {parts === 2 ? "is due at launch" : "is due on the schedule in Exhibit A"}: <a href={halfHref}>pay it by card</a> whenever
            you are ready, or we invoice it then.
          </p>
        ) : buildHref ? (
          <p>
            One thing left: <a href={buildHref}>pay the build in full</a> by card, or do nothing here and we invoice
            it, {schedule}
          </p>
        ) : payHref ? (
          <p>
            One thing left: <a href={payHref}>start the monthly plan</a>. It is the same card form as any online
            checkout, and you can stop it any time.
          </p>
        ) : null}
      </div>
    );
  }

  if (state.step === "fallback") {
    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Agreement acceptance, " + biz)}&body=${encodeURIComponent(state.record)}`;
    return (
      <div className="agr-done" role="status">
        <h3>One more tap to deliver it.</h3>
        <p>
          Your acceptance was recorded on our server, but the confirmation email could not be sent from here right
          now. Tap the button below and hit send; it carries the exact record, so both of us have the copy that
          matters.
        </p>
        <a className="btn" href={href}>
          Email the signed record
        </a>
      </div>
    );
  }

  async function submit(e) {
    e.preventDefault();
    setState({ step: "form", busy: true });
    try {
      const res = await fetch("/api/agreement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, name, title, business: biz, email: mail, agreed }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState({ step: "form", error: json.error || "Something went wrong. Nothing was recorded." });
        return;
      }
      if (json.state === "sent") {
        setState({ step: "done", ok: json.ok });
        router.refresh();
      } else setState({ step: "fallback", record: json.record || "" });
    } catch {
      setState({ step: "form", error: `The connection dropped before anything was recorded. Try again, or email ${CONTACT_EMAIL}.` });
    }
  }

  const busy = !!state.busy;

  return (
    <form className="order-form agr-form" onSubmit={submit}>
      <div className="fgrid">
        <label>
          <span className="flabel">
            Your full name <span className="req">*</span>
          </span>
          <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" maxLength={120} />
        </label>
        <label>
          <span className="flabel">Title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} autoComplete="organization-title" maxLength={120} placeholder="Owner" />
        </label>
        <label>
          <span className="flabel">
            Business name <span className="req">*</span>
          </span>
          <input value={biz} onChange={(e) => setBiz(e.target.value)} required autoComplete="organization" maxLength={160} />
        </label>
        <label>
          <span className="flabel">
            Email <span className="req">*</span>
          </span>
          <input type="email" value={mail} onChange={(e) => setMail(e.target.value)} required autoComplete="email" maxLength={200} />
        </label>
      </div>
      <label className="clickwrap">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} required />
        <span>
          I have read the <a href="/agreement">glazedweb Client Agreement v1.1</a> and the Exhibit A above, and I
          accept both on behalf of the business named here.
        </span>
      </label>
      {state.error ? (
        <p className="agr-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="order-submit">
        <button className="btn big" type="submit" disabled={busy || !agreed}>
          {busy ? "Recording…" : "Accept the agreement"}
        </button>
      </div>
    </form>
  );
}

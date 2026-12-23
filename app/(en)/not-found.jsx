import Link from "next/link";
import { LogoDefs, Mark, AnimatedMark, DripDivider } from "@/components/Logo";
import { CONTACT_EMAIL } from "@/lib/contact";

// The 404 page, in the site's own design with links out, per glaze/launch.md
// ("A real 404 in the site's own design, with links out. Not the framework
// default."). Until 2026-12-23 a wrong address on glazedweb.com showed
// Next's stock screen: white "404" on solid black, no mark, no way home. On a
// studio's own site that is the one page that says nobody checked.
//
// Two files make it work, and both are needed:
//   - this one renders whenever notFound() is called under (en), which the
//     /build/[slug] and /agreement/[slug] pages already do for an unknown slug;
//   - [...missing]/page.jsx catches every address that matches no route and
//     calls notFound(), because this app has two root layouts ((en) and (do))
//     and so has no single app/not-found.js to catch them.
// Next's own answer for two root layouts is app/global-not-found.js, which is
// still behind an experimental flag in 16.4. The catch-all uses only stable
// pieces, returns a real 404 status, and renders inside the English layout,
// so the page gets the same <html>, script gate and analytics as every other.
//
// A wrong address under /do lands here too, in English. The Spanish site is
// one page, so there is nothing under it to mistype except the page itself.
//
// Server component, no hooks. The mark is the hero's animated donut at about
// two thirds size; it is the only one on the page, which is brand.md's rule.

// The description is stated so the page does not inherit the homepage's
// sales line ("Start your order today.") under a 404. Next adds noindex to
// any 404 response on its own.
export const metadata = {
  title: "Page not found | Glazed Web",
  description: "That page does not exist on glazedweb.com. The homepage, the menu and recent work are one click away.",
};

export default function NotFound() {
  return (
    <div className="nf-page">
      <LogoDefs />
      <header>
        <div className="navwrap">
          <Link className="brand" href="/">
            <Mark />
            <span className="bw">
              glazed<span>web</span>
            </span>
          </Link>
          <nav>
            <Link href="/#menu">Menu</Link>
            <Link className="btn" href="/order">
              Start your order
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <div className="legal-wrap nf">
          <div className="nf-mark">
            <AnimatedMark width={150} height={189} />
          </div>
          <div className="sec-kicker" style={{ color: "var(--fern)" }}>
            Page not found
          </div>
          <h1>This page isn&apos;t on the menu.</h1>
          <p className="legal-lead">
            The link may be old, or the address may have a typo. Start again from one of these.
          </p>
          <div className="legal-actions">
            <Link className="btn big" href="/">
              Back to the homepage
            </Link>
            <Link className="btn big ghost" href="/#menu">
              See the menu
            </Link>
          </div>
          {/* Two links, on purpose. "Start an order" sat between them and made
              a list of three for its own sake; the header button already says
              it on this same screen. */}
          <p className="nf-more">
            You can also look at <Link href="/#work">recent work</Link> or write to{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </div>
      </main>

      <DripDivider fill="#FDF6EC" bg="var(--chocolate-2)" />
      <footer className="order-foot">
        <Link href="/">← Glazed Web</Link>
        <span>Marshall, Michigan · {CONTACT_EMAIL}</span>
      </footer>
    </div>
  );
}

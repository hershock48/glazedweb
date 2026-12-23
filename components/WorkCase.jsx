// The case: the work cards on the homepage, shared by the English page at /
// and the Dominican page at /do.
//
// Each card is a picture of the client's live homepage on a desktop screen
// with the same page on a phone set over its corner, and the whole card
// links to the site. Both pictures come from `node tools/case-shots.mjs`,
// which writes public/work/<slug>-desktop.webp and <slug>-phone.webp. Adding
// a client is one entry in CASE here, one in SITES there, one label in each
// page's `kinds`, and a run of the script.
//
// What this replaced, 2026-12-23. The cards used to be drawn: DeVine's oval
// logo on their paper color, a COPPER lockup over an amber glow, and the Be A
// Number mark over a shirt number that rolled as you scrolled. They were good
// drawings and they showed none of the work. A visitor deciding whether to
// hire a web studio could not see one site it had built without leaving the
// page, and a studio's work is its photography. The drawn cards also carried
// client facts typed by hand in this repo (Copper's TV count was published
// wrong three times that way, see glaze.md "Facts live in one place"). A
// screenshot carries only what the client's own site says on the day it is
// taken, so a wrong fact here now means a retake, not a hunt.
//
// It also ends the by-hand sync between the two pages. The cards used to be
// written out twice, once per language, with a comment asking the next person
// to keep them matched.
//
// The marks themselves (BeANumberMark and the Chism set) are still in
// components/Logo.jsx, unused. They are client artwork and not ours to delete
// on a tidy-up.

const CASE = [
  { slug: "devine", href: "https://devinesflowersandbotanicals.com", name: "DeVine's Flowers & Botanicals" },
  { slug: "copperac", href: "https://copperac.com", name: "Copper Athletic Club" },
  { slug: "beanumber", href: "https://www.beanumber.org", name: "Be A Number International" },
];

// kinds: { [slug]: "Florist · Marshall, MI" }, the line under each name, in
//   the page's language.
// altLead: the start of the desktop picture's alt text, in the page's
//   language ("Homepage of"). The phone picture is the same page again, so its
//   alt is empty and a screen reader hears each site once.
export function WorkCase({ kinds, altLead }) {
  return (
    <div className="work-grid">
      {CASE.map((c) => (
        <a key={c.slug} className="wcard reveal" href={c.href} target="_blank" rel="noopener noreferrer">
          {/* width and height are the files' real pixel sizes, so the box is
              reserved before the lazy image arrives and nothing shifts. */}
          <div className="shot">
            <img
              className="shot-desk"
              src={`/work/${c.slug}-desktop.webp`}
              alt={`${altLead} ${c.name}`}
              width="960"
              height="600"
              loading="lazy"
              decoding="async"
            />
            <img
              className="shot-phone"
              src={`/work/${c.slug}-phone.webp`}
              alt=""
              width="360"
              height="720"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="meta">
            <b>{c.name}</b>
            <span>{kinds[c.slug]}</span>
          </div>
        </a>
      ))}
    </div>
  );
}

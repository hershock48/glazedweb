// Every price the studio publishes, in one place, per glaze.md's "facts live
// in one place" rule. A price change is an edit here and nowhere else.
//
// Two markets. US prices are the menu in dollars. DR prices are pesos, set
// 22 Aug 2026 at ~RD$58.5/US$ and rounded to clean numbers; if the peso
// drifts far from that rate, this file is where the nudge happens.
//
// No market price here since 2026-12-23. Each package used to carry a
// `market` figure (US $1,500 and $3,900, DR RD$90,000 and RD$230,000) that
// both menus showed struck through above ours, with the number counting down
// from it on scroll. It read as a discount, and the studio does not pitch on
// being cheaper (Kevin, 2026-09: Square at $49 is the floor, never "cheaper").
// Kevin had the fault put to him on 2026-12-23 and said to fix it. Nothing
// else read the figure, so it is gone rather than kept unused.
//
// Surfaces that CANNOT read from this file, so a price change must visit
// them by hand:
//   - glaze.md section 2 (the menu table, prose)
//   - glaze/proposal.md and any sent proposal documents
//   - contracts/ (prices ride in per-order Exhibit A, not the master)
//   - the brand kit proposal section (a Claude doc, linked from glaze.md
//     section 2), whose lowest package must equal brandKit.from below
export const PRICING = {
  us: {
    // Monthlies raised and the dozen build rounded to 2k per Kevin
    // 2026-09-01: "2k and 150/mo has almost been the standard for me
    // lately".
    original: { build: 750, monthly: 99 },
    dozen: { build: 2000, monthly: 150 },
    // Logo and brand work, sold as an add-on to a site and quoted per
    // client. Only the floor is published, in the second note under the
    // menu on the EN homepage. It is the price of the lowest package in
    // the brand kit proposal section, a logo on its own; the packages
    // with colors and fonts cost more and are not published. That is
    // why the note says "logo design starts at", not "brand kits from".
    // Kevin asked for the mention on 2026-12-17 with this figure in
    // front of him. He did not state it himself, so if he rules another
    // number this is the one edit.
    brandKit: { from: 450 },
  },
  do: {
    original: { build: 45000, monthly: 3500 },
    dozen: { build: 115000, monthly: 6000 },
    // No brandKit here on purpose. Nobody has set a peso price for logo
    // work, so /do does not mention it. Do not convert the dollar floor.
  },
};

// Display helpers. The DR writes thousands with commas the same way the US
// does, so one grouping format serves both markets.
export const usd = (n) => `$${n.toLocaleString("en-US")}`;
export const rd = (n) => `RD$${n.toLocaleString("en-US")}`;
export const num = (n) => n.toLocaleString("en-US");

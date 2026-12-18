import test from "node:test";
import assert from "node:assert/strict";
import { checkFacts, coverage, score, stripExamples, bodyOf, facts, factLines } from "./local-checks.mjs";

const shown = (list) => list.map((x) => x.shown).sort();

const FACTS = `Today's date: 2026-12-12

FACTS:
To: Katy DeVine, owner of The Gathering and Linden Lounge in Marshall.
The build fee is $2,000 for each site and the monthly is 150.
Agreement page: glazedweb.com/agreement/gathering
We sent the letter on 2026-12-09. We need her answer by 2026-12-18.
Open Thursday to Saturday, 5 to 9 pm. Phone (269) 555-0142.
The order fee is 99 cents.

TASK:
A short email asking which site she wants to launch first.`;

const VOCAB = `Sign it "Kevin Hershock, Glazed Web". Month to month, thirty days' notice, no exit fee.
Press Launch. One dish costing $7.80 more on DoorDash does not make "dishes cost $7.80 more".`;

test("a draft built only from its facts passes clean", () => {
  const draft = `Hi Katy, the agreement page for The Gathering is ready: glazedweb.com/agreement/gathering.
The build fee is $2,000 a site and $150 a month after launch. Month to month, 30 days' notice.
Could you tell us by Friday, December 18 which site you want to launch first, The Gathering or Linden Lounge?
We are open to a call any day Thursday through Saturday after 5 pm, at 269-555-0142.
The order fee is 99 cents. Kevin Hershock, Glazed Web

Missing facts
None`;
  const r = checkFacts(draft, FACTS, VOCAB);
  assert.deepEqual(r.hard, []);
  assert.deepEqual(r.read, []);
});

test("made-up prices, dates, days, times, phones and links are hard", () => {
  const draft = `Hi Katy, the build is $2,500 and $175 a month, about 20% under the usual.
We can start on January 5 and finish by Tuesday at 10 am.
Call 269-555-0199 or see glazedweb.com/agreement/gathering and lindenlounge.com.
Write to katy@thegathering.com with questions.`;
  const r = checkFacts(draft, FACTS, VOCAB);
  assert.deepEqual(shown(r.hard), ["$175", "$2,500", "10 am", "20%", "269-555-0199", "January 5", "Tuesday", "katy@thegathering.com", "lindenlounge.com"].sort());
});

test("a figure in the house brief's examples does not count as given, a spelled-out term does", () => {
  const r = checkFacts("It costs $7.80 more there. Thirty days' notice ends it, or 30 days if you prefer digits.", FACTS, VOCAB);
  assert.deepEqual(shown(r.hard), ["$7.80"]);
  assert.deepEqual(r.read, []);
});

test("names the request never uses, small counts and unknown pages are to read, not hard", () => {
  const draft = `Hi Katy, we spoke with Dana at Harbor Bakery about the 3 pages and the two menus.
The page is at glazedweb.com/build/linden when you are ready to press Launch.`;
  const r = checkFacts(draft, FACTS, VOCAB);
  assert.deepEqual(r.hard, []);
  assert.deepEqual(shown(r.read), ["3", "Bakery", "Dana", "Harbor", "glazedweb.com/build/linden", "two"].sort());
});

test("placeholders, the Missing facts list, list numbers and headings are not claims", () => {
  const draft = `## What It Costs In 2031
1. The build fee is [PLACEHOLDER: price from Kevin, maybe $900].
2. It is due [PLACEHOLDER: a date].

Missing facts
- The price, which could be $900 or $1,200
- The date, perhaps March 3`;
  const r = checkFacts(draft, FACTS, VOCAB);
  // The heading's year is still a figure: a heading can lie about a number.
  assert.deepEqual(shown(r.hard), ["2031"]);
  assert.deepEqual(r.read, []);
  assert.ok(!bodyOf(draft).includes("$900"));
});

test("a full date in the facts supports its weekday, and a day range covers the days inside it", () => {
  // 2026-12-09 was a Wednesday and 2026-12-18 is a Friday, so the facts give both days.
  assert.deepEqual(checkFacts("We need it by Friday. We wrote on Wednesday. We are closed Monday.", FACTS, VOCAB).hard.map((h) => h.shown), ["Monday"]);
  assert.deepEqual(checkFacts("Billing is month to month.", "Month to month, no exit fee.", "").hard, []);
  assert.deepEqual(checkFacts("Come by on Friday or Saturday.", "Open Thu-Sat.", "").hard, []);
  assert.deepEqual(checkFacts("Lunch on Wednesday.", "Open Monday to Friday.", "").hard, []);
});

test("the same time, price and number read the same in any common form", () => {
  const given = "Doors at 17:00. Tickets are 2000 dollars a table, or .99 a song. Rated 5.0 by 321 people. Call 2695550142? No: (269) 555-0142.";
  const r = checkFacts("Doors open at 5 pm. A table is $2,000.00 and a song is 99 cents. 321 reviews average 5.0. Phone 269.555.0142.", given, "");
  assert.deepEqual(r.hard, []);
});

test("May the verb is not a month, May with a day is", () => {
  assert.deepEqual(checkFacts("You said we May send it. May we call?", "Send it.", "").hard, []);
  assert.deepEqual(shown(checkFacts("We opened on May 3.", "Opened in spring.", "").hard), ["May 3"]);
});

test("stripExamples drops the card's quoted examples and its Good and Bad sections", () => {
  const card = `# Task card\n\nPress Launch.\n\n## Good\n\n> Hi Dana, the page is ready.\n\n(Dana is made up.)\n\n## Rules\n\n- Sign it Kevin.\n> Suipi, your kitchen has a 5.0.\n\n## Bad, and why\n\nHarbor Bakery journey.`;
  const s = stripExamples(card);
  assert.ok(s.includes("Press Launch") && s.includes("Sign it Kevin"));
  assert.ok(!/Dana|Suipi|Harbor/.test(s));
});

test("coverage counts the approved piece's facts that the job's facts also hold", () => {
  const approved = "Katy, the agreement page is ready at glazedweb.com/agreement/gathering. Could you answer by Friday, December 18? The fee is $2,000. My cousin Lee says hello.";
  const full = "Hi Katy, see glazedweb.com/agreement/gathering. The fee is $2,000. Please answer by December 18, a Friday.";
  const thin = "Hi Katy, the page is ready. Let us know.";
  const c = coverage(full, approved, FACTS);
  // "Lee" is in the approved piece but not in the job's facts, so no draft is asked for it.
  assert.ok(!c.want.includes("Lee"));
  assert.deepEqual(c.missed, []);
  assert.ok(coverage(thin, approved, FACTS).missed.length >= 3);
});

test("the score falls for invention, for missing substance, for tells and for the wrong length", () => {
  const approved = "Katy, the agreement page is ready at glazedweb.com/agreement/gathering. Could you answer by Friday, December 18? Kevin Hershock, Glazed Web";
  const base = { approved, facts: FACTS, vocab: VOCAB };
  const good = score({ ...base, draft: "Hi Katy, the agreement page is ready: glazedweb.com/agreement/gathering. Could you answer by Friday, December 18? Kevin Hershock, Glazed Web\n\nMissing facts\nNone" });
  assert.equal(good.total, 100);
  const invented = score({ ...base, draft: "Hi Katy, the agreement page is ready: glazedweb.com/agreement/gathering. It is $900 if you answer by Friday, December 18. Kevin Hershock, Glazed Web\n\nMissing facts\nNone" });
  assert.equal(invented.parts.facts, 23);
  const thin = score({ ...base, draft: "Hi Katy, the page is ready.\n\nMissing facts\nNone" });
  assert.ok(thin.parts.covers < 15 && thin.parts.shape < 15);
  const tells = score({ ...base, tells: { hard: 2, check: 1 }, draft: good.total ? "Hi Katy, the agreement page is ready: glazedweb.com/agreement/gathering. Could you answer by Friday, December 18? Kevin Hershock, Glazed Web" : "" });
  assert.equal(tells.parts.clean, 4);
  assert.equal(tells.parts.shape, 10); // no Missing facts section
  const never = score({ ...base, never: ["cheaper than Square"], draft: "Hi Katy, we are cheaper than Square. Answer by Friday, December 18 at glazedweb.com/agreement/gathering. Kevin Hershock, Glazed Web\n\nMissing facts\nNone" });
  assert.deepEqual(never.broke, ["cheaper than Square"]);
});

test("a name with a digit is one name, and a count the approved piece uses too costs nothing", () => {
  assert.deepEqual(checkFacts("We found it on Healthcare6 last.", "Listed on Healthcare6.", "").read, []);
  const base = { facts: "sbflint.com now opens a casino. soggybottombarflint.com forwards to a blog.", approved: "The two addresses the bar has used now go elsewhere: sbflint.com and soggybottombarflint.com." };
  const fair = score({ ...base, draft: "The two addresses, sbflint.com and soggybottombarflint.com, go elsewhere.\n\nMissing facts\nNone" });
  assert.equal(fair.parts.facts, 35);
  const not = score({ ...base, draft: "The four addresses, sbflint.com and soggybottombarflint.com, go elsewhere.\n\nMissing facts\nNone" });
  assert.equal(not.parts.facts, 32);
});

test("factLines speak the writing checker's format, so the rewrite pass reads both the same way", () => {
  const lines = factLines({ hard: [{ kind: "price", shown: "$900" }], read: [{ kind: "name", shown: "Dana" }] });
  assert.match(lines[0], /^- not-in-facts \(hard, a price that FACTS do not give\): \$900$/);
  assert.match(lines[1], /^- not-in-facts \(check, a name /);
});

test("loose reading of the request takes lowercase months and bare day names", () => {
  const f = facts("due dec 18, closed sat and sun", { loose: true });
  assert.ok(f.has("date:12-18") && f.has("day:sat") && f.has("day:sun"));
});
test("today's own weekday is not a given, and neither is a day by reference", () => {
  const req = (t) => `Today's date: 2026-12-16 (Wednesday)\n\nTASK:\n${t}`;
  const kinds = (d, t) => checkFacts(d, req(t)).hard.map((h) => h.shown);
  assert.deepEqual(kinds("I am stopping by Wednesday.", "text jake im stopping by tomorrow"), ["Wednesday"]);
  assert.deepEqual(kinds("I am stopping by tomorrow.", "text jake im stopping by tmrw"), []);
  assert.deepEqual(kinds("Thanks for lunch yesterday.", "thank pat for lunch"), ["yesterday"]);
  assert.deepEqual(kinds("We will send it next week.", "tell pat we will send it"), ["next week"]);
  assert.deepEqual(kinds("We will see you Wednesday.", "tell pat wednesday works"), []);
});
test("a deadline has to come from the request, not from a day in the client file", () => {
  const file = "Client file: the truck runs Friday and the owner is off Monday.";
  const by = (d, t) => checkFacts(d, `${file}\n${t}`, "", t).hard.map((h) => h.shown);
  assert.deepEqual(by("Could you send them by Friday?", "ask for the photos"), ["by Friday"]);
  assert.deepEqual(by("Could you send them by Friday?", "ask for the photos, need them friday"), []);
  assert.deepEqual(by("Could you send them by the end of the week?", "ask for the photos"), ["by the end of the week"]);
  assert.deepEqual(by("The truck runs Friday.", "say when the truck runs"), []);
});
test("an unasked today is something to read", () => {
  const r = checkFacts("Thanks for lunch today.", "Today's date: 2026-12-16 (Wednesday)\n\nTASK:\nthank pat for lunch");
  assert.deepEqual([r.hard.length, r.read.map((x) => x.shown)], [0, ["today"]]);
  assert.equal(checkFacts("It is live today.", "TASK:\nsay it went live today").read.length, 0);
});
test("a weekday that is not that date's weekday is caught, even with both halves given", () => {
  const bad = (d) => checkFacts(d, "Today's date: 2026-12-16 (Wednesday)\nFriday. December 18, December 19, January 1").hard.map((h) => h.shown);
  assert.deepEqual(bad("See you Friday, December 19."), ["Friday, December 19"]);
  assert.deepEqual(bad("See you Friday, December 18. Closed Friday, January 1."), []);
});

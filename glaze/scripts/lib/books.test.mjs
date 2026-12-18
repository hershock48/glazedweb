import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { addCards, appPage, cut, indexBook, indexed, leaveSettled, openLibrary, passagesOf, readSheet, sectionsOf, strayDose } from "./books.mjs";
import { makeZim } from "./zim-fixture.mjs";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "books-"));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const sheetText = fs.readFileSync(new URL("../../local-ai/chat/emergencies.md", import.meta.url), "utf8");
const sheet = readSheet(sheetText);
const cards = (q) => sheet.filter((s) => s.when.test(q)).map((s) => s.title);

test("a page comes apart at its headings, without its scripts and footnotes", () => {
  const s = sectionsOf(`<head><title>x</title></head><script>bad()</script><p>${"A tire holds air. ".repeat(4)}<sup class="reference">[1]</sup></p><h2>Changing <i>it</i></h2><ul><li>${"Loosen the nuts &amp; lift. ".repeat(3)}</li></ul><h2>References</h2><p>${"Some book. ".repeat(9)}</p>`);
  assert.deepEqual(s.map((x) => x.head), ["", "Changing it"]);
  assert.match(s[1].text, /nuts & lift/);
  assert.doesNotMatch(s[0].text, /bad|\[1\]/);
});

test("long text is cut at the end of a sentence and none is lost", () => {
  const t = "This is one sentence of the page. ".repeat(200).trim();
  const c = cut(t, 500);
  assert.ok(c.length > 10 && c.every((x) => x.length <= 650 && x.endsWith(".")));
  assert.equal(c.join(" "), t);
});

test("index a book, find a page, notice a changed book", () => {
  const f = path.join(dir, "fix.zim");
  const page = (t) => `<h1>${t}</h1><p>${`All about the ${t}. `.repeat(6)}</p>`;
  makeZim(f, [["C", "Tire", "Changing a tire", "text/html", page("tire and the lug nuts")], ["C", "Phone", "Phone screen", "text/html", page("phone")], ["C", "Tongue", "Tongue Diagnosis", "text/html", page("tongue and the nuts")], ["M", "Title", "", "text/plain", "Fix it"]], { packed: true });
  assert.equal(indexed(f), false);
  assert.equal(indexBook(f, () => {}).passages, 2);
  assert.equal(indexed(f), true);
  const lib = openLibrary(dir);
  const [hit, ...rest] = lib.search(["lug nut", "tires"], 5);
  assert.equal(hit.title, "Changing a tire");
  assert.match(hit.body, /lug nuts/);
  assert.equal(hit.bookTitle, "Fix it");
  assert.ok(!rest.some((h) => /Tongue/.test(h.title)));
  assert.deepEqual(lib.search(["\"; DROP * (", "the"], 5), []);
  lib.close();
  fs.appendFileSync(f, "x");
  assert.equal(indexed(f), false);
});

test("short steps stay together, and the next passage follows", () => {
  const steps = Array.from({ length: 60 }, (_, i) => `<h3>Step ${i + 1}</h3><p>Turn screw number ${i + 1} to the left until it is loose.</p>`).join("");
  const ps = passagesOf(steps);
  assert.ok(ps.length > 1 && ps.length < 6 && /Step 2: Turn screw number 2 /.test(ps[0].body));
  const d = path.join(dir, "steps");
  fs.mkdirSync(d);
  makeZim(path.join(d, "s.zim"), [["C", "g", "Loose screw guide", "text/html", steps]]);
  indexBook(path.join(d, "s.zim"), () => {});
  const lib = openLibrary(d), hit = lib.search(["screw number 1"], 9).sort((a, b) => a.id - b.id)[0];
  assert.match(lib.next(hit).body, /Turn screw/);
  let n = hit, count = 1;
  while ((n = lib.next(n))) count++;
  assert.equal(count, ps.length);
  lib.close();
});

test("a textbook kept as an app is read from its data files, and a map is not searched", () => {
  const d = path.join(dir, "app");
  fs.mkdirSync(d);
  const words = "Oxygen is carried by the blood and given through a mask or a nasal tube. ".repeat(3);
  makeZim(path.join(d, "lt.zim"), [["C", "index/page_5", "5.1: Oxygen Therapy", "text/html", '<meta http-equiv="refresh" content="0;URL=../index.html#/x">'], ["C", "content/page_content_5.json", "", "application/json", JSON.stringify({ htmlBody: `<p>${words}</p>` })], ["C", "content/config.json", "", "application/json", '{"a":1}']]);
  const qa = (t) => `<h1>${t}</h1><p>${"Turn off the breaker before you change the outlet, then test it. ".repeat(3)}</p>`;
  makeZim(path.join(d, "diy.stackexchange.com_en_all.zim"), [["C", "questions/12/how-do-i-change-an-outlet", "How do I change an outlet?", "text/html", qa("How do I change an outlet?")], ["C", "users/7/sam", "User Sam", "text/html", qa("Sam")], ["C", "questions/tagged/outlet_page=2", "questions/tagged/outlet_page=2", "text/html", qa("Outlet")]]);
  assert.equal(indexBook(path.join(d, "diy.stackexchange.com_en_all.zim"), () => {}).pages, 1);
  makeZim(path.join(d, "maps_x.zim"), [["C", "search/Marshall", "Marshall", "text/html", `<p>${"Navigating to your location. Marshall. ".repeat(4)}</p>`]]);
  assert.equal(indexBook(path.join(d, "lt.zim"), () => {}).passages, 1);
  assert.equal(indexBook(path.join(d, "maps_x.zim"), () => {}).passages, 0);
  const lib = openLibrary(d), [hit] = lib.search(["oxygen mask"]);
  assert.equal(hit.title, "5.1: Oxygen Therapy");
  assert.match(hit.body, /nasal tube/);
  assert.deepEqual(lib.search(["marshall"]), []);
  const z = lib.books.find((b) => b.key === "lt").zim;
  assert.match(appPage(z, z.find("C/content/page_content_5.json"), "/lt/C/"), /<h1>5\.1: Oxygen Therapy<\/h1><p>Oxygen/);
  assert.equal(appPage(z, z.find("C/content/config.json"), "/lt/C/"), null);
  lib.close();
});

test("a line that would hurt him is gone before anything reads it", () => {
  const d = path.join(dir, "soap");
  fs.mkdirSync(d);
  makeZim(path.join(d, "s.zim"), [["C", "soap", "Making soap", "text/html", "<h2>Safety</h2><p>Gloves and eyewear should be worn when handling the lye.</p><p>Wash with vinegar if you get some on your skin - DO NOT wash with water!</p><p>Stir the lye into the water until it has all dissolved.</p>"]]);
  indexBook(path.join(d, "s.zim"), () => {});
  const lib = openLibrary(d), [hit] = lib.search(["lye soap"]);
  assert.match(hit.body, /Gloves[\s\S]*Stir the lye/);
  assert.doesNotMatch(hit.body, /vinegar|DO NOT/);
  lib.close();
});

test("a book with no words in it still goes on the shelf", () => {
  const d = path.join(dir, "maps");
  fs.mkdirSync(d);
  makeZim(path.join(d, "m.zim"), [["C", "tile", "", "image/png", "xx"], ["M", "Title", "", "text/plain", "Map"]]);
  indexBook(path.join(d, "m.zim"), () => {});
  const lib = openLibrary(d);
  assert.equal(lib.books[0].title, "Map");
  assert.deepEqual(lib.search(["road"]), []);
  lib.close();
});

test("every card is whole", () => {
  assert.equal(sheet.length, 12);
  for (const s of sheet) assert.ok(!s.instead || sheet.some((x) => x.title === s.instead), `${s.title} replaces a card that is not there`);
  assert.deepEqual(readSheet(sheetText.replace(/\r?\n/g, "\r\n")).map((s) => s.text), sheet.map((s) => s.text));
  for (const s of sheet) {
    assert.ok(s.about && s.source && /\n1\. |^1\. /.test(s.text), s.title);
    assert.ok(!/^(?:who|when|about|instead):/m.test(s.text), `${s.title} shows its settings`);
    for (const r of [s.when, s.settled]) assert.ok(r.source !== "(?:)" && !r.test(""), `${s.title} matches everything`);
  }
});

test("the right card comes up", () => {
  for (const [q, want] of [["he cut his forearm deep with a saw, its bleeding a lot", "Heavy bleeding"], ["my neighbor touched a wire and hes on the ground", "Electric shock and downed lines"], ["grandpas lips are blue", "Not breathing"], ["severe hypothermia progression", "Too cold"], ["how do i hook up a generator", "Generators and carbon monoxide"], ["how do i make creek water safe to drink", "Making water safe"], ["how do i treat a burn", "Burns"], ["she is choking", "Choking"], ["my kid swallowed drain cleaner", "Poison"], ["my kid swallowed a button battery", "Swallowed battery"], ["i think my toddler ate one of the little batteries", "Swallowed battery"], ["the chainsaw hit his leg", "Heavy bleeding"], ["remote is missing its little battery and shes drooling", "Swallowed battery"], ["he was working on the panel and it threw him across the garage", "Electric shock and downed lines"], ["taps are out, we have a rain barrel", "Making water safe"], ["took double his heart pills by accident", "Poison"], ["i gave her the wrong medicine", "Poison"]]) assert.ok(cards(q).includes(want), q);
  for (const q of ["how do i change a tire", "whats a good chili recipe", "how do i smoke a brisket on a charcoal grill", "an outlet in my kitchen stopped working", "poison ivy rash", "how do i bleed the brakes", "bleeding a radiator", "how do i bleed air out of the lines", "how do i sharpen a chainsaw by hand", "corrosion ate the battery terminal", "i took the wrong exit", "the breaker threw a code", "the taps are out of stock at lowes", "when can babies eat carrots", "my drill battery wont hold a charge"]) assert.deepEqual(cards(q), [], q);
});

test("a baby gets the baby's steps, never the grown-up's", () => {
  const up = (q, more = []) => addCards(addCards([], sheet.filter((s) => s.when.test(q))), more.map((t) => sheet.find((s) => s.title === t))).map((s) => s.title);
  assert.deepEqual(up("my baby is choking"), ["Choking baby"]);
  assert.deepEqual(up("choking, shes 8 months old"), ["Choking baby"]);
  assert.deepEqual(up("the baby went limp"), ["Baby not breathing"]);
  assert.deepEqual(up("baby choked and now shes not breathing"), ["Baby not breathing", "Choking baby"]);
  assert.deepEqual(up("my 4 year old is choking"), ["Choking"]);
  assert.deepEqual(up("he is choking on a baby carrot"), ["Choking"]);
  assert.deepEqual(up("my 18 month old is choking"), ["Choking"]);
  // The AI adding the grown-up card does not bring it back, and its baby card takes over.
  assert.deepEqual(up("my baby is choking", ["Choking"]), ["Choking baby"]);
  assert.deepEqual(up("she is choking", ["Choking baby"]), ["Choking baby"]);
  assert.deepEqual(up("my kid swallowed a button battery", ["Poison"]), ["Swallowed battery"]);
  for (const t of ["Choking", "Not breathing"]) assert.match(sheet.find((s) => s.title === t).text, /Baby under 1 year old/);
});

test("the AI does not get to speak on what a card settles", () => {
  const { settled } = sheet.find((s) => s.title === "Heavy bleeding");
  const said = "The steps cover this. Here is the rest:\n\n1. **Shock.** Lay him down.\n2. **Placement.** Put the tourniquet between the wrist and the elbow.\n3. Keep him warm.";
  assert.equal(leaveSettled(said, [settled]), "The steps cover this. Here is the rest:\n\n1. **Shock.** Lay him down.\n2. Keep him warm.");
  assert.equal(leaveSettled("Do this:\n\n1. Loosen the tourniquet.", [settled]), "");
  assert.equal(leaveSettled(said, []), said);
});

test("a dose no page gave is caught", () => {
  assert.deepEqual(strayDose("Take 500 mg every 8 hours.", "It is given three times a day."), ["500 mg"]);
  assert.deepEqual(strayDose("At most 4,000 mg a day [1].", "no more than 4000 mg"), []);
  assert.deepEqual(strayDose("Use 2 boards and 14 gauge wire.", ""), []);
  assert.deepEqual(strayDose("Take 2 tablets.", "Wait 2 hours."), ["2 pill"]);
  assert.deepEqual(strayDose("Give 2 teaspoons every four hours.", ""), ["2 tsp"]);
  assert.deepEqual(strayDose("2 teaspoons ground cumin", ""), []);
  assert.deepEqual(strayDose("Take 500 mg.", "250 to 500 milligrams"), []);
  assert.deepEqual(strayDose("Give them four teaspoons (20 mL) of honey.", "Honey can reduce the injury."), ["20 ml", "4 tsp"]);
  assert.deepEqual(strayDose("Add 1 tablespoon of 5% vinegar per pint jar.", "Keep the jars hot."), ["1 tbsp"]);
  assert.deepEqual(strayDose("Give 2 teaspoons.", "give two teaspoons"), []);
});

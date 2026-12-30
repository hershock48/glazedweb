import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { addCards, appPage, cut, english, indexBook, indexed, kindOf, leaveSettled, oldIndexes, openLibrary, passagesOf, peekOf, placeOf, readSheet, sectionsOf, strayDose, strayPhones } from "./books.mjs";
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

test("a step of a few words is kept, and a heading says the way down to it", () => {
  const long = (t) => `<p>${`${t} is described here at some length. `.repeat(3)}</p>`;
  const html = `<h1>Broken arm</h1>${long("The arm")}<h2>Treatment</h2>${long("Treatment")}<h3>Surgery</h3>${long("Surgery")}<h2>Step 7</h2><p>Remove both cables.</p><div class="[&>*:first-child]:pt-0 flex">Then close it.</div>`;
  assert.deepEqual(sectionsOf(html).map((x) => x.head), ["Broken arm", "Treatment", "Treatment > Surgery", "Step 7"]);
  const all = passagesOf(html).map((p) => p.body).join("\n");
  assert.match(all, /Step 7: Remove both cables\.\nThen close it\./);
  assert.doesNotMatch(all, /first-child|pt-0/);
});

test("each answer on a Q&A page says how it was voted", () => {
  const body = (t) => `<p>${t.repeat(30)}</p>`;
  const a = (score, cls, text) => `<div id="answer-${Math.abs(score)}" class="answer ${cls}" data-score="${score}">${text}</div>`;
  const html = `<div>Questions Tags Users</div><h1>How do I wire a switch?</h1>${body("I have a switch and three wires. ")}<h2>2 Answers<span style="display:none;">2</span></h2>${a(12, "accepted-answer", body("Turn off the breaker first and test for power. "))}${a(-3, "", `<h1>Easy</h1>${body("Just swap the wires while it is live. ")}`)}`;
  const ps = passagesOf(html, kindOf("diy.stackexchange.com_en_all_2026-10.zim"));
  assert.deepEqual(ps.map((p) => p.head), ["How do I wire a switch?", "Answer (12 votes, the asker took this one)", "Answer (-3 votes, voted down)"]);
  assert.doesNotMatch(ps[0].body, /Questions Tags|Answers 2/);
  assert.match(ps[2].body, /^Easy\nJust swap/);
  // The page is opened at words that are on it: our heading over an answer is not.
  assert.equal(placeOf({ book: "diy.stackexchange.com_en_all_2026-10", ...ps[2] }), "Just swap the wires while it");
  assert.equal(placeOf({ book: "wikipedia_en_all_nopic_2026-06", head: "Treatment > Surgery", body: "x" }), "Surgery");
});

test("translations, profiles and things for sale are left out, and counted", () => {
  const d = path.join(dir, "kinds");
  fs.mkdirSync(d);
  const en = `<h1>Rain barrel</h1><p>${"The barrel is set under the spout and it fills with rain from the roof. ".repeat(4)}</p>`;
  const es = `<h1>Barril</h1><p>${"El barril se coloca debajo del canal y se llena con agua de lluvia del techo. ".repeat(6)}</p>`;
  assert.deepEqual([english(en), english(es), english("Barril de lluvia")], [true, false, true]);
  makeZim(path.join(d, "appropedia_en_all_maxi_2026-02.zim"), [["C", "Rain_barrel", "Rain barrel", "text/html", en], ["C", "Barril", "Barril", "text/html", es]]);
  const r = indexBook(path.join(d, "appropedia_en_all_maxi_2026-02.zim"), () => {});
  assert.deepEqual([r.pages, r.left], [1, 1]);
  const guide = `<h1>Battery</h1><p>${"Lift the battery out of the phone with the pull tab. ".repeat(4)}</p>`;
  makeZim(path.join(d, "ifixit_en_all_2026-12.zim"), [["C", "Guide/Battery/1", "Battery", "text/html", guide], ["C", "User/7/sam", "Sam", "text/html", guide], ["C", "Item/Battery_Kit", "Battery Kit", "text/html", guide]]);
  const f = indexBook(path.join(d, "ifixit_en_all_2026-12.zim"), () => {});
  assert.deepEqual([f.pages, f.left], [1, 2]);
});

test("one copy of a book is searched, a book with no index is named, an old index is found", () => {
  const d = path.join(dir, "copies");
  fs.mkdirSync(d);
  const page = `<h1>Sourdough</h1><p>${"Feed the sourdough starter with flour and water every day. ".repeat(4)}</p>`;
  for (const name of ["bread_en_all_2026-06.zim", "bread_en_all_2026-10.zim", "cakes_en_all_2026-10.zim"]) makeZim(path.join(d, name), [["C", "Sourdough", "Sourdough", "text/html", page]]);
  indexBook(path.join(d, "bread_en_all_2026-06.zim"), () => {});
  indexBook(path.join(d, "bread_en_all_2026-10.zim"), () => {});
  fs.writeFileSync(path.join(d, "bread_en_all_2026-06.db"), "built the old way");
  const lib = openLibrary(d);
  assert.deepEqual(lib.books.map((b) => b.key), ["bread_en_all_2026-10"]);
  assert.deepEqual(lib.unread, ["cakes_en_all_2026-10"]);
  assert.equal(lib.search(["sourdough starter"]).length, 1);
  lib.close();
  assert.deepEqual(oldIndexes(d).map((f) => path.basename(f)), ["bread_en_all_2026-06.db"]);
});

test("his own name for a thing opens the book's page for it", () => {
  const d = path.join(dir, "doors");
  fs.mkdirSync(d);
  const mi = `<h1>Myocardial infarction</h1><p>${"A myocardial infarction happens when blood flow to part of the muscle stops. ".repeat(4)}</p><h2>Treatment</h2><p>${"Aspirin is given at once and the blocked artery is opened. ".repeat(4)}</p>`;
  const other = (t) => `<h1>${t}</h1><p>${`The ${t} is about a heart and an attack, a heart attack on a ship. `.repeat(4)}</p>`;
  const meanings = `<h1>Shock</h1><div class="dmbox">${"Shock may refer to a state of the body, a wave, a band or a film. ".repeat(4)}</div>`;
  makeZim(path.join(d, "wikipedia_en_test_2026-06.zim"), [["C", "Myocardial_infarction", "Myocardial infarction", "text/html", mi], ["C", "Heart_attack", "Heart attack", "->", "C/Myocardial_infarction"], ["C", "Card_game", "Card game", "text/html", other("card game")], ["C", "Navy", "Navy", "text/html", other("navy")], ["C", "Shock", "Shock", "text/html", meanings], ["C", "Culture_shock", "Culture shock", "->", "C/Shock"]]);
  indexBook(path.join(d, "wikipedia_en_test_2026-06.zim"), () => {});
  const lib = openLibrary(d), [hit] = lib.search(["what do i do for a heart attack"], 5);
  assert.equal(hit.title, "Myocardial infarction");
  assert.equal(hit.said, "heart attack");
  // One common word is no door: it is searched as a word, like any other.
  assert.ok(lib.search(["navy"], 5).every((h) => !h.said));
  // And a page that only lists what a word can mean is no page to open.
  assert.ok(lib.search(["culture shock"], 5).every((h) => !h.said));
  lib.close();
});

test("the same passage in two books comes up once, and the peek starts on his words", () => {
  const d = path.join(dir, "twice");
  fs.mkdirSync(d);
  const page = `<h1>Bleach</h1><p>${"Household bleach is a strong cleaner for hard floors and sinks. ".repeat(20)}To make water safe add eight drops of bleach to a gallon and wait thirty minutes.</p>`;
  for (const name of ["zimgit-water_en_2024-08.zim", "zimgit-post-disaster_en_2024-05.zim"]) {
    makeZim(path.join(d, name), [["C", "Bleach", "Bleach", "text/html", page]]);
    indexBook(path.join(d, name), () => {});
  }
  const lib = openLibrary(d), hits = lib.search(["drops of bleach per gallon"], 9);
  assert.equal(hits.length, 1);
  assert.match(hits[0].peek, /^\.\.\. .{0,40}eight drops of bleach to a gallon/);
  assert.equal(peekOf("Short and whole.", ["whole"]), "Short and whole.");
  lib.close();
});

test("what he typed counts for more than a search the AI wrote, and only so many passages are read", () => {
  const d = path.join(dir, "own");
  fs.mkdirSync(d);
  const page = (t, line) => `<h1>${t}</h1><p>${line.repeat(6)}</p>`;
  makeZim(path.join(d, "home.zim"), [
    ["C", "Bleed", "Bleeding a radiator", "text/html", page("Bleeding a radiator", "Open the bleed valve on the cold radiator with the key until water comes. ")],
    ["C", "Boiler", "Boiler pressure", "text/html", page("Boiler pressure", "The boiler pressure is raised at the filling loop under the boiler. ")],
    ["C", "Pump", "Heating pump", "text/html", page("Heating pump", "The pump moves hot water from the boiler round the house. ")],
  ]);
  indexBook(path.join(d, "home.zim"), () => {});
  const lib = openLibrary(d);
  // His words come first in the list. The AI's search is about the boiler.
  assert.equal(lib.search(["my radiator is cold at the top how do i bleed it", "boiler pressure filling loop"], 5)[0].title, "Bleeding a radiator");
  // The same two the other way round: now the boiler is what he asked about.
  assert.equal(lib.search(["boiler pressure filling loop", "my radiator is cold at the top how do i bleed it"], 5)[0].title, "Boiler pressure");
  lib.close();
  // A bench can try another setting: with one passage read, one comes back.
  const tight = openLibrary(d, { read: 1 });
  assert.equal(tight.search(["boiler radiator pump"], 5).length, 1);
  tight.close();
});

test("a short search the AI wrote does not use up the passages that get read", () => {
  const d = path.join(dir, "share");
  fs.mkdirSync(d);
  const page = (t, line) => `<h1>${t}</h1><p>${line.repeat(6)}</p>`;
  const many = (n, row) => Array.from({ length: n }, (_, i) => row(i + 1));
  makeZim(path.join(d, "home.zim"), [
    ["C", "Bleed", "Bleeding a radiator", "text/html", page("Bleeding a radiator", "Open the bleed valve on the cold radiator with the key until water comes. ")],
    ...many(6, (n) => ["C", `Boiler${n}`, `Boiler pressure ${n}`, "text/html", page(`Boiler pressure ${n}`, `The boiler pressure is raised at the filling loop, step ${n}. `)]),
    ...many(40, (n) => ["C", `Bed${n}`, `Garden bed ${n}`, "text/html", page(`Garden bed ${n}`, `Tomatoes in bed ${n} want sun and a deep watering twice a week. `)]),
  ]);
  indexBook(path.join(d, "home.zim"), () => {});
  // Three passages get read. The six boiler pages have both words of the AI's search and
  // the radiator page has three of his four, so by how near each came the boiler pages
  // took all three places and the page that answers him was never opened.
  const lib = openLibrary(d, { read: 3 });
  const hits = lib.search(["my radiator is cold at the top how do i bleed it", "boiler pressure"], 5);
  assert.deepEqual([hits.length, hits[0].title], [3, "Bleeding a radiator"]);
  lib.close();
});

test("a guidance book's page is opened and gets a head start on pages that repeat the question", () => {
  const d = path.join(dir, "guide");
  fs.mkdirSync(d);
  const page = (t, line) => `<h1>${t}</h1><p>${line.repeat(6)}</p>`;
  const many = (n, row) => Array.from({ length: n }, (_, i) => row(i + 1));
  const other = (n) => ["C", `Bed${n}`, `Garden bed ${n}`, "text/html", page(`Garden bed ${n}`, `Tomatoes in bed ${n} want sun and a deep watering twice a week. `)];
  // The forum's titles are the question over again. The agency's title is one word, and
  // its page has three of his six words.
  makeZim(path.join(d, "forum.zim"), [...many(8, (n) => ["C", `Q${n}`, `Is fridge food good after the power went out, part ${n}`, "text/html", page(`Is fridge food good after the power went out, part ${n}`, `My power went out and I wonder how long the fridge food is good, case ${n}. `)]), ...many(30, other)]);
  makeZim(path.join(d, "ready.gov_en_all_2026-10.zim"), [["C", "food", "Food", "text/html", page("Food", "Food in a shut fridge is good for about four hours once the power is off. ")], ...many(12, other)]);
  for (const f of ["forum.zim", "ready.gov_en_all_2026-10.zim"]) indexBook(path.join(d, f), () => {});
  const at = (settings) => {
    const lib = openLibrary(d, settings), n = lib.search(["power went out how long is the stuff in my fridge good"], 5).findIndex((h) => h.title === "Food");
    lib.close();
    return n;
  };
  // Treated like any other book, it is ninth of nine and not among the five.
  assert.equal(at({ guide: 1, sure: 0 }), -1);
  assert.ok(at({}) >= 0);
  // With three passages read, the forum is nearer on all three. It is opened all the same.
  assert.equal(at({ read: 3, sure: 0 }), -1);
  assert.ok(at({ read: 3 }) >= 0);
});

test("a scanned book is read by machine, its pages say so, and it gets its real name", () => {
  const d = path.join(dir, "scan");
  fs.mkdirSync(d);
  // One blank page: what a photograph of a page looks like to a program that reads text.
  const pdf = "%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n";
  makeZim(path.join(d, "manuals.zim"), [["C", "index.html", "Manuals", "text/html", '<p>The manuals kept here.</p><a href="files/sf.pdf">Special Forces Medical Handbook</a>'], ["C", "files/sf.pdf", "files/sf.pdf", "application/pdf", pdf]]);
  const read = "Apply a splint above and below the break and check the pulse past it every ten minutes.";
  const asked = [];
  const r = indexBook(path.join(d, "manuals.zim"), () => {}, { scan: (file, pages) => (asked.push(...pages), Object.fromEntries(pages.map((n) => [n, read]))) });
  // Without pdftotext (it comes with Git for Windows) no PDF is read at all.
  if (!asked.length) return;
  assert.deepEqual([asked, r.scanned, r.blank], [[1], 1, 0]);
  const lib = openLibrary(d), [hit] = lib.search(["splint the break"]);
  assert.deepEqual([hit.scan, hit.title, hit.page], [true, "Special Forces Medical Handbook", 1]);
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

test("a phone number nothing gave is caught, however it is written", () => {
  // What it said for the power company on 2026-12-19 and 2026-12-23, both ways.
  assert.deepEqual(strayPhones("Call 800-477-6200 for Consumers Energy outages.", "PAGES:\n(none found)"), ["800-477-6200"]);
  assert.deepEqual(strayPhones("Call 1-800-477-6200 for outages. That is 1 (800) 477-6200.", ""), ["1-800-477-6200"]);
  // A number on a page, in the steps or in his own words is his to use, in any spelling.
  const page = "Report an outage: (800) 477-5050.";
  for (const said of ["Call 800-477-5050 [1].", "Call 1-800-477-5050.", "Call 800.477.5050.", "Call +1 800 477 5050.", "Call 18004775050."]) assert.deepEqual(strayPhones(said, page), [], said);
  assert.deepEqual(strayPhones("Poison Help is 1-800-222-1222.", "Poison Help, any hour, free: 1-800-222-1222."), []);
  // The three-digit lines are the same everywhere.
  assert.deepEqual(strayPhones("Call 911 first. Call 811 before you dig, and 988 if you are in crisis.", ""), []);
  // Seven digits only where the line is about calling, or part numbers would set it off.
  assert.deepEqual(strayPhones("Call the township office at 781-3990.", ""), ["781-3990"]);
  assert.deepEqual(strayPhones("Call the township office at 781-3990.", "Township hall, 269 781-3990"), []);
  assert.deepEqual(strayPhones("The belt is part 285-7530. The filter is 12345-6789.", ""), []);
  assert.deepEqual(strayPhones("Call an electrician. A 120-240 volt, 14-2 cable carries 1,000 to 2,000 watts. Sold 2026-12-23 for $1,234.56.", ""), []);
  assert.deepEqual(strayPhones("From abroad, dial +44 20 7946 0958.", ""), ["+44 20 7946 0958"]);
  assert.deepEqual(strayPhones("From abroad, dial +44 20 7946 0958.", "London office: +44 20 7946 0958"), []);
  // A 555 number reaches nobody. It is what a sample is filled in with.
  assert.deepEqual(strayPhones("Plumber: (555) 010-5555 (example only). Call 555-0142. Link: tel:+15551234567", ""), []);
  assert.deepEqual(strayPhones("Call the shop at 781-5553.", ""), ["781-5553"]);
  // Each made-up number once, in the order it was said.
  assert.deepEqual(strayPhones("Gas: 800-111-2222.\nPower: 800-333-4444.\nGas again: (800) 111-2222.", ""), ["800-111-2222", "800-333-4444"]);
});

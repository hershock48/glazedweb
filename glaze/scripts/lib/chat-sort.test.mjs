import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { asksToSend, bareCode, buildIndex, findClients, fitHistory, ownWords, splitDraft, strangerTo, titleFrom } from "./chat-sort.mjs";

// The real client files, so a new one that breaks the matching fails here.
const dir = new URL("../../clients/", import.meta.url);
const index = buildIndex(
  fs.readdirSync(dir).filter((f) => f.endsWith(".md") && !/^readme|-voice/i.test(f)).map((f) => ({ slug: f.slice(0, -3), text: fs.readFileSync(new URL(f, dir), "utf8") })),
);
const find = (m) => findClients(m, index);

test("a client named any of the ways Kevin types it is found", () => {
  for (const [said, slug] of [
    ["write an email to bates burgers about the audit", "bates"],
    ["note for the linden", "gathering"],
    ["hey can you do a reply for devine's flowers", "devine"],
    ["copperac needs new hours", "copperac"],
    ["something for mike's place", "mikesplace"],
    ["true north ice cream spring post", "truenorth"],
    ["MI Gas email", "migas"],
    ["dark horse letter", "darkhorse"],
    ["griffin claw follow up", "griffin-claw"],
    ["write be a number a thank you", "beanumber"],
    ["super duper hours", "superduper"],
  ]) assert.deepEqual(find(said), { sure: slug }, said);
});

test("everyday words are not clients", () => {
  for (const said of [
    "write a short note about the party at the club",
    "make it super short and put the date at ease",
    "what should i charge for a bakery",
    "drop the anchor text from the link",
    "send me something shorter",
    "can you get it done by friday",
    "tell them it is for monday",
    "the photo of the apple and the beech tree",
    "add a lake picture to the page",
  ]) assert.deepEqual(find(said), {}, said);
});

test("a person in two files is a question, not a guess", () => {
  const r = find("a short note to katy asking which site she wants first");
  assert.equal(r.who, "Katy");
  assert.ok(r.maybe.includes("gathering") && r.maybe.includes("devine"));
  assert.equal(find("derek wants new photos up").sure, "chism-chicken-ranch");
  assert.equal(find("katy texted me back").who, "Katy");
  assert.equal(find("write a text to derek asking for the new menu").sure, "chism-chicken-ranch");
  assert.equal(find("send an email to derek and tiffany").sure, "chism-chicken-ranch");
});

test("a draft splits into the piece and what it was missing", () => {
  assert.deepEqual(splitDraft("Hi Katy.\n\nKevin\n\nMissing facts\n- [PLACEHOLDER: the date]\n- Her phone"), { body: "Hi Katy.\n\nKevin", missing: ["the date", "Her phone"] });
  assert.deepEqual(splitDraft("Hi.\n\n**Missing facts:**\nNone"), { body: "Hi.", missing: [] });
  assert.deepEqual(splitDraft("Hi.\n\nMissing facts: None"), { body: "Hi.", missing: [] });
  assert.deepEqual(splitDraft("We found missing facts on the page."), { body: "We found missing facts on the page.", missing: [] });
});

test("a long chat keeps its newest messages and starts with Kevin", () => {
  const ms = ["user", "assistant", "user", "assistant", "user"].map((role, i) => ({ role, content: "x".repeat(10) + i }));
  const r = fitHistory(ms, 60, (s) => s.length);
  assert.equal(r.dropped, true);
  assert.equal(r.kept[0].role, "user");
  assert.equal(r.kept.at(-1).content, "xxxxxxxxxx4");
  assert.equal(fitHistory(ms, 1e6, (s) => s.length).dropped, false);
});

test("a chat is named from its first message", () => {
  assert.equal(titleFrom("  hi  there "), "hi there");
  assert.ok(titleFrom("a ".repeat(60)).length <= 49);
});

const LEAD = "got this, what do i say back\n\nHi Kevin, we saw the site you did for DeVine and love it. We run a small greenhouse in Albion, do you do sites for places like us? What does it run and how long does it take?\n\n- Marlene, Duck Lake Greenhouse";
test("a client named only in what he pasted is not who it is for", () => {
  const { own, pasted } = ownWords(LEAD);
  assert.deepEqual(find(own), {});
  assert.equal(find(pasted).sure, "devine");
  assert.equal(find(ownWords("katy at devine sent this\n\n" + LEAD.split("\n\n")[1] + " We need it done before the spring rush.").own).sure, "devine");
  assert.equal(ownWords("tell derek\nthe menu is up").own, "tell derek\nthe menu is up");
});
test("a person the client's file has never heard of is a stranger to it", () => {
  const devine = index.find((c) => c.slug === "devine");
  assert.equal(strangerTo("text tony that we did the devine site and hed love one", devine), "Tony");
  for (const said of ["email devine about the photos", "write devine a note about the photos", "email katy at devine", "text sam at devine the new price", "write an email to devines about mothers day", "tell them the devine page is up", "ask the owner of devine for photos", "write a short note for devine"]) assert.equal(strangerTo(said, devine), null, said);
});
test("one block of code comes out ready to paste", () => {
  assert.equal(bareCode("```html\n<b>hi</b>\n```"), "<b>hi</b>");
  assert.equal(bareCode("```html\n<b>hi</b>"), "<b>hi</b>");
  assert.equal(bareCode("Two files.\n```css\na{}\n```"), "Two files.\n```css\na{}\n```");
  assert.deepEqual(splitDraft("x\n\nMissing facts\n- the hours\n```").missing, ["the hours"]);
});
test("the missing list is cut off the draft when it is all on one line", () => {
  assert.deepEqual(splitDraft("Hi Katy.\n\nMissing facts: the time"), { body: "Hi Katy.", missing: ["the time"] });
  assert.equal(splitDraft("We found the missing facts about your shop.").missing.length, 0);
});
test("asking it to send is told apart from asking for a note", () => {
  for (const s of ["can you send that to derek for me", "email it to sam", "send it", "ok send that over to katy", "perfect, text that to him?"]) assert.equal(asksToSend(s), true, s);
  for (const s of ["send derek a note that the menu is up", "email sam that the site is live", "send him something nice", "text it like a friend would", "email that we are closed friday", "send it to derek but shorter and add the price"]) assert.equal(asksToSend(s), false, s);
});
test("a run-on 'Missing facts None' never reaches the clipboard", () => {
  assert.deepEqual(splitDraft("Hi Pat. Kevin Hershock, Glazed Web Missing facts None"), { body: "Hi Pat. Kevin Hershock, Glazed Web", missing: [] });
});
test("a pasted email is found without a blank line before it", () => {
  const r = ownWords("got this, what do i say back. Hi Kevin, we saw the site you did for DeVine and love it.\nDo you do greenhouses?");
  assert.equal(r.own, "got this, what do i say back.");
  assert.equal(find(r.pasted).sure, "devine");
  assert.equal(find(ownWords("devine sent this: hey kevin can you fix the hours").own).sure, "devine");
});

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { buildIndex, findClients, fitHistory, splitDraft, titleFrom } from "./chat-sort.mjs";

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

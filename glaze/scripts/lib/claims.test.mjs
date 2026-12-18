// node --test glaze/scripts/lib/claims.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { oursIn, readClaims, sentencesOf } from "./claims.mjs";

test("only sentences that state something are put up for judging", () => {
  const s = sentencesOf(`Hi Sam, the site is live today. The menu page is up.\n\nCould you send the logo?\n\n1. Your website does not open.\nHEADLINE: Haircuts in downtown Albion\n[PLACEHOLDER: what the demo has and where it is]\n\nKevin Hershock, Glazed Web`);
  assert.deepEqual(s, ["Hi Sam, the site is live today.", "The menu page is up.", "Your website does not open.", "Haircuts in downtown Albion"]);
});
test("a number that points at no sentence is dropped, and a repeat counts once", () => {
  assert.deepEqual(readClaims('{"list":[{"n":2,"added":"b"},{"n":9,"added":"x"},{"n":2,"added":"b"}]}', ["a.", "b."]), [{ sentence: "b.", added: "b" }]);
});
test("an answer that cannot be read is not a clean draft", () => {
  assert.equal(readClaims("{\"list\":[", ["a."]), null);
  assert.deepEqual(readClaims('{"list":[]}', ["a."]), []);
});
test("our own wording passes whole, and a piece of a rule does not", () => {
  const ours = oursIn('- Say it like this: "Half to start, half\n  on launch."\n- When the build fee is paid, the site is yours in writing: the design and the code.\n- Never say the order page is connected to your register.');
  assert.equal(ours("Half to start, half on launch."), true);
  assert.equal(ours("When the build fee is paid, the site is yours in writing: the design and the code."), true);
  assert.equal(ours("The order page is connected to your register."), false);
});
test("a short claim is judged, a short courtesy is not", () => {
  assert.deepEqual(sentencesOf("Hi Derek,\n\nOrdering is live. Payments work. Thanks again, Derek.\nTalk soon."), ["Ordering is live.", "Payments work."]);
});

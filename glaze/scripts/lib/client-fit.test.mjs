import test from "node:test";
import assert from "node:assert/strict";
import { fitClient } from "./client-fit.mjs";
const tokens = (s) => Math.ceil(s.length / 3.5);
const filler = Array.from({ length: 60 }, (_, i) => `- Entry ${i}: the shop talked about shelves and paint for a while, and nothing came of that talk.`).join("\n");
const file = `# Rosie's\n\n## What they are\n\nA diner in Albion.\n\n## Decisions on file\n\n- Delivery is charged by the mile, round trip.\n${filler}\n- The newest entry of all.\n\n## Open\n\n- Katy owes us spring photos.`;

test("a file that fits is untouched", () => assert.equal(fitClient(file, "x", 99999, tokens), file));
test("what matches the request survives the cut, in the file's order, inside the room", () => {
  const out = fitClient(file, "tell katy how delivery works and ask for the photos", 500, tokens);
  assert.ok(tokens(out) <= 500, String(tokens(out)));
  for (const s of ["A diner in Albion.", "charged by the mile", "spring photos"]) assert.ok(out.includes(s), s);
  assert.ok(out.indexOf("by the mile") < out.indexOf("## Open"));
});
test("a request that matches nothing gets the newest entries", () => {
  assert.ok(fitClient(file, "zebra", 500, tokens).includes("spring photos"));
});

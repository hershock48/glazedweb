import test from "node:test";
import assert from "node:assert/strict";
import { parseList } from "./lms-list.mjs";

test("reads the list, and an empty list is a list", () => {
  assert.deepEqual(parseList('[{"modelKey":"qwen3.8-27b"}]\n'), [{ modelKey: "qwen3.8-27b" }]);
  assert.deepEqual(parseList("[]"), []);
});

test("anything that is not a list is unknown, never empty", () => {
  for (const bad of ["", undefined, "Waking up LM Studio service...", '[{"modelKey":"a"}]Waking up LM Studio service...', '{"error":"x"}']) {
    assert.equal(parseList(bad), null);
  }
});

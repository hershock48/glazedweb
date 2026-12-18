import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { openZim } from "./zim.mjs";
import { makeZim } from "./zim-fixture.mjs";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "zim-"));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));

for (const packed of [false, true])
  test(`reads entries, redirects and bytes (${packed ? "compressed" : "plain"})`, () => {
    const f = path.join(dir, `${packed}.zim`);
    makeZim(f, [["C", "Apple", "The Apple", "text/html", "<p>red</p>"], ["C", "Pear", "", "text/html", "<p>green \u00e9</p>"], ["C", "Pome", "Pome", "->", "C/Apple"], ["M", "Title", "", "text/plain", "Fruit"]], { packed });
    const z = openZim(f);
    assert.equal(z.count, 4);
    assert.equal(z.read(z.find("C/Apple")).toString(), "<p>red</p>");
    assert.equal(z.read(z.find("C/Pear")).toString("utf8"), "<p>green \u00e9</p>");
    assert.equal(z.find("C/Pear").title, "Pear");
    assert.equal(z.find("C/Pome").url, "Apple");
    assert.equal(z.find("C/Nope"), null);
    assert.equal(z.main.url, "Apple");
    z.close();
  });

test("says so when it is some other file", () => {
  const f = path.join(dir, "x.zim");
  fs.writeFileSync(f, "not a book".repeat(20));
  assert.throws(() => openZim(f), /not a ZIM/);
});

// node --test glaze/scripts/local-chat.test.mjs
// The chat window's server, with no model: what it refuses, and that saved work and
// taught rules land where the rest of the kit reads them.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const PORT = 4431;
const B = `http://127.0.0.1:${PORT}`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "glazed-chat-"));
let child;
const raw = (opts, body) =>
  new Promise((ok, no) => {
    const r = http.request({ host: "127.0.0.1", port: PORT, ...opts }, (res) => {
      let s = "";
      res.on("data", (d) => (s += d)).on("end", () => ok({ code: res.statusCode, text: s }));
    });
    r.on("error", no);
    r.end(body);
  });
const post = async (p, data) => {
  const r = await fetch(B + p, { method: "POST", headers: { "x-glazed": "1" }, body: typeof data === "string" ? data : JSON.stringify(data) });
  return { code: r.status, body: await r.json() };
};

before(async () => {
  fs.mkdirSync(path.join(dir, "chats"));
  fs.writeFileSync(
    path.join(dir, "chats", "20260101-0000000a.json"),
    JSON.stringify({ id: "20260101-0000000a", title: "Photos", updated: "2026-01-01T00:00:00Z", client: null, messages: [{ role: "you", text: "ask for photos" }, { role: "draft", text: "Hi.", file: "a.md" }, { role: "you", text: "shorter" }, { role: "draft", text: "Yo.", file: "b.md" }] }),
  );
  child = spawn(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), "local-chat.mjs"), "--no-open"], { env: { ...process.env, GLAZED_KIT_DIR: dir, GLAZED_CHAT_PORT: String(PORT) } });
  await new Promise((ok, no) => {
    child.stdout.once("data", ok);
    child.once("exit", () => no(new Error("the server did not start")));
  });
});
after(() => {
  child.kill();
  fs.rmSync(dir, { recursive: true, force: true });
});

test("only its own page gets an answer", async () => {
  assert.equal((await raw({ path: "/api/state", headers: { host: "evil.example", "x-glazed": "1" } })).code, 403);
  assert.equal((await raw({ path: "/api/state" })).code, 403);
  assert.equal((await raw({ path: "/api/send", method: "POST", headers: { "content-type": "text/plain" } }, "{}")).code, 403);
  assert.equal((await raw({ path: "/" })).code, 200);
});
test("a broken address or body is refused, and the server stays up", async () => {
  assert.equal((await raw({ path: "//", headers: { "x-glazed": "1" } })).code, 400);
  assert.equal((await post("/api/send", "{bad")).code, 400);
  assert.equal((await post("/api/rename", "null")).code, 400);
  assert.equal((await post("/api/remove", { id: "../../private/lessons" })).code, 400);
  assert.equal((await raw({ path: "/" })).code, 200);
});
test("his version is saved beside the draft it belongs to", async () => {
  assert.equal((await post("/api/mine", { id: "20260101-0000000a", file: "a.md", text: "Mine." })).code, 200);
  assert.equal(fs.readFileSync(path.join(dir, "drafts", "a.final.md"), "utf8"), "Mine.\n");
  assert.equal(fs.existsSync(path.join(dir, "drafts", "b.final.md")), false);
  assert.equal((await post("/api/mine", { id: "20260101-0000000a", file: "../c.md", text: "x" })).code, 400);
});
test("a taught rule is written where every job reads it, and comes off again", async () => {
  const r = await post("/api/rule", { text: "Sign texts\n with just Kevin", on: "email" });
  const file = path.join(dir, "private", "lessons.md");
  assert.match(fs.readFileSync(file, "utf8"), /## Lessons\s+- \d{4}-\d\d-\d\d \[email\] Sign texts with just Kevin\n/);
  await post("/api/unrule", { line: r.body[0].line });
  assert.doesNotMatch(fs.readFileSync(file, "utf8"), /just Kevin/);
});
test("a removed chat can be brought back", async () => {
  const id = "20260101-0000000a";
  const listed = async () => (await (await fetch(`${B}/api/state`, { headers: { "x-glazed": "1" } })).json()).chats.length;
  await post("/api/remove", { id });
  assert.equal(await listed(), 0);
  await post("/api/restore", { id });
  assert.equal(await listed(), 1);
});

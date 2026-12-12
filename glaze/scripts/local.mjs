#!/usr/bin/env node
/**
 * The house writer on the local models. Composes the right pages of the glaze
 * kit for one job, sends them to a model running in LM Studio on this machine,
 * saves the draft, runs the machine-writing checker on it, and does one rewrite
 * pass when the checker finds tells. Works with no internet.
 *
 * WHY IT EXISTS. Kevin, 2026-12-12: he wants the local models to be able to make
 * Glazed Web work on a day with no internet. The kit's rules are about 40,000
 * tokens across glaze.md, the standards and the client files, and the local models
 * hold 8,000 to 32,000 at a time on a 16 GB card. Pasting the whole kit does not
 * fit, and pasting the wrong half gets generic copy. So the kit is split for them
 * in glaze/local-ai/: one short house brief that goes in every job, and one task
 * card per kind of job. This script picks the card, adds the facts, checks the
 * total against the loaded model's memory before sending, and gates the result
 * with glaze/scripts/tells.mjs, the same checker that gates Claude's copy.
 *
 * HOW IT KEEPS LEARNING. Every merged change to the cards, the house brief, the
 * lessons (glaze/local-ai/lessons.md), the prices or the client files reaches the
 * local models through the kit's own copy of this repo, which refreshes itself from
 * GitHub when it can. See "What the work with Claude teaches them" below.
 *
 * WHAT IT WILL NOT DO. Send, publish or deploy anything. A draft lands in a
 * folder for Kevin to read. Client copy drafted offline also gets a Claude pass
 * once the connection is back, before anyone outside the studio sees it.
 *
 * Usage:
 *   node glaze/scripts/local.mjs cards
 *       list the task cards, the model each one uses, and its size
 *   node glaze/scripts/local.mjs run <card> --task "what to write" [options]
 *       --facts a.md,b.txt   files with the facts for this job (prices, findings, notes)
 *       --client <slug>      add glaze/clients/<slug>.md (durable sections only)
 *       --voice              with --client, also add glaze/clients/<slug>-voice.md
 *       --image shot.png     a screenshot, for the review card (repeatable, comma list)
 *       --model <key>        override the card's model (a key from `lms ls`)
 *       --ctx <tokens>       override the context length the model is loaded with
 *       --notes              with --client, add Claude's own working notes on that client
 *                            (its memory folder on this machine; internal, opt-in)
 *       --out <file>         where to write the draft (default: <kit>/drafts/...)
 *       --no-edit            skip the rewrite pass
 *       --no-update          do not refresh the kit first (it refreshes on its own
 *                            every six hours when run from the kit's copy and online)
 *   node glaze/scripts/local.mjs update [--branch <name>]
 *       make or refresh the kit's own copy of the rules from GitHub (glaze/ and lib/
 *       of the latest merged main), then re-pack. Kevin's launcher: glazed update
 *   node glaze/scripts/local.mjs pack [--to <folder>]
 *       write .txt copies of the kit for LM Studio's chat window (it attaches
 *       .txt, .pdf and .docx, not .md), one ready-to-paste system prompt per card,
 *       today's menu prices and the client files
 *   node glaze/scripts/local.mjs check <file>
 *       run the checker on a draft (same as tells.mjs --text, labels and links removed)
 *   node glaze/scripts/local.mjs doctor
 *       is this machine ready for a day with no internet? Run it while online,
 *       because every gap it finds is a download
 *
 * The kit folder defaults to C:/ai-models/glazed-kit when C:/ai-models exists (next
 * to the models, never under OneDrive), else ~/glazed-kit. Set GLAZED_KIT_DIR to
 * move it. LM Studio's server is started and the card's model loaded if needed,
 * through the lms CLI that LM Studio installs at ~/.lmstudio/bin.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..", "..");
const KIT = path.join(REPO, "glaze", "local-ai");
const CLIENTS = path.join(REPO, "glaze", "clients");
const API = process.env.LMSTUDIO_URL || "http://127.0.0.1:1234/v1";
const LMS = path.join(os.homedir(), ".lmstudio", "bin", process.platform === "win32" ? "lms.exe" : "lms");
const OUT_ROOT =
  process.env.GLAZED_KIT_DIR ||
  (fs.existsSync("C:/ai-models") ? "C:/ai-models/glazed-kit" : path.join(os.homedir(), "glazed-kit"));
// The kit's own copy of this repo, holding only glaze/ and lib/. `update` refreshes it
// from GitHub; the launcher (glazed.cmd) runs from it, so what runs offline is what
// was last merged, whatever branch any working checkout happens to be on.
const SOURCE = path.join(OUT_ROOT, "source");
const REMOTE = "https://github.com/hershock48/glazedweb.git";
const STAMP = path.join(OUT_ROOT, ".last-update-try");
const same = (a, b) => path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
const FROM_SOURCE = same(REPO, SOURCE);
// Where the site projects live, for doctor. The kit's copy sits outside them.
const PROJECTS =
  process.env.GLAZED_PROJECTS ||
  (FROM_SOURCE && fs.existsSync(path.join(os.homedir(), "Glazedweb")) ? path.join(os.homedir(), "Glazedweb") : path.dirname(REPO));

/* ── The models, measured on this machine ──────────────────────────────────
 * Kevin's RX 9070 XT has 16 GB. Sizes from `lms load --estimate-only`, 2026-12-12:
 * gpt-oss-20b fits fully on the card at 32K (14.0 GiB). Qwen3.8-27B fits only at
 * 8K (15.3 GiB; 12K is 15.7 and spills). Gemma 4 26B spills at 16K (16.3), so it
 * runs at 8K. Devstral fits at 16K (14.2) and spills at 32K. Qwen3.6-35B needs
 * 22.6 GiB at 16K and never fits, so nothing defaults to it.
 *
 * Which one writes. The same home-page job for a made-up bakery, same facts, same
 * card, 2026-12-12: gpt-oss-20b wrote at ~120 tokens/s and invented nothing, but
 * dropped the sells-out fact, the phone number and the email, and padded with
 * "reserve your favorite treats". Qwen3.8-27B put the address, the price, the
 * owner's own line, the sell-out and the phone in the hero. Left to think, Qwen
 * spent 2,500 tokens and a minute deliberating over one hero, and on a whole page
 * that thinking eats its 8K before the copy starts ("/no_think" and
 * chat_template_kwargs both did nothing in LM Studio). `reasoning_effort: "none"`
 * switched it off: 5 seconds, the better draft. So Qwen writes, with thinking
 * off, and a job too big for its 8K moves to gpt-oss at 32K on its own.
 */
const MODELS = {
  qwen: { key: "qwen3.8-27b", ctx: 8192, reasoning: "none" },
  oss: { key: "openai/gpt-oss-20b", ctx: 32768 },
  devstral: { key: "mistralai_devstral-small-2-24b-instruct-2512", ctx: 16384 },
  gemma: { key: "gemma-4-26b-a4b-it-qat", ctx: 8192, reasoning: "none" },
};

/* ── The cards ─────────────────────────────────────────────────────────────
 * `use` is the first choice, `big` the model a job moves to when it does not fit.
 * `reserve` is the room kept for the answer on the big model; on an 8K model it
 * shrinks to 45% of memory. `prose` cards go through the checker and the rewrite.
 */
const WRITE = { use: "qwen", big: "oss" };
const CARDS = {
  letter: { ...WRITE, temp: 0.5, reserve: 6000, prose: true, prices: true, what: "proposal letter to a cold prospect" },
  reply: { ...WRITE, temp: 0.5, reserve: 4000, prose: true, prices: true, what: "reply to a business that came to us" },
  "site-copy": { ...WRITE, temp: 0.5, reserve: 6000, prose: true, what: "words for a client's website" },
  email: { ...WRITE, temp: 0.4, reserve: 1500, prose: true, prices: true, what: "email or text to a client or prospect" },
  intake: { ...WRITE, temp: 0.3, reserve: 3000, prose: true, what: "questions for a new client" },
  "client-file": { use: "oss", temp: 0.2, reserve: 4000, what: "turn notes into a client file" },
  process: { use: "oss", temp: 0.2, reserve: 2500, what: "where a job stands, what is next" },
  brand: { ...WRITE, temp: 0.4, reserve: 2500, what: "palette, type, the studio credit" },
  code: { use: "devstral", big: "oss", temp: 0.2, reserve: 5000, what: "code for a site" },
  // No house brief on a review: its voice rules and its "Missing facts" list are about
  // writing, and on the first test Gemma answered a screenshot with a placeholder.
  // Qwen reviews, not Gemma. Same phone screenshot of a demo page loaded without its
  // stylesheet, 2026-12-12: Gemma 4 reported one styled-link nit and "nothing else";
  // Qwen3.8 named the broken images, four lines cut off at the right edge, the nav
  // links run together and the address with no tappable phone. Gemma stays loaded
  // by hand (--model) as a second pair of eyes, nothing more.
  review: { use: "qwen", temp: 0.2, reserve: 1500, vision: true, noHouse: true, what: "look at a screenshot" },
  edit: { ...WRITE, temp: 0.3, reserve: 6000, internal: true, what: "rewrite pass (run automatically)" },
};

/* ── Small helpers ─────────────────────────────────────────────────────────── */

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
function opt(name, fallback = null) {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : fallback;
}
// About 3.5 characters a token for English with some markdown. Deliberately on the
// high side: overshooting the estimate costs a little room, undershooting it means
// the model silently loses the start of the brief.
const tokens = (s) => Math.ceil(s.length / 3.5);
const read = (p) => fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const today = () => new Date().toISOString().slice(0, 10);
// Thrown, not process.exit(): exiting while a fetch handle is still closing trips a
// libuv assertion on Windows ("UV_HANDLE_CLOSING"), seen on the first Qwen run.
class Stop extends Error {}
const die = (msg) => {
  throw new Stop(msg);
};

function cardText(name) {
  const p = path.join(KIT, "cards", `${name}.md`);
  if (!fs.existsSync(p)) die(`No card named "${name}". Run: node glaze/scripts/local.mjs cards`);
  return read(p);
}
const house = () => read(path.join(KIT, "house.md"));

/** The menu prices, read from lib/pricing.js so the kit never holds a second copy.
 *  Imported from source text rather than by path: the repo's package.json has no
 *  "type", and importing the .js file directly prints a reparse warning every run. */
async function menuPrices() {
  const src = read(path.join(REPO, "lib", "pricing.js"));
  const { PRICING } = await import("data:text/javascript," + encodeURIComponent(src));
  const u = PRICING.us;
  return [
    `Menu prices, read from lib/pricing.js on ${today()}. A client's own price is in its FACTS and wins over these.`,
    `- The Original (one page): $${u.original.build} build, $${u.original.monthly} a month.`,
    `- The Baker's Dozen (up to six pages, ordering or booking): $${u.dozen.build.toLocaleString("en-US")} build, $${u.dozen.monthly} a month.`,
    `- Custom Order: quoted by Kevin. Never put a number on it yourself.`,
    `- Online ordering: ${orderFeeSentence()}`,
  ].join("\n");
}

/** The order fee has no line in lib/pricing.js; its home is the bold ruling under
 *  "How the order fee is worded in public" in glaze/standards.md (Kevin, 2026-09-01).
 *  Read from there so a change to the ruling reaches the kit, instead of a typed copy
 *  going stale (review on PR #52). If the heading moves, the job gets a placeholder,
 *  never a remembered fee. */
function orderFeeSentence() {
  const p = path.join(REPO, "glaze", "standards.md");
  const sec = fs.existsSync(p) ? (read(p).split(/\n## How the order fee is worded in public\s*\n/)[1] || "") : "";
  const bold = (sec.split(/\n## /)[0].match(/\*\*([\s\S]+?)\*\*/) || [])[1];
  const ruling = bold && bold.replace(/\s+/g, " ").match(/no percentage commission[^.]*\./i);
  if (ruling) return ruling[0].charAt(0).toUpperCase() + ruling[0].slice(1);
  console.log('Note: the order fee ruling was not found under "How the order fee is worded in public" in glaze/standards.md.');
  return "[PLACEHOLDER: the order fee, from Kevin]";
}

/** A client file, durable sections only. Client files also carry dated audit logs and
 *  copy passes that run to 50 KB (devine.md), far past an 8K model, and that history
 *  is not what a draft needs. Keep the title and the sections clients/README.md
 *  names; if a file uses none of those headings, keep it whole and let the budget
 *  check decide. */
function clientFacts(slug, withVoice) {
  const p = path.join(CLIENTS, `${slug}.md`);
  if (!fs.existsSync(p)) die(`No client file at glaze/clients/${slug}.md. Pass the facts with --facts instead.`);
  const keep = /^(what they are|terms|decisions on file|permissions|palette and type|retired|open|what is not known)/i;
  const text = read(p);
  const parts = text.split(/\n(?=## )/);
  const kept = parts.filter((s, i) => i === 0 || keep.test(s.replace(/^##\s*/, "")));
  let out = kept.length > 1 ? kept.join("\n") : text;
  const v = path.join(CLIENTS, `${slug}-voice.md`);
  if (withVoice && fs.existsSync(v)) out += "\n\n" + read(v);
  return out;
}

/* ── What the work with Claude teaches them ─────────────────────────────────
 * Kevin, 2026-12-12: "is it possible to sort of connect them to the work i continue
 * to do w you so the work i do with you begins and continues to inform them on how
 * they should work?" Three channels, none of them training:
 *   1. The rules. Cards, the house brief, prices and client files are read from the
 *      kit's own copy of the repo, which `update` refreshes from GitHub, and `run`
 *      refreshes on its own when it is online and the copy is six hours old.
 *   2. Lessons. glaze/local-ai/lessons.md holds Kevin's corrections as one-line rules,
 *      tagged by card. Sessions add to it; every job carries the ones for its card.
 *   3. Notes. --notes adds Claude's own working notes on one client (the memory
 *      folder Claude Code keeps on this machine). Internal and often long, so opt-in.
 * Training a model on the conversations was ruled out: this card cannot train a
 * 27B model well, a trained-in rule goes stale the day it changes, and Anthropic's
 * consumer terms restrict using Claude's output to train other AI models. */
const WRITING = new Set(["letter", "reply", "site-copy", "email", "intake", "brand"]);
function lessonsFor(name) {
  const p = path.join(KIT, "lessons.md");
  if (!fs.existsSync(p)) return "";
  const list = read(p).split(/\n## Lessons\s*\n/)[1] || "";
  const lines = [];
  for (const l of list.split("\n")) {
    const m = l.match(/^- (\d{4}-\d{2}-\d{2}) \[([^\]]+)\] (.+)$/);
    if (!m) continue;
    const tags = m[2].split(",").map((t) => t.trim());
    if (tags.includes(name) || (tags.includes("writing") && WRITING.has(name))) lines.push(`- ${m[3]}`);
  }
  return lines.length ? `LESSONS FROM REAL WORK (Kevin's corrections. They win over anything above.)\n${lines.join("\n")}` : "";
}

/** The system prompt for a card: the house brief (unless the card is a review), the
 *  card, then its lessons. `run`, the rewrite pass and `pack` all build it here, so
 *  the chat-window prompts and the runner never drift apart. */
function systemFor(name, cardName = name) {
  const parts = CARDS[cardName]?.noHouse ? [] : [house()];
  parts.push(cardText(name));
  const l = lessonsFor(cardName);
  if (l) parts.push(l);
  return parts.join("\n\n---\n\n");
}

/** Claude's notes on one client: memory files named for the slug, in every Claude Code
 *  project folder on this machine, newest first. Reference and user notes are about
 *  tools and Kevin, not the client, so they stay out. A note that does not fit the
 *  budget goes in as its one-line description. */
function clientNotes(slug, budget = 6000) {
  const root = path.join(os.homedir(), ".claude", "projects");
  const found = [];
  if (fs.existsSync(root)) {
    for (const d of fs.readdirSync(root)) {
      const mem = path.join(root, d, "memory");
      if (!fs.existsSync(mem)) continue;
      for (const f of fs.readdirSync(mem)) {
        if (f === `${slug}.md` || (f.startsWith(`${slug}-`) && f.endsWith(".md"))) found.push(path.join(mem, f));
      }
    }
  }
  const notes = [];
  for (const p of found.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)) {
    const text = read(p);
    const fm = text.match(/^---\n([\s\S]*?)\n---\n?/);
    const head = fm ? fm[1] : "";
    if (/^\s*type:\s*(reference|user)\b/m.test(head)) continue;
    const desc = (head.match(/^description:\s*"?(.*?)"?\s*$/m) || [])[1] || "";
    const body = (fm ? text.slice(fm[0].length) : text).trim();
    const when = new Date(fs.statSync(p).mtimeMs).toISOString().slice(0, 10);
    const whole = `### ${path.basename(p, ".md")} (updated ${when})\n${body}`;
    const short = `### ${path.basename(p, ".md")} (updated ${when}, summary only)\n${desc}`;
    if (tokens(whole) <= budget) {
      notes.push(whole);
      budget -= tokens(whole);
    } else if (desc && tokens(short) <= budget) {
      notes.push(short);
      budget -= tokens(short);
    }
  }
  return notes;
}

/* ── LM Studio ─────────────────────────────────────────────────────────────── */

function lms(args) {
  if (!fs.existsSync(LMS)) die(`LM Studio's command line tool is not at ${LMS}. Open LM Studio once, or install the lms CLI.`);
  const r = spawnSync(LMS, args, { encoding: "utf8" });
  return { ok: r.status === 0, out: (r.stdout || "") + (r.stderr || "") };
}

async function serverUp() {
  try {
    const r = await fetch(`${API}/models`);
    return r.ok;
  } catch {
    return false;
  }
}

/** Make sure the card's model is the one loaded, with at least the memory the job
 *  needs. One model at a time: two of these on a 16 GB card push both off the GPU
 *  and every token crawls. */
async function ensureModel(model, ctx) {
  if (!(await serverUp())) {
    process.stdout.write("Starting the LM Studio server... ");
    lms(["server", "start"]);
    if (!(await serverUp())) die("The LM Studio server did not start. Open LM Studio and turn on the server in the Developer tab.");
    console.log("up.");
  }
  const ps = lms(["ps", "--json"]);
  let loaded = [];
  try {
    loaded = JSON.parse(ps.out.slice(ps.out.indexOf("[")));
  } catch {}
  const same = loaded.find((m) => m.modelKey === model || m.identifier === model);
  if (same && same.contextLength >= ctx && loaded.length === 1) return same.identifier;
  if (loaded.length) lms(["unload", "--all"]);
  process.stdout.write(`Loading ${model} with ${ctx.toLocaleString("en-US")} tokens of memory... `);
  const t = Date.now();
  const r = lms(["load", model, "-c", String(ctx), "--gpu", "max", "-y"]);
  if (!r.ok) die(`Could not load ${model}:\n${r.out.trim().split("\n").slice(-4).join("\n")}`);
  console.log(`${((Date.now() - t) / 1000).toFixed(0)}s.`);
  return model;
}

async function chat(model, messages, { temp, maxTokens, reasoning }) {
  const t = Date.now();
  const body = { model, messages, temperature: temp, max_tokens: maxTokens, stream: false };
  if (reasoning) body.reasoning_effort = reasoning;
  const r = await fetch(`${API}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) die(`LM Studio answered ${r.status}: ${(await r.text()).slice(0, 400)}`);
  const j = await r.json();
  const msg = j.choices?.[0]?.message || {};
  // Reasoning models put their thinking in a separate field (gpt-oss) or inline in
  // <think> tags (Qwen). Neither belongs in a draft.
  const text = (msg.content || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  const secs = (Date.now() - t) / 1000;
  const out = j.usage?.completion_tokens || tokens(text);
  return { text, secs, out, finish: j.choices?.[0]?.finish_reason };
}

/* ── The checker ───────────────────────────────────────────────────────────── */

/** What the checker should read: the copy, without the scaffolding. The site-copy card
 *  labels every block (PAGE:, HEADLINE:, QUESTION:) so it can be pasted into a facts
 *  file, and the checker read "QUESTION: ... ANSWER: Yes." as a rhetorical question
 *  and a colon reveal on the first test run (2026-12-12), which sent the rewrite pass
 *  chasing labels. The "Missing facts" list is ours, not copy. Each labeled value
 *  becomes its own paragraph, the way it will sit on the page. */
function forCheck(text) {
  const body = text.split(/\n#*\s*\**missing facts\**:?\s*\n/i)[0];
  // Web addresses are proof links, not prose; three links to the same site counted as
  // "3x link https www" on the first full letter.
  return body
    .replace(/https?:\/\/\S+/g, "")
    .replace(/^\s*link:\s*$/gim, "")
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-*]\s*)?(PAGE|SECTION|HEADLINE|TEXT|BUTTON|TITLE|META|FAQ|QUESTION|ANSWER|ALT|LABEL|NOTE)\s*:\s*/i, ""))
    .filter((l) => l.trim())
    .join("\n\n");
}

// Check rules that are not a fault in copy built from questions and answers. A FAQ
// asks a question and then answers it; that is the format, not the tell.
// Only where a question followed by its answer is the format itself: an FAQ in site
// copy, and the intake card, which is nothing but questions. Everywhere else the
// rule stands. (Review on PR #52: it was ignored for every prose card, so a letter
// opening "Tired of DoorDash? We fixed that." counted one hit fewer than Claude's.)
const FORMAT_OK = { "site-copy": new Set(["rhetorical-q"]), intake: new Set(["rhetorical-q"]) };

function check(file, cardName) {
  const ok = FORMAT_OK[cardName] || new Set();
  const tmp = path.join(os.tmpdir(), `local-check-${process.pid}.txt`);
  fs.writeFileSync(tmp, forCheck(read(file)));
  const r = spawnSync(process.execPath, [path.join(HERE, "tells.mjs"), "--text", tmp, "--json", "--all"], { encoding: "utf8" });
  fs.rmSync(tmp, { force: true });
  let report = [];
  try {
    report = JSON.parse(r.stdout);
  } catch {
    // `failed` keeps a draft nobody checked from printing as "0 hard" (review on PR #52).
    return { hard: 0, check: 0, failed: true, lines: [`(checker did not run: ${(r.stderr || "").trim().slice(0, 200)})`] };
  }
  let hard = 0, chk = 0;
  const lines = [];
  for (const u of report) {
    for (const h of u.hits) {
      if (ok.has(h.id)) continue;
      if (h.tier === "hard") hard += h.found.length;
      else chk += h.found.length;
      for (const f of h.found) lines.push(`- ${h.id} (${h.tier}, ${h.what}): ${f}`);
    }
    chk += u.repeats.length;
    for (const rep of u.repeats) lines.push(`- repeats (check, a phrase used more than twice): ${rep}`);
  }
  return { hard, check: chk, lines };
}

/* ── Commands ──────────────────────────────────────────────────────────────── */

function cmdCards() {
  const h = tokens(house());
  console.log(`\nHouse brief: about ${h.toLocaleString("en-US")} tokens, sent with every card. Sizes below include each card's lessons.\n`);
  const short = (alias) => MODELS[alias].key.split("/").pop().replace("mistralai_", "").slice(0, 22);
  for (const [name, c] of Object.entries(CARDS)) {
    const t = tokens(systemFor(name));
    const big = c.big ? `, big jobs: ${short(c.big)}` : "";
    console.log(`  ${name.padEnd(12)} ${c.what.padEnd(38)} ${short(c.use).padEnd(23)} ${String(MODELS[c.use].ctx).padStart(6)}  ~${t}${big}`);
  }
  console.log(`\nRun one:  node glaze/scripts/local.mjs run email --task "..." --facts notes.txt\n`);
}

async function cmdRun() {
  const name = argv[1];
  if (!name || !CARDS[name]) die(`Which card? Run: node glaze/scripts/local.mjs cards`);
  const card = CARDS[name];
  const task = opt("task");
  if (!task) die(`Say what to write: --task "a follow-up email to ..."`);
  // Pick up whatever was merged since the last run, before any card is read. Only the
  // kit's own copy updates itself; a working checkout is left as it is.
  // A failed update never stops a draft: the kit on disk still works.
  if (FROM_SOURCE && !flag("no-update") && staleHours() >= 6) {
    try {
      const r = tryUpdate({ quiet: true });
      if (r.offline) console.log(`No connection: using the kit as of ${kitDate()}.`);
    } catch (e) {
      if (!(e instanceof Stop)) throw e;
      console.log(`The kit was not updated: ${e.message.split("\n")[0]}`);
    }
  }
  // --model takes a key from `lms ls`; a key in the table keeps its measured memory
  // size and thinking setting, any other key gets --ctx or 8K.
  let m = { ...MODELS[card.use] };
  if (opt("model")) m = { ...(Object.values(MODELS).find((x) => x.key === opt("model")) || { key: opt("model"), ctx: 8192 }) };
  if (opt("ctx")) m.ctx = Number(opt("ctx"));
  const chosenByHand = Boolean(opt("model") || opt("ctx"));

  const facts = [];
  for (const f of (opt("facts", "") || "").split(",").map((s) => s.trim()).filter(Boolean)) {
    if (!fs.existsSync(f)) die(`No facts file at ${f}`);
    facts.push(`From ${path.basename(f)}:\n${read(f)}`);
  }
  const slug = opt("client");
  if (slug && fs.existsSync(path.join(CLIENTS, `${slug}.md`))) facts.push(`Client file glaze/clients/${slug}.md:\n${clientFacts(slug, flag("voice"))}`);
  else if (slug && !flag("notes")) die(`No client file at glaze/clients/${slug}.md. Add --notes to use Claude's notes on ${slug}, or pass the facts with --facts.`);
  if (card.prices) facts.push(await menuPrices());

  // Claude's notes go in their own block, after FACTS, so the house rule "facts come
  // only from FACTS" still holds: the notes steer decisions, they do not supply copy.
  let notes = "";
  if (flag("notes")) {
    if (!slug) die("--notes needs --client <slug>: the notes are found by the client's name.");
    const n = clientNotes(slug);
    if (!n.length) console.log(`No notes from Claude on "${slug}" on this machine. Going on without them.`);
    else {
      notes =
        `\n\nINTERNAL NOTES (Kevin's working notes from his sessions with Claude, newest first. Follow the decisions in them: ` +
        `who to name, what not to say, what is settled. Never quote them, and put nothing in the draft that FACTS do not also say.)\n\n${n.join("\n\n")}`;
      console.log(`Claude's notes on ${slug}: ${n.length} file${n.length > 1 ? "s" : ""}, about ${tokens(notes).toLocaleString("en-US")} tokens.`);
    }
  }

  const system = systemFor(name);
  const user = `Today's date: ${today()}\n\nFACTS:\n${facts.length ? facts.join("\n\n") : "(none given: use placeholders for every fact)"}${notes}\n\nTASK:\n${task}`;
  const images = (opt("image", "") || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (images.length && !card.vision) die(`The ${name} card does not read images. Use: run review --image ...`);
  // A screenshot takes room too. The real count only comes back with the answer, so
  // each one is counted at a figure on the high side (review on PR #52).
  const IMAGE_TOKENS = 1500;
  const promptTokens = tokens(system) + tokens(user) + images.length * IMAGE_TOKENS;
  // The card's reserve is the answer length it wants on the 32K writer. An 8K model
  // asked for the same job gets a smaller ceiling rather than a refusal: 45% of its
  // memory still holds a full page of copy.
  const reserveFor = (mm) => Math.min(card.reserve, Math.floor(mm.ctx * 0.45));
  const fits = (mm) => mm.ctx - promptTokens >= reserveFor(mm);
  if (!fits(m) && card.big && !chosenByHand && fits(MODELS[card.big])) {
    const b = MODELS[card.big];
    console.log(`This job is about ${promptTokens.toLocaleString("en-US")} tokens, too big for ${m.key} at ${m.ctx}. Using ${b.key} at ${b.ctx}.`);
    m = { ...b };
  }
  if (!fits(m)) {
    const parts = [
      `brief+card+lessons ~${tokens(system)}`,
      ...facts.map((f) => `${f.split("\n")[0]} ~${tokens(f)}`),
      ...(notes ? [`Claude's notes ~${tokens(notes)}`] : []),
      ...(images.length ? [`${images.length} image${images.length === 1 ? "" : "s"} ~${images.length * IMAGE_TOKENS}`] : []),
      `task ~${tokens(task)}`,
    ];
    die(
      `Too much for ${m.key} at ${m.ctx} tokens: the request is about ${promptTokens} and the answer needs about ${reserveFor(m)}.\n` +
        `  ${parts.join("\n  ")}\nTrim the largest facts file, or split the job (one section of a letter at a time).`,
    );
  }
  const room = m.ctx - promptTokens;

  const userContent = images.length
    ? [
        { type: "text", text: user },
        ...images.map((p) => {
          if (!fs.existsSync(p)) die(`No image at ${p}`);
          const ext = path.extname(p).slice(1).toLowerCase().replace("jpg", "jpeg");
          return { type: "image_url", image_url: { url: `data:image/${ext};base64,${fs.readFileSync(p).toString("base64")}` } };
        }),
      ]
    : user;

  const id = await ensureModel(m.key, m.ctx);
  console.log(`Writing (${name} on ${m.key}, about ${promptTokens.toLocaleString("en-US")} tokens in)...`);
  const first = await chat(id, [{ role: "system", content: system }, { role: "user", content: userContent }], {
    temp: card.temp,
    maxTokens: Math.max(512, room - 256),
    reasoning: m.reasoning,
  });
  if (!first.text)
    die(
      first.finish === "length"
        ? `The model used all ${room} tokens of room thinking and wrote nothing. Split the job, or run it with --model ${MODELS.oss.key}.`
        : "The model returned nothing. Try again, or try --model with another model.",
    );

  const stem = `${today()}-${name}${slug ? "-" + slug : ""}-${task.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40).replace(/-+$/, "")}`;
  const outFile = opt("out") || path.join(OUT_ROOT, "drafts", `${stem}.md`);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, first.text + "\n");
  console.log(`  ${first.out} tokens in ${first.secs.toFixed(0)}s (${(first.out / first.secs).toFixed(0)}/s)${first.finish === "length" ? ", CUT OFF at the length limit" : ""}`);

  let final = first.text;
  if (card.prose) {
    const tally = (r) => (r.failed ? "DID NOT RUN, so this draft is unchecked" : `${r.hard} hard, ${r.check} to read`);
    let c = check(outFile, name);
    console.log(`  checker: ${tally(c)}`);
    // One rewrite pass when the draft trips a hard rule or carries a habit (three or
    // more check hits). A second only if hard hits survive the first: past that the
    // model is rewording, not fixing, and Kevin's read is the better use of time.
    for (let pass = 1; pass <= 2 && !flag("no-edit") && (c.hard > 0 || (pass === 1 && c.check >= 3)); pass++) {
      fs.writeFileSync(outFile.replace(/\.md$/, `.pass${pass - 1}.md`), final + "\n");
      const editSystem = systemFor("edit", name);
      // The rewrite is about as long as the draft. With the facts if they fit, since
      // they stop it inventing a replacement fact; without them if they do not.
      const need = Math.ceil(tokens(final) * 1.2) + 200;
      const withFacts = `DRAFT:\n${final}\n\nCHECKER:\n${c.lines.join("\n")}\n\nFACTS:\n${facts.join("\n\n") || "(none)"}`;
      const bare = `DRAFT:\n${final}\n\nCHECKER:\n${c.lines.join("\n")}`;
      const editUser = tokens(editSystem) + tokens(withFacts) + need <= m.ctx ? withFacts : bare;
      if (tokens(editSystem) + tokens(editUser) + need > m.ctx) {
        console.log("  rewrite pass skipped: the draft is too long for one pass on this model. Fix the hits by hand.");
        break;
      }
      console.log(`Rewriting, pass ${pass}${editUser === bare ? " (facts left out to fit)" : ""}...`);
      const ed = await chat(id, [{ role: "system", content: editSystem }, { role: "user", content: editUser }], {
        temp: CARDS.edit.temp,
        maxTokens: Math.max(512, m.ctx - tokens(editSystem) - tokens(editUser) - 256),
        reasoning: m.reasoning,
      });
      if (!ed.text) break;
      final = ed.text;
      fs.writeFileSync(outFile, final + "\n");
      c = check(outFile, name);
      console.log(`  checker after pass ${pass}: ${tally(c)}`);
    }
    if (c.failed) console.log(`   ${c.lines[0]}\n   Check it by hand: node glaze/scripts/local.mjs check "${outFile}"`);
    else if (c.lines.length) {
      console.log("  still flagged (read each in context and decide):");
      for (const l of c.lines.slice(0, 12)) console.log("   " + l);
      if (c.lines.length > 12) console.log(`    (+${c.lines.length - 12} more: node glaze/scripts/local.mjs check "${outFile}")`);
    }
  }

  const ph = (final.match(/\[PLACEHOLDER[^\]]*\]/g) || []).length;
  console.log(`\nDraft: ${outFile}`);
  if (ph) console.log(`Placeholders: ${ph}. Each one is a fact to get from the owner or Kevin.`);
  if (name === "code") console.log("Apply it by hand, build, and look at the page in a browser before you commit.\n");
  else if (name === "review") console.log("A model can see but not measure. Confirm each finding with audit.mjs and width-check.mjs.\n");
  else if (card.prose)
    console.log(
      "This is a draft. Read it aloud before it goes anywhere, and give client copy a Claude pass once you are back online.\n" +
        `If you fix it, save your version beside it as ${path.basename(outFile, ".md")}.final.md. Claude reads the pair later and turns what you changed into lessons.\n`,
    );
  else console.log("");
}

async function cmdPack() {
  const to = opt("to", OUT_ROOT);
  const w = (rel, text) => {
    const p = path.join(to, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text.replace(/\n/g, "\r\n"));
  };
  w("README.txt", read(path.join(KIT, "README.md")));
  w("00-house.txt", house());
  if (fs.existsSync(path.join(KIT, "lessons.md"))) w("lessons.txt", read(path.join(KIT, "lessons.md")));
  const sizes = [];
  for (const name of Object.keys(CARDS)) {
    w(path.join("cards", `${name}.txt`), cardText(name));
    const sys = systemFor(name);
    w(path.join("system-prompts", `${name}.txt`), sys);
    sizes.push(`  ${name.padEnd(12)} ~${tokens(sys)} tokens`);
  }
  // The launcher runs the kit's own copy, so `glazed run ...` works from any folder
  // and never depends on which branch a working checkout is on. Node is looked up on
  // PATH first, then where its installer puts it.
  w(
    "glazed.cmd",
    [
      "@echo off",
      "rem Glazed Web local kit. Runs the kit's own copy of the runner. Written by local.mjs pack.",
      "setlocal",
      'set "KITRUN=%~dp0source\\glaze\\scripts\\local.mjs"',
      'if not exist "%KITRUN%" (',
      "  echo The kit's own copy is missing from %~dp0source. With the internet on, ask Claude to set it up again.",
      "  exit /b 1",
      ")",
      'set "NODE=node"',
      'where node >nul 2>nul || set "NODE=%ProgramFiles%\\nodejs\\node.exe"',
      '"%NODE%" "%KITRUN%" %*',
      "",
    ].join("\n"),
  );
  w("prices.txt", await menuPrices());
  let n = 0;
  for (const f of fs.readdirSync(CLIENTS).filter((f) => f.endsWith(".md"))) {
    w(path.join("clients", f.replace(/\.md$/, ".txt")), read(path.join(CLIENTS, f)));
    n++;
  }
  for (const f of ["glaze.md", "glaze/standards.md", "glaze/writing-tells.md", "glaze/intake.md", "glaze/launch.md", "glaze/proposal.md", "glaze/launch-page.md", "glaze/brand.md"]) {
    w(path.join("reference", f.replace(/^glaze\//, "").replace(/\.md$/, ".txt")), read(path.join(REPO, f)));
  }
  fs.mkdirSync(path.join(to, "drafts"), { recursive: true });
  const from = FROM_SOURCE
    ? `the kit's own copy of the repo (latest change ${kitDate()}, ${gitIn(REPO, ["rev-parse", "--short", "HEAD"]).stdout.trim()})`
    : `the working copy at ${REPO}, which may hold rules that are not merged yet. To go back to the merged rules: glazed update`;
  w("PACKED.txt", `Packed on ${today()} from ${from}.\nThe kit refreshes itself when it is online. To refresh by hand: glazed update\n`);
  console.log(`\nPacked to ${to}`);
  console.log(`  system-prompts/  one per card, paste into LM Studio's System Prompt box:`);
  console.log(sizes.join("\n"));
  console.log(`  clients/ (${n}), reference/ (the full kit, for attaching), lessons.txt, prices.txt, drafts/, glazed.cmd\n`);
}

/* ── Keeping the kit current ───────────────────────────────────────────────── */

const gitIn = (cwd, args, timeout = 120000) => spawnSync("git", args, { cwd, encoding: "utf8", timeout, windowsHide: true });
const staleHours = () => (fs.existsSync(STAMP) ? (Date.now() - fs.statSync(STAMP).mtimeMs) / 3600000 : Infinity);
const kitDate = () => (fs.existsSync(path.join(SOURCE, ".git")) ? gitIn(SOURCE, ["log", "-1", "--format=%cs"]).stdout.trim() : "never");
/** Note a refresh try, after it happened. One that reached GitHub holds for six hours.
 *  One that did not holds for fifteen minutes, so a kit that started offline picks
 *  up the new rules soon after the connection is back (review on PR #52). */
function stamp(reached) {
  fs.mkdirSync(OUT_ROOT, { recursive: true });
  fs.writeFileSync(STAMP, `${new Date().toISOString()}${reached ? "" : " no connection"}\n`);
  if (!reached) {
    const t = new Date(Date.now() - (6 * 60 - 15) * 60000);
    fs.utimesSync(STAMP, t, t);
  }
}

/** Bring the kit's own copy up to the latest merged rules and re-pack. The copy is a
 *  shallow, sparse clone (glaze/ and lib/ only, about 3 MB with git), made on first
 *  use. main is preferred; a branch named with --branch is remembered and used, by
 *  hand only, while main does not have the kit yet (before its pull request merges).
 *  Never resets a copy someone has edited by hand. Returns { offline } or { updated }.
 *
 *  WHAT THIS RUNS. The launcher runs local.mjs from this copy, pack runs the copy's
 *  own code, and menuPrices evaluates lib/pricing.js: all of it code from main of
 *  hershock48/glazedweb, the same code every session works from, fetched over git
 *  from that one remote and nothing else. That trust is stated in the kit's README. */
function tryUpdate({ quiet = false } = {}) {
  const say = (s) => quiet || console.log(s);
  fs.mkdirSync(OUT_ROOT, { recursive: true });
  const t = quiet ? 15000 : 180000;
  const asked = opt("branch");
  // The name goes to git as an argument, so it has to read as a branch and nothing else.
  if (asked && !/^[A-Za-z0-9][\w./-]*$/.test(asked)) die(`"${asked}" is not a branch name.`);

  if (!fs.existsSync(path.join(SOURCE, ".git"))) {
    say(`Making the kit's own copy of the rules in ${SOURCE} ...`);
    const r = spawnSync("git", ["clone", "-q", "--depth", "1", "--filter=blob:none", "--sparse", "--branch", asked || "main", REMOTE, SOURCE], {
      encoding: "utf8",
      timeout: 180000,
      windowsHide: true,
    });
    // The files themselves come down during sparse-checkout, so that step can lose the
    // connection too. A copy that is not whole is removed, never left half made.
    const sc = r.status === 0 ? gitIn(SOURCE, ["sparse-checkout", "set", "glaze", "lib"]) : r;
    if (r.status !== 0 || sc.status !== 0) {
      fs.rmSync(SOURCE, { recursive: true, force: true });
      stamp(false);
      if (quiet) return { offline: true };
      die(`Could not copy the rules from GitHub. Is the internet on?\n${(sc.stderr || "").trim()}`);
    }
    stamp(true);
    if (!fs.existsSync(path.join(SOURCE, "glaze", "scripts", "local.mjs"))) {
      fs.rmSync(SOURCE, { recursive: true, force: true });
      die(`${asked || "main"} does not have the local kit yet. Merge its pull request first, or name the branch: update --branch <branch>`);
    }
    gitIn(SOURCE, ["config", "glazedkit.branch", asked || "main"]);
  } else {
    const dirty = gitIn(SOURCE, ["status", "--porcelain", "--untracked-files=no"]).stdout.trim();
    if (dirty)
      die(
        `Files in ${SOURCE} were changed by hand. That folder is the kit's copy and is replaced on every update.\n` +
          `Move the changes into the glazedweb repo, delete the folder, and run update again.\n${dirty}`,
      );
    // The refresh `run` does on its own takes main and nothing else, so code nobody
    // merged never runs unattended on Kevin's machine (review on PR #52). A branch
    // comes down only when someone runs update by hand.
    const remembered = gitIn(SOURCE, ["config", "glazedkit.branch"]).stdout.trim();
    const tries = asked ? [asked] : quiet ? ["main"] : [...new Set(["main", remembered].filter(Boolean))];
    let got = null;
    let reached = false;
    for (const b of tries) {
      const f = gitIn(SOURCE, ["fetch", "-q", "--depth", "1", "origin", b], t);
      if (f.status !== 0) continue;
      reached = true;
      // ls-tree reads only the tree, which a blob-less clone already has.
      if (gitIn(SOURCE, ["ls-tree", "--name-only", "FETCH_HEAD", "glaze/scripts/local.mjs"]).stdout.trim()) {
        got = b;
        break;
      }
    }
    stamp(reached);
    if (!got) {
      if (!reached) {
        if (quiet) return { offline: true };
        die(`Could not reach GitHub. The kit stays as of ${kitDate()}.`);
      }
      if (quiet) return { updated: false }; // main does not have the kit yet: stay as is
      die(`None of ${tries.join(", ")} has the local kit. Name the branch that does: update --branch <branch>`);
    }
    const old = gitIn(SOURCE, ["rev-parse", "HEAD"]).stdout.trim();
    const now = gitIn(SOURCE, ["rev-parse", "FETCH_HEAD"]).stdout.trim();
    gitIn(SOURCE, ["config", "glazedkit.branch", got]);
    if (old === now) {
      say(`The kit is current (${got}, latest change ${kitDate()}).`);
      return { updated: false, changed: [] };
    }
    // This copy holds no file contents until they are needed, so the reset downloads
    // the changed files. If the connection drops partway, go back to the commit that
    // is whole on disk and say so, never report a half-made update as done.
    if (gitIn(SOURCE, ["reset", "-q", "--hard", "FETCH_HEAD"]).status !== 0) {
      gitIn(SOURCE, ["reset", "-q", "--hard", old]);
      stamp(false);
      if (quiet) return { offline: true };
      die(`The connection dropped while the new files were coming down. The kit stays as of ${kitDate()}.`);
    }
    // Every file, not only glaze/ and lib/: the sparse copy also holds the top-level
    // files, glaze.md among them, and the first live update reported "0 files" when
    // glaze.md was the change.
    const changed = gitIn(SOURCE, ["diff", "--name-only", old, now]).stdout.trim().split("\n").filter(Boolean);
    const where = got === "main" ? "the latest merged work" : `branch ${got}, not merged yet`;
    console.log(`Updated the kit from GitHub (${where}): ${changed.length} file${changed.length === 1 ? "" : "s"} changed.`);
    if (!quiet) for (const c of changed.slice(0, 15)) console.log(`  ${c}`);
  }
  // Pack with the copy's own code, which may be newer than the code running now.
  const p = spawnSync(process.execPath, [path.join(SOURCE, "glaze", "scripts", "local.mjs"), "pack"], { encoding: "utf8", windowsHide: true });
  if (p.status !== 0) die(`The update worked but packing failed:\n${p.stderr || p.stdout}`);
  say(p.stdout.trim());
  return { updated: true };
}

/** Is this machine ready for a day with no internet? Everything here is checked while
 *  the connection is still up, because every gap it finds is a download. */
async function cmdDoctor() {
  const ok = (b) => (b ? "  ok   " : "  GAP  ");
  console.log("\nReady for a day with no internet?\n");

  const haveLms = fs.existsSync(LMS);
  console.log(`${ok(haveLms)}LM Studio command line tool${haveLms ? "" : ` (not at ${LMS})`}`);
  if (haveLms) {
    const ls = lms(["ls", "--json"]);
    let keys = [];
    try {
      keys = JSON.parse(ls.out.slice(ls.out.indexOf("["))).map((m) => m.modelKey);
    } catch {}
    for (const [alias, m] of Object.entries(MODELS)) {
      const has = keys.includes(m.key);
      console.log(`${ok(has)}model ${m.key} (${alias})${has ? "" : ": not downloaded"}`);
    }
  }
  console.log(`${ok(Number(process.versions.node.split(".")[0]) >= 20)}Node ${process.versions.node}`);

  const tmp = path.join(os.tmpdir(), `local-doctor-${process.pid}.txt`);
  fs.writeFileSync(tmp, "We bake every dozen fresh.\n");
  const t = spawnSync(process.execPath, [path.join(HERE, "tells.mjs"), "--text", tmp], { encoding: "utf8" });
  fs.rmSync(tmp, { force: true });
  console.log(`${ok(t.status === 0)}the writing checker (tells.mjs --text) runs`);

  const pw = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), ".cache"), "ms-playwright");
  const chromium = fs.existsSync(pw) && fs.readdirSync(pw).some((d) => d.startsWith("chromium"));
  console.log(`${ok(chromium)}a browser for the auditor and width check${chromium ? "" : " (none in ms-playwright)"}`);

  // Project folders beside this repo. A Next or Vite project with no node_modules
  // cannot build offline; plain HTML folders (pitches, demos) need nothing.
  const home = PROJECTS;
  const ready = [], stuck = [];
  const haveHome = fs.existsSync(home);
  if (!haveHome) console.log(`${ok(false)}no projects folder at ${home} (set GLAZED_PROJECTS to the folder that holds the site projects)`);
  for (const d of haveHome ? fs.readdirSync(home, { withFileTypes: true }) : []) {
    if (!d.isDirectory() || d.name.startsWith("_") || d.name.startsWith(".")) continue;
    const pj = path.join(home, d.name, "package.json");
    if (!fs.existsSync(pj)) continue;
    let deps = {};
    try {
      const j = JSON.parse(read(pj));
      deps = { ...j.dependencies, ...j.devDependencies };
    } catch {}
    if (!deps.next && !deps.vite && !deps.react) continue;
    (fs.existsSync(path.join(home, d.name, "node_modules")) ? ready : stuck).push(d.name);
  }
  if (haveHome) console.log(`${ok(!stuck.length)}${ready.length} site projects can build offline`);
  if (stuck.length) console.log(`         ${stuck.length} cannot until \`npm install\` runs in each while online: ${stuck.join(", ")}`);

  const packed = path.join(OUT_ROOT, "PACKED.txt");
  const age = fs.existsSync(packed) ? Math.floor((Date.now() - fs.statSync(packed).mtimeMs) / 86400000) : null;
  console.log(`${ok(age !== null && age <= 45)}the packed kit in ${OUT_ROOT}${age === null ? " has never been packed: glazed update" : `, packed ${age} days ago`}`);

  const haveGit = spawnSync("git", ["--version"], { encoding: "utf8", windowsHide: true }).status === 0;
  const copy = fs.existsSync(path.join(SOURCE, ".git"));
  const branch = copy ? gitIn(SOURCE, ["config", "glazedkit.branch"]).stdout.trim() : "";
  console.log(
    `${ok(haveGit && copy && branch === "main")}the kit's own copy of the rules` +
      (!haveGit ? ": git is missing, so the kit cannot refresh itself" : !copy ? ": not made yet (glazed update, while online)" : `, latest change ${kitDate()} on ${branch}`) +
      (copy && branch && branch !== "main" ? " (switches to main on its own once the kit's pull request merges)" : ""),
  );

  const lessons = fs.existsSync(path.join(KIT, "lessons.md")) ? (read(path.join(KIT, "lessons.md")).match(/^- \d{4}-\d{2}-\d{2} \[/gm) || []).length : 0;
  console.log(`  ok   ${lessons} lessons from real work go out with the jobs they belong to`);
  const drafts = path.join(OUT_ROOT, "drafts");
  const fixed = fs.existsSync(drafts) ? fs.readdirSync(drafts).filter((f) => f.endsWith(".final.md")) : [];
  console.log(
    `${fixed.length ? "  NOTE " : "  ok   "}${fixed.length ? `${fixed.length} draft${fixed.length > 1 ? "s" : ""} you fixed ${fixed.length > 1 ? "are" : "is"} waiting. Next time you work with Claude, say "learn from my drafts".` : "no fixed drafts waiting to be learned from"}`,
  );

  const shelf = fs.existsSync(path.join(REPO, "glaze", "offline.md"));
  console.log(`${ok(shelf)}the shelf (offline copies of Wikipedia, maps and docs)${shelf ? "" : ": built on branch claude/offline-shelf in September, never merged or filled; needs the 2 TB drive"}`);
  console.log("");
}

function cmdCheck() {
  const f = argv[1];
  if (!f || !fs.existsSync(f)) die("Which file? node glaze/scripts/local.mjs check <file>");
  // Same reading as the run: labels and the Missing facts list taken out first.
  const tmp = path.join(os.tmpdir(), `local-check-${process.pid}.txt`);
  fs.writeFileSync(tmp, forCheck(read(f)));
  const r = spawnSync(process.execPath, [path.join(HERE, "tells.mjs"), "--text", tmp, "--all"], { stdio: "inherit" });
  fs.rmSync(tmp, { force: true });
  process.exit(r.status ?? 0);
}

const cmd = argv[0];
try {
  if (cmd === "cards") cmdCards();
  else if (cmd === "run") await cmdRun();
  else if (cmd === "pack") await cmdPack();
  else if (cmd === "check") cmdCheck();
  else if (cmd === "doctor") await cmdDoctor();
  else if (cmd === "update") tryUpdate();
  else console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("*/")[0].replace(/^#!.*\n\/\*\*?/, "").replace(/^ \* ?/gm, ""));
} catch (e) {
  if (!(e instanceof Stop)) throw e;
  console.error(`\n${e.message}\n`);
  process.exitCode = 2;
}

#!/usr/bin/env node
/**
 * The chat window for the local kit: Kevin types in plain words, and the models on
 * this computer answer under the Glazed Web rules.
 *
 * Why it exists. Kevin, 2026-12-16, on running the kit from a terminal: "its faily
 * difficult for me to use. i perfer to type to the ai the way i talk w you in this
 * chat here", and on the ready-made apps: "i want what actually works and does what
 * we need it to. if that doesnt exist then we build it". The ready-made ones (goose,
 * Bionic, AnythingLLM, OpenCode) chat well, and none of them makes every draft go
 * through the house brief, the made-up-facts check and the writing checker. Here a
 * draft has no other way out: this file calls buildJob and writeJob in local.mjs,
 * the same path `run` and `practice` use.
 *
 * Usage:
 *   node glaze/scripts/local-chat.mjs             start it and open the window
 *   node glaze/scripts/local-chat.mjs --no-open   start it without a window (tests)
 *   node glaze/scripts/local-chat.mjs shortcut    put a Glazed Web icon on the desktop
 *   (or: glazed chat, glazed shortcut)
 *
 * How a message is handled: work out the client by matching (lib/chat-sort.mjs), ask
 * the model only whether this is a new piece, a change to the last draft or talk,
 * then write or answer. What Kevin typed in the conversation counts as given facts.
 * What the model typed never does.
 *
 * Nothing to install: Node, the kit, LM Studio, and Edge or Chrome for the window.
 * It listens on this computer only (127.0.0.1) and answers only its own page.
 * Chats are kept in <kit>/chats/, drafts in <kit>/drafts/ beside the ones from `run`.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { execFile, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  CARDS, CLIENTS, FROM_SOURCE, KIT, MODELS, OUT_ROOT, PRIVATE, Stop,
  buildJob, chat, clientFacts, ensureModel, kitDate, lmsList, lmsWait, menuPrices, read, staleHours, today, todayLine, tokens, writeJob,
} from "./local.mjs";
import { checkFacts } from "./lib/local-checks.mjs";
import { calendar, dayNotes } from "./lib/days.mjs";
import { addCards, appPage, leaveSettled, openLibrary, placeOf, readSheet, strayDose, strayPhones } from "./lib/books.mjs";
import { asksToSend, bareCode, buildIndex, findClients, fitHistory, ownWords, splitDraft, strangerTo, titleFrom } from "./lib/chat-sort.mjs";

const SELF = fileURLToPath(import.meta.url);
const PORT = Number(process.env.GLAZED_CHAT_PORT) || 4417;
const HOME = `http://127.0.0.1:${PORT}`;
// Pages from the books are served from their own address, so nothing in one can reach
// the chats: to a browser, another port is another website.
const SHELF = `http://127.0.0.1:${PORT + 1}`;
const PAGE = path.join(KIT, "chat");
const CHATS = path.join(OUT_ROOT, "chats");
const REMOVED = path.join(CHATS, "removed");
const DRAFTS = path.join(OUT_ROOT, "drafts");
const RULES = path.join(PRIVATE, "lessons.md");
const BOOKS = process.env.GLAZED_BOOKS || path.join(OUT_ROOT, "books");
const IDLE_MINUTES = Number(process.env.GLAZED_CHAT_IDLE) || 10;
const QWEN = MODELS.qwen;

/* ── What Kevin sees a kind of piece called ────────────────────────────────── */
const KINDS = {
  email: "Email or text",
  reply: "Reply to a business that came to us",
  letter: "Proposal letter",
  "site-copy": "Website copy",
  intake: "Questions for a new client",
  "client-file": "Client file",
  process: "Where a job stands",
  brand: "Colors and type",
  code: "Code",
};

/* ── Chats on disk ─────────────────────────────────────────────────────────── */

const okId = (id) => /^[0-9]{8}-[0-9a-f]{8}$/.test(id || "");
const chatFile = (id) => path.join(CHATS, `${id}.json`);
function loadChat(id) {
  if (!okId(id) || !fs.existsSync(chatFile(id))) throw new Stop("That chat is not here any more.");
  try {
    return JSON.parse(fs.readFileSync(chatFile(id), "utf8"));
  } catch {
    throw new Stop("That chat's file cannot be read, so it will not open.");
  }
}
function saveChat(c) {
  c.updated = new Date().toISOString();
  fs.mkdirSync(CHATS, { recursive: true });
  // Written whole, then swapped in, so a crash partway never leaves half a chat.
  const tmp = chatFile(c.id) + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(c, null, 1));
  // An antivirus scan can hold the old file for a moment.
  for (let n = 0; ; n++) {
    try {
      return fs.renameSync(tmp, chatFile(c.id));
    } catch (e) {
      if (n === 10) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    }
  }
}
const newChat = (mode) => ({ ...(mode === "ask" ? { mode } : {}), id: `${today().replace(/-/g, "")}-${randomBytes(4).toString("hex")}`, title: "", created: new Date().toISOString(), client: null, messages: [] });
function listChats(find = "") {
  if (!fs.existsSync(CHATS)) return [];
  const q = find.trim().toLowerCase();
  const out = [];
  for (const f of fs.readdirSync(CHATS)) {
    if (!f.endsWith(".json")) continue;
    try {
      const c = JSON.parse(fs.readFileSync(path.join(CHATS, f), "utf8"));
      if (q && !`${c.title} ${c.client || ""} ${c.messages.map((m) => m.text).join(" ")}`.toLowerCase().includes(q)) continue;
      out.push({ id: c.id, title: c.title || "New chat", ask: c.mode === "ask", updated: String(c.updated || c.created || "") });
    } catch {} // one file edited by hand should not hide every other chat
  }
  return out.sort((a, b) => b.updated.localeCompare(a.updated));
}

/* ── Clients ───────────────────────────────────────────────────────────────── */

const clientList = () =>
  buildIndex(
    fs.readdirSync(CLIENTS)
      .filter((f) => f.endsWith(".md") && !/^readme|-voice\.md$/i.test(f))
      .map((f) => ({ slug: f.slice(0, -3), text: read(path.join(CLIENTS, f)) })),
  );
const titleOf = (slug, index) => index.find((c) => c.slug === slug)?.title || slug;

/* ── Rules Kevin teaches in the window ─────────────────────────────────────── */

const ruleLines = () => (fs.existsSync(RULES) ? (read(RULES).split(/\n## Lessons\s*\n/)[1] || "").split("\n").filter((l) => l.startsWith("- ")) : []);
function writeRules(lines) {
  fs.mkdirSync(PRIVATE, { recursive: true });
  fs.writeFileSync(
    RULES + ".tmp",
    "# Rules Kevin taught in the chat window\n\nOne line each, the same format as glaze/local-ai/lessons.md. They go out with every\n" +
      'matching job on this computer. When Kevin tells Claude "learn from my drafts", Claude\nreads these too and moves the ones that hold for everyone into the repo.\n\n## Lessons\n\n' +
      lines.join("\n") + (lines.length ? "\n" : ""),
  );
  fs.renameSync(RULES + ".tmp", RULES); // whole or not at all, like the chats
}
const rules = () =>
  ruleLines().map((line) => {
    const m = line.match(/^- (\S+) \[([^\]]+)\] (.+)$/);
    return { line, on: m?.[2] || "", text: m?.[3] || line };
  });

/* ── Answering one message ─────────────────────────────────────────────────── */

/** Each message as the model should see it. A draft is cut short: the sorter and the
 *  talker need to know it exists and how it starts, and the whole of it is costly. */
function asMessages(list, draftChars = 1500) {
  const out = [];
  for (const m of list) {
    if (m.role === "note") continue;
    const role = m.role === "you" ? "user" : "assistant";
    const t = m.yours || m.text;
    let content = t;
    if (m.role === "draft") content = `[The draft you wrote${m.yours ? ", with Kevin's own changes in it. What it says is true" : ""}: ${KINDS[m.card]}]\n${t.length > draftChars ? t.slice(0, draftChars) + " [...]" : t}`;
    if (m.files?.length) content += `\n[He attached: ${m.files.map((f) => f.name).join(", ")}]`;
    if (out.length && out.at(-1).role === role) out.at(-1).content += `\n\n${content}`;
    else out.push({ role, content });
  }
  return out;
}

async function sortMessage(c, last, id, signal) {
  const system = `${read(path.join(PAGE, "route.md")).trim()}\n${Object.keys(KINDS).map((k) => `- "${k}": ${CARDS[k].what}`).join("\n")}`;
  const before = c.messages.slice(0, c.messages.indexOf(last));
  const { kept } = fitHistory(asMessages(before, 400), 2500, tokens);
  const said = kept.map((m) => `${m.role === "user" ? "Kevin" : "Helper"}: ${m.content}`).join("\n\n");
  const names = (last.files || []).map((f) => f.name).join(", ");
  const r = await chat(
    id,
    [
      { role: "system", content: system },
      { role: "user", content: `CONVERSATION:\n${said || "(this is the first message)"}\n\nLAST MESSAGE FROM KEVIN:\n${last.text.slice(0, 4000)}${names ? `\n[He attached: ${names}]` : ""}` },
    ],
    {
      temp: 0,
      maxTokens: 120,
      reasoning: QWEN.reasoning,
      signal,
      schema: {
        type: "object",
        properties: {
          want: { type: "string", enum: before.some((m) => m.role === "draft") ? ["write", "change", "talk", "other"] : ["write", "talk", "other"] },
          piece: { type: "string", enum: [...Object.keys(KINDS), "none"] },
        },
        required: ["want", "piece"],
        additionalProperties: false,
      },
    },
  );
  try {
    const j = JSON.parse(r.text);
    return { want: j.want, piece: KINDS[j.piece] ? j.piece : null };
  } catch {
    return { want: "talk", piece: null };
  }
}

/** The draft he last put in his own words. Saving it says every line of it is right. */
const hisDraft = (c) => c.messages.findLast((m) => m.role === "draft" && m.yours);
/** His day words, in what he typed and in his own version of a draft, each counted
 *  from the day it was written. */
const hisDays = (c) => [...new Set(c.messages.map((m) => ({ ...m, text: m.role === "you" ? m.text : m.yours })).filter((m) => m.text).map((m) => dayNotes(m.text, new Date(m.when || Date.now()))).filter(Boolean))].join("\n");

/** Everything Kevin typed or attached. His words are facts. The models' words are
 *  not, and are left out here on purpose. */
function whatHeSaid(c, last) {
  const his = c.messages.filter((m) => m.role === "you");
  const said = his.filter((m) => m !== last && m.text).map((m) => `- ${m.text.replace(/\n+/g, "\n  ")}`);
  const parts = said.length ? [`What Kevin said earlier in this conversation:\n${said.join("\n")}`] : [];
  for (const m of his) for (const f of m.files || []) if (f.text) parts.push(`From the file ${f.name}:\n${f.text}`);
  // Left out, "shorter" after his own edit took the price he had typed back out
  // (2026-12-16).
  const own = hisDraft(c);
  if (own) parts.push(`A draft Kevin corrected himself. Everything it says is true:\n${own.yours}`);
  return parts.join("\n\n");
}

/** Work through one message. `put` sends an event to the window. */
async function answer(c, { forced, signal, put }) {
  const index = clientList();
  const last = c.messages.findLast((m) => m.role === "you");
  const status = (text) => put({ status: text });
  if (c.mode === "ask" || (!forced && !STUDIO.test(last.text) && sheet().some((s) => s.when.test(last.text)))) return lookUp(c, last, { put, signal });
  const progress = (step, n) =>
    status(
      {
        server: "Starting LM Studio",
        loading: "Waking up the writer. This takes about 20 seconds",
        writing: "Writing",
        checking: "Checking the facts and the writing",
        fixing: `The checks found ${n} thing${n === 1 ? "" : "s"}. Fixing`,
      }[step],
    );

  // A picture has one job: the review card, the only one that can look.
  const pictures = (last.files || []).filter((f) => f.image).map((f) => path.join(CHATS, "files", f.image));
  if (pictures.length) {
    const job = await buildJob({ name: "review", task: last.text || "Say what is wrong with this screen, worst first.", images: pictures, say() {} });
    const w = await writeJob(job, { outFile: draftPath("review", null, last.text), say() {}, progress, onText: (text) => put({ text }), signal });
    return { role: "talk", text: w.final };
  }

  // The client: the one Kevin picked, else the one this message names, else the one
  // the chat is already about. A first name alone never moves a chat to another client.
  let slug = forced && "client" in forced ? forced.client : null;
  let unsure = null;
  let named = null; // a client this message named in passing, in a lot of words
  if (!(forced && "client" in forced)) {
    const { own, pasted } = ownWords(last.text);
    const f = findClients(own, index);
    const inPaste = !f.sure && !f.maybe && pasted ? findClients(pasted, index) : {};
    if (f.sure && !(f.who && c.client)) slug = f.sure;
    else if (c.client) slug = c.client;
    else if (f.maybe) unsure = f;
    else if (inPaste.sure || inPaste.maybe) unsure = { maybe: inPaste.maybe || [inPaste.sure], named: true };
    if (slug && slug !== c.client && own.split(/\s+/).length >= 25) named = slug;
    // Named, and still maybe not who it is for.
    const to = slug && slug !== c.client && !f.who && strangerTo(own, index.find((x) => x.slug === slug));
    if (to) {
      unsure = { maybe: [slug], to };
      slug = null;
    }
  }

  const prev = c.messages.findLast((m) => m.role === "draft");
  // Another kind or another client for the same draft: the same request, from the top.
  // Only when nothing was asked since: "Write it with blanks" in a chat that already
  // has a draft is about the new request, not that one.
  const redo = Boolean(forced?.card && prev && c.messages.indexOf(prev) > c.messages.indexOf(last));
  let want = forced?.card ? { want: "write", piece: forced.card } : prev && asksToSend(last.text) ? { want: "talk", piece: null } : null;
  if (!want) {
    const id = await ensureModel(QWEN.key, QWEN.ctx, progress);
    status("Reading");
    want = await sortMessage(c, last, id, signal);
  }
  if (want.want === "change" && !prev) want = { want: "talk", piece: null };
  if (want.want === "other") return lookUp(c, last, { put, signal });
  const card = want.want === "change" ? prev.card : want.piece || "email";

  // A reply goes to a business that came to us, and most of those are new. A client named
  // somewhere in a long message is as likely the one they liked as the one who wrote.
  if (card === "reply" && named && slug === named) {
    unsure = { maybe: [named], to: true };
    slug = null;
  }
  if (want.want === "write" && unsure) {
    return {
      role: "ask",
      text: unsure.maybe.length === 1
        ? `${titleOf(unsure.maybe[0], index)} is named in ${unsure.to ? "that" : "what you pasted"}. Is this going to them, or to someone else? If it is someone else, I will leave their file closed.`
        : `${unsure.who ? `${unsure.who} is in more than one client's file` : "That could be more than one client"}. Which one is this for?`,
      choices: [...unsure.maybe.map((s) => ({ client: s, label: titleOf(s, index) })), { client: null, label: unsure.maybe.length === 1 ? "Someone else" : "None of these" }],
    };
  }
  // A proposal letter is made of what we found. Asked for one with nothing to go on,
  // the model borrowed a finding from the card's own example and told a diner that
  // its website link was broken (2026-12-16). So it asks once, then does as told.
  const justAsked = c.messages[c.messages.indexOf(last) - 1]?.choices?.some((x) => x.go === "letter");
  if (want.want === "write" && card === "letter" && !slug && !forced?.card && !justAsked && !last.files?.length && last.text.split(/\s+/).length <= 16) {
    return {
      role: "ask",
      text: "A proposal letter is built on what we found, and I have nothing on this business yet. Type what you know: the owner's name, what is wrong with how customers find them online and when you checked, the price, and the demo address if there is one. Or I can write it with blanks for you to fill in.",
      choices: [{ go: "letter", label: "Write it with blanks" }],
    };
  }
  // A change stays with the draft's client. "Add a line about the gathering on Friday"
  // is a sentence, and swapping the file would put another business's prices in FACTS.
  if (want.want === "change" && !forced) slug = prev.client;
  // A question about a named client may look in its file either way. Only Kevin reads it.
  if (want.want === "talk" && !slug && unsure?.maybe.length === 1) slug = unsure.maybe[0];
  else if (slug) c.client = slug;
  if (want.want === "talk") return talk(c, last, { slug, index, put, progress, signal });

  const changing = want.want === "change";
  const asked = redo || changing ? [...prev.asked, ...(changing ? [last.text] : [])] : [last.text];
  status(changing ? "Changing the draft" : `${KINDS[card]}${slug ? ` for ${titleOf(slug, index)}` : ""}`);
  const job = await buildJob({
    name: card,
    task: (redo && prev.card !== card ? `Kevin wants this as: ${KINDS[card]}. Where his words name another kind of piece, this choice wins.\n\n` : "") + (changing
      ? `Kevin read the draft above and said:\n"${last.text}"\n\nWrite the whole piece again with that done. Where he gives a fact, use it and drop the placeholder it answers. Leave everything he did not mention as it is. Give only the piece, then "Missing facts".`
      : asked.length > 1
        ? `${asked[0]}\n\nKevin has since said:\n${asked.slice(1).map((t) => `- ${t}`).join("\n")}`
        : asked[0] || "Use the attached file."),
    factsText: whatHeSaid(c, last),
    slug,
    days: hisDays(c),
    context: changing && prev === hisDraft(c) ? "THE DRAFT KEVIN READ is the one above that he corrected himself. Change that one, and keep the facts he put in it." : changing ? `THE DRAFT KEVIN READ (change this one. A fact in it that FACTS and Kevin's words do not give is not a fact.)\n\n${prev.yours || prev.text}` : "",
    useSamples: !changing,
    say() {},
  });
  const outFile = draftPath(card, slug, asked[0]);
  // Stopped or cut off once the draft is written, the draft is still his. It comes back
  // as one, marked as not checked.
  let raw = "";
  let written = false;
  const w = await writeJob(job, {
    outFile,
    say() {},
    progress: (step, n) => {
      if (step === "checking") written = true;
      progress(step, n);
    },
    onText: (t) => {
      raw = t;
      put({ text: splitDraft(t).body });
    },
    signal,
  }).catch((e) => {
    if (!written || !raw) throw e;
    if (!signal.aborted) console.error(e);
    // The file holds the newest pass that finished; `raw` is only ever the first.
    const newest = fs.existsSync(outFile) ? read(outFile).trim() : raw;
    return { final: newest, first: {}, c: { failed: true }, fc: null, claims: null };
  });
  const { body: text, missing } = splitDraft(w.final);
  // Blanks it left but did not list are still things Kevin has to supply.
  if (!missing.length) missing.push(...new Set([...text.matchAll(/\[PLACEHOLDER:\s*([^\]]+)\]/g)].map((m) => m[1].trim())));
  return {
    role: "draft",
    text: card === "code" ? bareCode(text) : text,
    card,
    client: slug,
    asked,
    file: path.basename(outFile),
    missing,
    checked: Boolean(w.fc),
    notGiven: (w.fc?.hard || []).map((h) => ({ what: h.kind, shown: h.shown })),
    claims: w.claims, // null: that check did not run
    toRead: (w.fc?.read || []).map((h) => h.shown),
    tells: w.c ? (w.c.failed ? null : w.c.lines.filter((l) => !/placeholder/i.test(l)).map((l) => l.replace(/^- /, "").replace(/^[\w-]+ \((?:\w+, )?(.+?)\): /, "$1 "))) : [],
    cut: w.first.finish === "length",
  };
}

function draftPath(card, slug, text) {
  const words = (text || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40).replace(/^-+|-+$/g, "") || "draft";
  const stem = `${today()}-${card}${slug ? `-${slug}` : ""}-${words}`;
  for (let n = 1; ; n++) {
    const p = path.join(DRAFTS, `${stem}${n > 1 ? `-${n}` : ""}.md`);
    if (!fs.existsSync(p)) return p;
  }
}

/** An ordinary answer. Figures in it that are in nothing Kevin gave it are listed
 *  under it, since a small model says a wrong number as easily as a right one. */
async function talk(c, last, { slug, index, put, progress, signal }) {
  const system = read(path.join(PAGE, "talk.md")).trim();
  const taught = rules().map((r) => `- ${r.text}`).join("\n");
  const days = hisDays(c);
  const onFile = [
    todayLine(),
    days,
    `Clients with a file: ${index.map((x) => x.title).join(", ")}.`,
    await menuPrices(),
    taught && `Rules Kevin taught you:\n${taught}`,
    slug && `Client file, ${titleOf(slug, index)}:\n${clientFacts(slug, false)}`,
    ...c.messages.flatMap((x) => (x.files || []).filter((f) => f.text).map((f) => `The file ${f.name} that Kevin attached:\n${f.text}`)),
  ].filter(Boolean).join("\n\n");
  const RESERVE = 1400;
  const full = `${system}\n\nWHAT YOU HAVE ON FILE:\n\n${onFile}\n\nThe calendar, for any question about a day or a date. It is correct:\n${calendar(new Date())}`;
  const need = tokens(full) + tokens(last.text) + RESERVE;
  // A long client file or attachment goes to the model with more room. The 600 is for
  // a little of the conversation before it.
  const m = need + 600 > QWEN.ctx ? MODELS.oss : QWEN;
  if (need > m.ctx) throw new Stop("That is more than the models here can hold at once. Attach a shorter file, or paste only the part you are asking about.");
  const id = await ensureModel(m.key, m.ctx, progress);
  put({ status: "Thinking" });
  const { kept, dropped } = fitHistory(asMessages(c.messages), m.ctx - tokens(full) - RESERVE, tokens);
  const r = await chat(id, [{ role: "system", content: full }, ...(kept.length ? kept : [{ role: "user", content: last.text }])], {
    temp: 0.4,
    maxTokens: RESERVE,
    reasoning: m.reasoning,
    onText: (text) => put({ text }),
    signal,
  });
  if (!r.text) throw new Stop("The model came back with nothing. Send it again.");
  const given = `${onFile}\n\n${c.messages.map((x) => (x.role === "you" ? x.text : x.yours || "")).join("\n")}`;
  const fc = checkFacts(r.text, given, "");
  return { role: "talk", text: r.text, notGiven: fc.hard.map((h) => ({ what: h.kind, shown: h.shown })), dropped, cut: r.finish === "length" };
}

/* ── Anything else: look it up in the books, then answer ───────────────────── */

let library = null;
/** Opened once, and again when a book has been added or taken away. */
function books() {
  const now = fs.existsSync(BOOKS) ? fs.readdirSync(BOOKS).filter((f) => f.endsWith(".db")).sort().join() : "";
  if (library?.was === now) return library;
  library?.close();
  return (library = { ...openLibrary(BOOKS), was: now });
}
const STEPS_COVER = "Go by the steps above. They cover this.";
// Words that make it a piece of work, so "write a page about generator repair" is not an
// emergency. Anything else that matches a card goes to the card, whichever button he used.
// A loose word is not enough: "my client collapsed" and "how much longer until the
// ambulance" are no writing job.
const STUDIO = /\b(?:write|draft|rewrite|proposal|headline|invoice|web ?site|home ?page|web ?page)\b|\b(?:an?|the|this|that|my|our|his|her|their|short|reply) (?:email|letter|quote|copy)\b|\b(?:email|letter|page|copy|post|quote) (?:to|for|about)\b|\b(?:blog|facebook|instagram|social) post|\b(?:make|section|paragraph|sentence|version)\b.{0,40}\b(?:shorter|longer)\b/i;
const sheet = () => readSheet(read(path.join(PAGE, "emergencies.md")));
// A question that follows an emergency is still about it, so the model sees the steps.
const stepsSeen = (first) => (first.length ? `STEPS ALREADY SHOWN:\n${first.map((f) => `${f.title}\n${f.text}`).join("\n\n")}\n\n` : "");
const pageLink = (p) => `${SHELF}/${p.book}/${p.ns}/${p.url.split("/").map(encodeURIComponent).join("/")}${p.page ? `#page=${p.page}` : placeOf(p) ? `#:~:text=${encodeURIComponent(placeOf(p)).replace(/-/g, "%2D")}` : ""}`;

/** A question that is not studio work. Three short jobs for the model: what to search
 *  for, which pages help, and the answer. The steps in the emergency sheet go on screen
 *  first, as written, with no model in the way: a small model asked about a deep saw cut
 *  gave good advice and never mentioned a tourniquet (2026-12-16). */
async function lookUp(c, last, { put, signal }) {
  const asked = [c.messages.filter((m) => m.role === "you").at(-2)?.text, last.text].filter(Boolean);
  const SHEET = sheet();
  const settled = [], first = [];
  const showSteps = (some) => {
    const had = first.map((f) => f.title).join();
    const now = addCards(SHEET.filter((s) => first.some((f) => f.title === s.title)).sort((a, b) => first.findIndex((f) => f.title === a.title) - first.findIndex((f) => f.title === b.title)), some);
    first.splice(0, first.length, ...now.map(({ title, text, source }) => ({ title, text, source })));
    settled.splice(0, settled.length, ...now.map((s) => s.settled));
    if (first.map((f) => f.title).join() !== had) put({ first });
  };
  // "Just curious" quiets the word patterns. The model still looks for a real danger.
  if (!/^\W*just curious\b/i.test(last.text)) showSteps(SHEET.filter((s) => s.when.test(last.text)));
  const progress = (step) => put({ status: { server: "Starting LM Studio", loading: "Waking up the AI. This takes about 20 seconds" }[step] });
  try {
    const id = await ensureModel(QWEN.key, QWEN.ctx, progress);
    const pictures = (last.files || []).filter((f) => f.image).map((f) => ({ type: "image_url", image_url: { url: `data:image/${path.extname(f.image).slice(1).replace("jpg", "jpeg")};base64,${fs.readFileSync(path.join(CHATS, "files", f.image)).toString("base64")}` } }));
    const withPictures = (text) => (pictures.length ? [{ type: "text", text }, ...pictures] : text);
    const picTokens = pictures.length * 1500;
    const said = fitHistory(asMessages(c.messages.slice(0, c.messages.indexOf(last)), 600), 1200, tokens);
    const before = c.messages.slice(0, c.messages.indexOf(last)).filter((m) => m.first).at(-1)?.first || [];
    const talk = said.kept.map((m) => `${m.role === "user" ? "Kevin" : "You"}: ${m.content}`).join("\n\n");
    const question = `${talk ? `THE CONVERSATION SO FAR:\n${talk}\n\n` : ""}KEVIN'S QUESTION:\n${last.text.slice(0, 6000) || "What is this, and what should I do about it?"}`;
    const quick = async (system, user, schema) => {
      const r = await chat(id, [{ role: "system", content: system }, { role: "user", content: user }], { temp: 0, maxTokens: 200, reasoning: QWEN.reasoning, signal, schema });
      try {
        return JSON.parse(r.text);
      } catch {
        return null;
      }
    };
    const list = (items, max) => ({ type: "array", items, maxItems: max });
    const obj = (properties) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });

    let pages = [];
    const lib = books();
    put({ status: lib.books.length ? "Looking in the books" : "Thinking" });
    // The second net. The patterns in the sheet missed "touched a wire and hes on the
    // ground", and the model's own advice was to push him off it with a stick.
    const s = await quick(read(path.join(PAGE, "look.md")).trim().replace("{{cards}}", () => SHEET.map((x) => `- ${x.title}: ${x.about}`).join("\n")), withPictures(`${stepsSeen(before)}${question}`), obj({ searches: list({ type: "string" }, 4), danger: { type: "string", maxLength: 120 }, cards: list({ type: "string", enum: SHEET.map((x) => x.title) }, 2), ...(before.length ? { still: { type: "boolean" } } : {}) }));
    // It once named the danger, "severe hypothermia", and picked no card for it.
    if (s && !/^none\b/i.test(s.danger)) {
      const more = [...SHEET.filter((x) => s.cards.includes(x.title)), ...SHEET.filter((x) => x.when.test(s.danger))];
      // Someone choking and awake must not get CPR. The choking cards say when to start it,
      // so the AI does not add the other card to them. His own words still can.
      const chokes = [...first, ...more].some((x) => /^Choking/.test(x.title));
      showSteps(more.filter((x) => !(chokes && /not breathing$/i.test(x.title))));
    }
    if (lib.books.length) {
      // His own words are searched every time, beside the AI's. With only the AI's, "sump pump
      // quit" was never looked up as "sump pump", and when it wrote no searches at all nothing
      // was looked up: it then said from memory that the Tigers never won a World Series
      // (2026-12-19). The first lines of a long message carry the question. His words go
      // first: the search counts the first way of asking double.
      const hits = lib.search([last.text.slice(0, 240), ...(s?.searches || []).slice(0, 4), ...(s ? [] : asked.slice(0, -1))], 24);
      if (hits.length) {
        const pick = await quick(
          "You get a question and a numbered list of pages found in reference books. Give the numbers of the pages that would help answer it, the most useful first, 5 at most. Leave out a page that only shares a word with the question. An empty list is right when none of them help.",
          `${question.slice(0, 4000)}\n\nPAGES FOUND:\n${hits.map((h, i) => `${i + 1}. ${h.bookTitle}: ${h.title}${h.said ? ` (the book's name for "${h.said}")` : ""}${h.head ? `, ${h.head}` : ""}. ${h.peek}`).join("\n")}`,
          obj({ use: list({ type: "integer" }, 5) }),
        );
        pages = pick ? [...new Set(pick.use)].map((n) => hits[n - 1]).filter(Boolean) : hits.slice(0, 4);
      }
    }
    // The cards from earlier in this chat bind a follow-up too. "Where do I put it?" has
    // no word in it that a pattern could catch.
    // Once he has moved on, they let go: a burn card was taking every line with oil or
    // cream in it out of a recipe.
    const after = s?.still === false ? [] : before;
    const earlier = SHEET.filter((x) => after.some((f) => f.title === x.title) && !first.some((f) => f.title === x.title));
    const bound = [...settled, ...earlier.map((x) => x.settled)];
    const RESERVE = 1300;
    const system = `${read(path.join(PAGE, "ask.md")).trim()}\n\n${todayLine()}`;
    let room = QWEN.ctx - RESERVE - tokens(system) - tokens(question) - picTokens - 350;
    if (room < 0) throw new Stop("That is more than it can hold at once. Ask about a shorter piece of it.");
    const shown = stepsSeen(first.length ? first : after);
    room -= tokens(shown);
    const used = [];
    for (const p of pages) if (tokens(p.body) + 40 < room) {
      used.push(p);
      room -= tokens(p.body) + 40;
    }
    // Room left over goes to reading on: a guide is worth more whole than started.
    for (let i = 0; i < used.length && i < 2; i++)
      for (let n = lib.next(used[i]), more = 0; n && more < 3 && tokens(n.body) + 20 < room - 400; n = lib.next(n), more++) {
        if (used.some((u) => u.id === n.id && u.book === n.book)) break;
        used[i] = { ...used[i], body: `${used[i].body}\n${n.head ? `${n.head}: ` : ""}${n.body}` };
        room -= tokens(n.body) + 20;
      }
    const files = (last.files || []).filter((f) => f.text).map((f) => `THE FILE ${f.name}:\n${f.text}`).join("\n\n");
    if (files && tokens(files) > room) throw new Stop("That file is too long for one question. Paste the part you are asking about.");
    put({ status: used.length ? `Reading ${used.length} page${used.length === 1 ? "" : "s"}` : "Thinking" });
    const dated = Object.fromEntries(lib.books.map((b) => [b.key, b.date]));
    const pagesText = used.map((p, i) => `[${i + 1}] ${p.bookTitle}${/^\d{4}-\d\d/.test(dated[p.book] || "") ? ` (copied ${dated[p.book].slice(0, 7)})` : ""}, "${p.title}"${p.head ? `, ${p.head}` : ""}${p.page ? `, page ${p.page}` : ""}${p.scan ? " (SCANNED)" : ""}${p.british ? " (BRITISH)" : ""}:\n${p.body}`).join("\n\n");
    // Left to itself it said "the books do not cover this" with the right pages in front of
    // it: brake pads for a grinding Honda, the season list for the Tigers' last title.
    const lean = used.length ? "\n\nThe PAGES were picked because they look like they help with this. Read them before you decide. Build the answer on what they say, with their numbers, and add from memory only what they leave out. If they truly say nothing that helps, say so as you were told." : "";
    const r = await chat(
      id,
      [{ role: "system", content: system }, { role: "user", content: withPictures(`${shown}PAGES:\n${pagesText || "(none found)"}\n\n${files ? `${files}\n\n` : ""}${question}${lean}`) }],
      // No chance in it: at 0.3 one answer in five had the watch trick pointing north.
      { temp: 0, maxTokens: RESERVE, reasoning: QWEN.reasoning, onText: (text) => put({ text: leaveSettled(bound.length ? text.slice(0, text.lastIndexOf("\n") + 1) : text, bound) }), signal },
    );
    if (!r.text) throw new Stop("It came back with nothing. Ask it again.");
    // Only a page it points to is listed as a source, and a number for a page that was
    // never there is taken out.
    // It spoke on something an earlier card settles: the card goes back on screen.
    showSteps(earlier.filter((x) => leaveSettled(r.text, [x.settled]) !== leaveSettled(r.text, [/(?!)/])));
    // It once marked a line it took from its own rules "[System Instruction]", as if that were a page.
    let text = leaveSettled(r.text, bound).replace(/\s?\[system instructions?\]/gi, "").replace(/\[(?:from )?memory\]/gi, "(from memory)").replace(/\s?\[(\d+)\]/g, (m, n) => (used[n - 1] ? m : ""));
    // Every line of it was on something the steps settle.
    const bare = !text.replace(/The books here do not cover this, so this is from memory[.:]?/g, "").trim();
    if (bare) text = STEPS_COVER;
    // It opened three answers in a row by saying the books do not cover it and taking that
    // back in the next breath ("Wait, page [1] does cover it."), on a child's dose. Both go.
    text = text.replace(/^\s*The books here do not cover this, so this is from memory\.\s*Wait, page \[\d+\] does cover it\.\s*/, "");
    if (/\[\d+\]/.test(text)) text = text.replace(/The books here do not cover this, so this is from memory\./, "The books cover only part of this. A step with no number is from memory.");
    const cited = [...new Set([...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
    const fc = checkFacts(text.replace(/\[\d+\]/g, ""), `${shown}\n${pagesText}\n${files}\n${asked.join("\n")}\n911`, "");
    const stray = strayDose(text, pagesText);
    // A number may come from a page, the steps, his files, or anything said in this chat
    // before now, his words or an answer that passed this same check. The whole emergency
    // sheet counts too: its numbers were read against their sources, card shown or not.
    // So does the short list of national lines in its own instructions.
    const heard = c.messages.slice(0, c.messages.indexOf(last) + 1).filter((m) => m.role === "you" || !m.phone).map((m) => m.text || "").join("\n");
    const phones = strayPhones(text, `${shown}\n${pagesText}\n${files}\n${heard}\n${read(path.join(PAGE, "emergencies.md"))}\n${system}`);
    return {
      role: "talk",
      looked: true,
      text,
      ...(first.length ? { first } : {}),
      sources: cited.map((n) => ({ n, book: used[n - 1].bookTitle, title: used[n - 1].title, head: used[n - 1].head, page: used[n - 1].page, link: pageLink(used[n - 1]), ...(used[n - 1].scan ? { scan: true } : {}) })),
      // It read pages on a kitchen GFCI tripping in the rain, judged them to be about outdoor
      // ones, and answered from memory. He can still open them and judge for himself.
      near: cited.length || bare ? [] : used.slice(0, 3).map((p) => ({ book: p.bookTitle, title: p.title, head: p.head, page: p.page, link: pageLink(p), ...(p.scan ? { scan: true } : {}) })),
      noBooks: !lib.books.length,
      // A phone number has its own bar below, so it is not listed here as well.
      memory: fc.hard.filter((h) => h.kind !== "phone number").map((h) => h.shown),
      // Told never to give a dose without a page, it gave one for amoxicillin anyway.
      dose: stray.length ? stray : false,
      // Told never to guess a phone number, it gave one for the power company anyway.
      phone: phones.length ? phones : false,
      dropped: said.dropped,
      cut: r.finish === "length",
    };
  } catch (e) {
    // Whatever went wrong with the model, the steps stay on screen.
    if (!first.length) throw e;
    if (!signal.aborted && !(e instanceof Stop)) console.error(e);
    return { role: "talk", looked: true, first, text: signal.aborted ? "Stopped." : `The AI could not answer (${e.message}). The steps above do not need it.`, sources: [], memory: [] };
  }
}

/* ── The server ────────────────────────────────────────────────────────────── */

let busy = null; // the message being worked on: one model, one job at a time
let used = false; // whether this window has put a model on the graphics card
let lastSeen = Date.now();

const bodyOf = (req, max = 30e6) =>
  new Promise((resolve, reject) => {
    const parts = [];
    let n = 0;
    req.on("data", (d) => {
      n += d.length;
      if (n <= max) parts.push(d);
    });
    req.on("end", () => {
      if (n > max) return reject(new Stop("That is too large to attach."));
      try {
        resolve((parts.length && JSON.parse(Buffer.concat(parts).toString("utf8"))) || {});
      } catch {
        reject(new Stop("That request could not be read."));
      }
    });
    req.on("error", reject);
  });

/** Text files come as text. A picture is saved beside the chats, because the review
 *  card reads pictures from disk. */
function takeFiles(list) {
  return (Array.isArray(list) ? list : []).slice(0, 6).map((f) => {
    const name = path.basename(String(f.name || "file")).slice(0, 120);
    const pic = typeof f.image === "string" && f.image.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!pic) return { name, text: String(f.text || "").replace(/\r\n/g, "\n") };
    const file = `${randomBytes(8).toString("hex")}.${pic[1] === "jpeg" ? "jpg" : pic[1]}`;
    fs.mkdirSync(path.join(CHATS, "files"), { recursive: true });
    fs.writeFileSync(path.join(CHATS, "files", file), Buffer.from(pic[2], "base64"));
    return { name, image: file };
  });
}

/** The chat being answered is ahead of its file, so a change to it goes to that copy. */
const openChat = (id) => (busy && busy.chat === id ? busy.c : loadChat(id));

const actions = {
  "GET /api/state": () => ({
    chats: listChats(),
    kinds: KINDS,
    books: books().books.map(({ key, title, what, date, pages, zim }) => ({ title, what, date, pages, link: zim.main ? `${SHELF}/${key}/${zim.main.ns}/${zim.main.url.split("/").map(encodeURIComponent).join("/")}` : null })),
    unread: books().unread.length,
    clients: clientList().map((c) => ({ slug: c.slug, title: c.title })).sort((a, b) => a.title.localeCompare(b.title)),
    rules: rules(),
    asOf: FROM_SOURCE ? kitDate() : "a working copy",
    busy: busy?.chat || null,
  }),
  "GET /api/chats": (q) => listChats(q.get("find") || ""),
  "GET /api/chat": (q) => openChat(q.get("id")),
  "POST /api/here": () => ({ ok: true }),
  "POST /api/stop": () => {
    busy?.stop.abort();
    return { ok: true };
  },
  "POST /api/rename": (q, b) => {
    const c = openChat(b.id);
    c.title = String(b.title || "").trim().slice(0, 80) || c.title;
    saveChat(c);
    return { ok: true };
  },
  // Moved aside, not deleted, so the window can offer to bring it back.
  "POST /api/remove": (q, b) => {
    loadChat(b.id);
    if (busy?.chat === b.id) throw new Stop("That chat is still writing. Stop it first.");
    fs.mkdirSync(REMOVED, { recursive: true });
    fs.renameSync(chatFile(b.id), path.join(REMOVED, `${b.id}.json`));
    return { ok: true };
  },
  "POST /api/restore": (q, b) => {
    if (!okId(b.id) || !fs.existsSync(path.join(REMOVED, `${b.id}.json`))) throw new Stop("That chat is not here any more.");
    fs.renameSync(path.join(REMOVED, `${b.id}.json`), chatFile(b.id));
    return { ok: true };
  },
  // Kevin's own version, beside the draft as <name>.final.md: the pair Claude reads
  // when he says "learn from my drafts".
  "POST /api/mine": (q, b) => {
    const c = openChat(b.id);
    const m = c.messages.find((x) => x.role === "draft" && x.file === b.file);
    const text = String(b.text || "").trim();
    if (!m) throw new Stop("That draft is not here any more.");
    if (!text) throw new Stop("There is nothing in it to save.");
    m.yours = text;
    fs.mkdirSync(DRAFTS, { recursive: true });
    fs.writeFileSync(path.join(DRAFTS, path.basename(m.file).replace(/\.md$/, ".final.md")), text + "\n");
    saveChat(c);
    return { ok: true };
  },
  "POST /api/rule": (q, b) => {
    const text = String(b.text || "").replace(/\s+/g, " ").trim();
    if (text.length < 4) throw new Stop("Write the rule as a sentence first.");
    if (text.length > 400) throw new Stop("That is long for a rule. Keep it to a sentence or two.");
    writeRules([...ruleLines(), `- ${today()} [${Object.hasOwn(KINDS, b.on) ? b.on : "writing"}] ${text}`]);
    return rules();
  },
  "POST /api/unrule": (q, b) => {
    writeRules(ruleLines().filter((l) => l !== b.line));
    return rules();
  },
};

/** POST /api/send: one message in, a line of JSON out for each thing that happens. */
async function send(req, res) {
  const b = await bodyOf(req);
  if (busy) throw new Stop("Still working on the last message. Wait for it, or press Stop.");
  const c = b.id ? loadChat(b.id) : newChat(b.mode);
  let forced = null;
  if (b.forced) {
    if (!c.messages.some((m) => m.role === "you")) throw new Stop("There is nothing to write again yet.");
    if (c.messages.at(-1).role === "ask") c.messages.pop();
    forced = {};
    if (Object.hasOwn(KINDS, b.forced.card)) forced.card = b.forced.card;
    if ("client" in b.forced) c.client = forced.client = clientList().some((x) => x.slug === b.forced.client) ? b.forced.client : null;
  } else {
    const text = String(b.text || "").trim();
    const files = takeFiles(b.files);
    if (!text && !files.length) throw new Stop("Type a message first.");
    c.messages.push({ role: "you", text, when: new Date().toISOString(), ...(files.length ? { files } : {}) });
    if (!c.title) c.title = titleFrom(text || files[0].name);
  }
  const stop = new AbortController();
  busy = { chat: c.id, c, stop };
  used = true;
  const put = (e) => res.destroyed || res.write(JSON.stringify(e) + "\n");
  let partial = "";
  let m;
  try {
    saveChat(c);
    res.writeHead(200, { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" });
    put({ chat: { id: c.id, title: c.title } });
    m = await answer(c, {
      forced,
      signal: stop.signal,
      put: (e) => {
        if (e.text) partial = e.text;
        put(e);
      },
    });
    if (stop.signal.aborted && m.role !== "draft" && !m.first) throw new Error("stopped");
  } catch (e) {
    const stopped = stop.signal.aborted;
    if (!stopped && !(e instanceof Stop)) console.error(e);
    const lost = /fetch failed|ECONNREFUSED|terminated/i.test(`${e.message} ${e.cause?.code || ""}`);
    m = {
      role: "note",
      text: stopped ? "Stopped." : e instanceof Stop ? e.message : lost ? "LM Studio closed partway through. Send that again and it will start back up." : `Something broke: ${e.message}`,
      ...(partial ? { partial } : {}),
    };
  } finally {
    busy = null;
    lastSeen = Date.now();
  }
  m.when = new Date().toISOString();
  c.messages.push(m);
  try {
    saveChat(c);
  } catch (e) {
    console.error(e);
    put({ unsaved: true });
  }
  put({ done: m });
  res.end();
}

const FILES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/app.css": ["app.css", "text/css; charset=utf-8"],
  "/icon.ico": ["icon.ico", "image/x-icon"],
  "/icon.svg": ["icon.svg", "image/svg+xml"],
};

// Read once. An update can land while this is running, and a new page talking to the old
// program is a fault nobody could explain. Both change together at the next start.
const PAGES = Object.fromEntries(Object.entries(FILES).map(([p, [file, type]]) => [p, { type, body: fs.readFileSync(path.join(PAGE, file)) }]));

const server = http.createServer(async (req, res) => {
  const reply = (code, data) => {
    if (res.headersSent) return res.end();
    res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
    res.end(JSON.stringify(data));
  };
  // Any website open in a browser can send requests to this computer. Only this page
  // gets an answer: the name in the address has to be ours, and everything past the
  // page itself needs a header that another site cannot send without being refused.
  if (req.headers.host !== `127.0.0.1:${PORT}`) return reply(403, { error: "Not for you." });
  // "//" is an address the parser throws on. Out here that took the server down, and
  // any page in the browser could have sent it.
  const url = URL.parse(req.url, HOME);
  if (!url) return reply(400, { error: "That is not an address here." });
  const f = Object.hasOwn(PAGES, url.pathname) && PAGES[url.pathname];
  if (f && req.method === "GET") {
    res.writeHead(200, {
      "content-type": f.type,
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'self'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    });
    return res.end(f.body);
  }
  if (req.headers["x-glazed"] !== "1") return reply(403, { error: "Not for you." });
  lastSeen = Date.now();
  try {
    if (req.method === "POST" && url.pathname === "/api/send") return await send(req, res);
    const act = actions[`${req.method} ${url.pathname}`];
    if (!act) return reply(404, { error: "No such thing here." });
    reply(200, act(url.searchParams, req.method === "POST" ? await bodyOf(req) : null));
  } catch (e) {
    if (!(e instanceof Stop)) console.error(e);
    reply(e instanceof Stop ? 400 : 500, { error: e.message });
  }
});

/** The books as web pages, so "page 46" can be opened and read. */
const shelf = http.createServer((req, res) => {
  const no = (code, text) => res.writeHead(code, { "content-type": "text/plain; charset=utf-8" }).end(text);
  try {
    if (req.headers.host !== `127.0.0.1:${PORT + 1}` || req.method !== "GET") return no(403, "Not for you.");
    const [, key, ns, ...rest] = (URL.parse(req.url, SHELF)?.pathname || "").split("/");
    const b = books().books.find((x) => x.key === key);
    const want = `${ns}/${rest.map(decodeURIComponent).join("/")}`;
    const e = b?.zim.find(want);
    if (!e) return no(404, "That page is not in this book.");
    const here = `${e.ns}/${e.url}`;
    if (here !== want) return res.writeHead(302, { location: `/${key}/${here.split("/").map(encodeURIComponent).join("/")}` }).end();
    // Maps are little programs, and the small PDF libraries draw their list of books with
    // one. Nothing else in a book needs to run.
    const scripts = /^(?:maps_|zimgit-)/.test(key) ? "'self' 'unsafe-inline' 'unsafe-eval' blob:" : "'none'";
    // A textbook kept as an app is shown as a plain page, with no app and no scripts.
    const page = appPage(b.zim, e, `/${key}/C/`);
    const csp = `default-src 'self' data: blob: 'unsafe-inline'; script-src ${page ? "'none'" : scripts}; frame-ancestors 'none'; form-action 'none'`;
    if (page) return res.writeHead(200, { "content-type": "text/html; charset=utf-8", "x-content-type-options": "nosniff", "content-security-policy": csp }).end(page);
    res.writeHead(200, { "content-type": e.mime, "x-content-type-options": "nosniff", "cache-control": "max-age=3600", "content-security-policy": `default-src 'self' data: blob: 'unsafe-inline'; script-src ${scripts}; frame-ancestors 'none'; form-action 'none'` });
    res.end(b.zim.read(e));
  } catch (e) {
    console.error(e);
    if (!res.headersSent) no(500, "That page could not be read.");
  }
});

/* ── Opening and closing ───────────────────────────────────────────────────── */

/** From the desktop icon there is no console to read, so a problem gets a message box. */
function tell(text, then = () => {}) {
  console.error(text);
  if (!process.argv.includes("--icon")) return then();
  const ps = "Add-Type -AssemblyName PresentationFramework; [void][System.Windows.MessageBox]::Show($env:GLAZED_SAY, 'Glazed Web')";
  execFile("powershell.exe", ["-NoProfile", "-Command", ps], { env: { ...process.env, GLAZED_SAY: text }, windowsHide: true }, () => then());
}

function openWindow() {
  const pf = [process.env["ProgramFiles(x86)"], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
  const exe = [
    ...pf.map((d) => path.join(d, "Microsoft", "Edge", "Application", "msedge.exe")),
    ...pf.map((d) => path.join(d, "Google", "Chrome", "Application", "chrome.exe")),
  ].find((p) => fs.existsSync(p));
  if (!exe) return tell(`Edge and Chrome were not found. Open ${HOME} in a browser.`);
  spawn(exe, [`--app=${HOME}/`, "--window-size=1180,860"], { detached: true, stdio: "ignore" }).unref();
}

/** Is it already running? Then the icon only needs to open the window again. */
async function running() {
  try {
    return (await fetch(`${HOME}/api/state`, { headers: { "x-glazed": "1" }, signal: AbortSignal.timeout(4000) })).ok;
  } catch {
    return false;
  }
}

/** The desktop icon. conhost --headless runs Node without a black window beside the
 *  chat. The icon points at the kit's own copy when that copy has the chat, so it
 *  keeps working whatever branch a working checkout is on. */
function makeShortcut() {
  const kept = path.join(OUT_ROOT, "source", "glaze", "scripts", "local-chat.mjs");
  const target = path.resolve(fs.existsSync(kept) ? kept : SELF);
  const q = (s) => `'${s.replace(/'/g, "''")}'`;
  const ps = [
    `$lnk = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Glazed Web.lnk'`,
    `$s = (New-Object -ComObject WScript.Shell).CreateShortcut($lnk)`,
    `$s.TargetPath = Join-Path $env:SystemRoot 'System32\\conhost.exe'`,
    `$s.Arguments = ${q(`--headless "${process.execPath}" "${target}" --icon`)}`,
    `$s.WorkingDirectory = ${q(path.resolve(OUT_ROOT))}`,
    `$s.IconLocation = ${q(path.resolve(path.dirname(target), "..", "local-ai", "chat", "icon.ico"))}`,
    `$s.Description = 'Write with the models on this computer'`,
    `$s.Save()`,
    `$lnk`,
  ].join("; ");
  execFile("powershell.exe", ["-NoProfile", "-Command", ps], { encoding: "utf8", windowsHide: true }, (e, out, err) => {
    if (!e) return console.log(`The icon is on your desktop: ${out.trim()}`);
    console.error(`Could not make the icon: ${(err || e.message).trim()}`);
    process.exitCode = 1;
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("shortcut")) return makeShortcut();
  const open = !args.includes("--no-open");
  if (await running()) {
    if (open) openWindow();
    return console.log(`Already running at ${HOME}`);
  }
  server.on("error", (e) => {
    tell(e.code === "EADDRINUSE" ? `The Glazed Web chat could not start, because another program is using its spot on this computer (port ${PORT}). Restart the computer and try again.` : `The Glazed Web chat could not start: ${e.message}`, () => process.exit(1));
  });
  server.listen(PORT, "127.0.0.1", () => {
    console.log(`Glazed Web chat is at ${HOME}`);
    // Without this one the chat still works; only opening a book's page does not.
    shelf.on("error", (e) => console.error(`The books cannot be opened as pages: ${e.message}`)).listen(PORT + 1, "127.0.0.1");
    if (open) openWindow();
    // Merged rules come down in the background, as `run` does, never in the way.
    if (FROM_SOURCE && staleHours() >= 6) execFile(process.execPath, [path.join(path.dirname(SELF), "local.mjs"), "refresh"], { windowsHide: true }, () => {});
  });
  // The page says it is open once a minute. Ten minutes of quiet means the window is
  // closed: take the kit's own models off the graphics card and stop.
  // After the computer sleeps, the clock has jumped and the page has not spoken yet: a
  // gap between two of these checks is a sleep, so the count starts over.
  let lastTick = Date.now();
  let closing = false;
  setInterval(async () => {
    const slept = Date.now() - lastTick > 60000;
    lastTick = Date.now();
    if (slept) lastSeen = lastTick;
    const quiet = () => !busy && Date.now() - lastSeen >= IDLE_MINUTES * 60000;
    if (closing || !quiet()) return;
    closing = true;
    // A model that is answering someone else (`glazed run` in a terminal, LM Studio's
    // own chat) is left alone, and so is one this kit does not use.
    // Looked at four times, since `practice` is idle for a moment between pieces.
    let loaded = [];
    for (let n = 0; used && n < 4; n++) {
      loaded = lmsList("ps") || [];
      if (loaded.some((m) => m.status !== "idle")) loaded = [];
      if (!loaded.length) break;
      await new Promise((r) => setTimeout(r, 1500));
    }
    if (quiet()) for (const m of loaded) if (Object.values(MODELS).some((k) => k.key === m.modelKey)) await lmsWait(["unload", m.identifier]);
    if (quiet()) process.exit(0);
    closing = false; // he came back while it was packing up
  }, 5000);
}
await main();

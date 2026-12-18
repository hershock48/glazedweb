/**
 * The offline books: finding the right page in them, with no internet and nothing to
 * install. Each book is a ZIM file from the Kiwix library in <kit>/books. Reading one
 * is lib/zim.mjs; this builds a word index beside it (<book>.db, SQLite's own full-text
 * search, which Node carries) and looks things up.
 *
 * The index holds the words and where they are, not the text: a page is read out of the
 * book again when it is wanted, so the index stays small. PDFs are the exception. Their
 * text is slow to get out, so it is kept.
 *
 *   indexBook(file, say)                    build <file>.db (minutes, once)
 *   const lib = openLibrary(dir)            lib.books, lib.search(["words", ...], 12)
 * Tests: node --test glaze/scripts/lib/books.test.mjs
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { openZim } from "./zim.mjs";

const FORMAT = 2; // raise when the index changes shape, and old ones are built again
const CHUNK = 1500; // characters in a passage: a few paragraphs, one subject
// In a medical library, and not medicine: it answers questions with nonsense, in earnest.
const LEAVE_OUT = /tongue diagnosis/i;
// Lines that would hurt him. Three Wikibooks pages on soap say to put vinegar on a lye burn
// and never water, and the AI passed it on with a page number (2026-12-18). Poison Control
// says running water. The line is gone before anything reads it.
const HARMFUL = /wash with vinegar|do not wash with water|washing lye off/i;

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", deg: "\u00b0", ndash: "-", mdash: ", ", times: "x", frac12: "1/2", frac14: "1/4", micro: "\u00b5", rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"', hellip: "..." };
const plainEntities = (s) =>
  s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (m, d, x, n) => {
    if (n) return NAMED[n.toLowerCase()] ?? " ";
    const c = Number(d || parseInt(x, 16));
    return c > 31 && c < 0x110000 ? String.fromCodePoint(c) : " ";
  });

/** A web page as [{ head, text }], one for each heading. */
export function sectionsOf(html) {
  const body = html
    .replace(/<(script|style|noscript|svg|nav|head|footer|button|select|math)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<sup\b[^>]*class="[^"]*reference[^"]*"[\s\S]*?<\/sup>/gi, "");
  const out = [];
  let head = "";
  for (const part of body.split(/(<h[1-6]\b[^>]*>[\s\S]*?<\/h[1-6]>)/i)) {
    const clean = plainEntities(part.replace(/<\/(?:p|li|tr|div|dd|dt|table|ul|ol|h[1-6]|section|blockquote)>|<br\s*\/?>/gi, "\n").replace(/<\/t[dh]>/gi, " | ").replace(/<[^>]+>/g, ""))
      .replace(/[ \t\u00a0]+/g, " ").replace(/ ?\n[\s|]*/g, "\n").trim();
    if (/^<h[1-6]/i.test(part)) head = clean.replace(/\s+/g, " ");
    else if (clean.length > 40 && !/^(?:references|see also|external links|further reading|notes|bibliography)$/i.test(head)) out.push({ head, text: clean });
  }
  return out;
}

/** Cut to passages of about CHUNK characters, at a line break or the end of a sentence. */
export function cut(text, size = CHUNK) {
  const out = [];
  let left = text.trim();
  while (left.length > size * 1.3) {
    const win = left.slice(0, size);
    const at = Math.max(win.lastIndexOf("\n"), win.lastIndexOf(". ") + 1);
    const n = at > size * 0.5 ? at : size;
    out.push(left.slice(0, n).trim());
    left = left.slice(n).trim();
  }
  if (left) out.push(left);
  return out;
}

/** Passages of about CHUNK characters. Short sections in a row are kept together: a repair
 *  guide is thirty steps of two lines each, and one step alone answers nothing. */
export function passagesOf(html) {
  const out = [];
  for (const s of sectionsOf(html)) {
    const last = out.at(-1);
    if (last && last.body.length + s.text.length < CHUNK) last.body += `\n${s.head ? `${s.head}: ` : ""}${s.text}`;
    else out.push(...cut(s.text).map((body) => ({ head: s.head, body })));
  }
  return out;
}
// The LibreTexts books are an app. index/page_N is an empty page that sends the browser
// into it, and the words are in content/page_content_N.json as { htmlBody }.
const APP_PAGE = /^content\/page_content_(\d+)\.json$/;

/** A page's HTML, wherever its book keeps it. */
export function htmlOf(z, e) {
  if (e.mime !== "application/json") return z.read(e).toString("utf8");
  const j = APP_PAGE.test(e.url) ? JSON.parse(z.read(e).toString("utf8")) : null;
  return typeof j?.htmlBody === "string" ? j.htmlBody : "";
}

export function titleOf(z, e) {
  const m = e.url.match(APP_PAGE);
  return (m && z.find(`C/index/page_${m[1]}`)?.title) || e.title;
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** An app book's page as a plain page to read, or null for any other kind of entry. */
export function appPage(z, e, root) {
  if (e.mime !== "application/json" || !APP_PAGE.test(e.url)) return null;
  const title = esc(titleOf(z, e));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><base href="${esc(root)}"><title>${title}</title><style>body{max-width:46em;margin:2em auto;padding:0 1em;font:17px/1.6 system-ui,sans-serif;color:#222}img{max-width:100%;height:auto}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:4px 8px}</style></head><body><h1>${title}</h1>${htmlOf(z, e)}</body></html>`;
}

const dbOf = (file) => file.replace(/\.zim$/, ".db");
const meta = (z, key) => {
  const e = z.find(`M/${key}`);
  return e ? z.read(e).toString("utf8").trim() : "";
};

/** Git for Windows brings pdftotext, and every machine the kit runs on has Git. */
function pdfPages(bytes) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "glazed-pdf-"));
  try {
    const p = path.join(dir, "book.pdf");
    fs.writeFileSync(p, bytes);
    const exe = ["C:/Program Files/Git/ucrt64/bin/pdftotext.exe", "C:/Program Files/Git/mingw64/bin/pdftotext.exe"].find((x) => fs.existsSync(x)) || "pdftotext";
    return execFileSync(exe, ["-enc", "UTF-8", p, "-"], { maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"], windowsHide: true }).toString("utf8").split("\f");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** The small Kiwix libraries of PDFs name them in database.js: 'ti' title, 'fp' files. */
function pdfTitles(z) {
  const e = z.find("C/database.js");
  const out = {};
  if (e) for (const m of z.read(e).toString("utf8").matchAll(/'ti': '((?:[^'\\]|\\.)*)'[\s\S]*?'fp': \[([^\]]*)\]/g)) for (const f of m[2].matchAll(/'((?:[^'\\]|\\.)*)'/g)) out[f[1]] = m[1].trim();
  return out;
}

export function indexBook(file, say = console.log) {
  const z = openZim(file), tmp = dbOf(file) + ".part";
  fs.rmSync(tmp, { force: true });
  const db = new DatabaseSync(tmp);
  db.exec(`PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF; PRAGMA cache_size=-200000;
    CREATE TABLE info(k TEXT PRIMARY KEY, v TEXT);
    CREATE TABLE p(id INTEGER PRIMARY KEY, e INTEGER, n INTEGER, page INTEGER, title TEXT, body TEXT);
    CREATE VIRTUAL TABLE f USING fts5(title, head, body, content='', tokenize='porter unicode61 remove_diacritics 2');`);
  const addP = db.prepare("INSERT INTO p(id,e,n,page,title,body) VALUES(?,?,?,?,?,?)");
  const addF = db.prepare("INSERT INTO f(rowid,title,head,body) VALUES(?,?,?,?)");
  const titles = pdfTitles(z);
  let id = 0, pages = 0, skipped = 0;
  // By cluster, not by address: pages packed together are unpacked together, once.
  const list = [];
  // A map's pages are place names that open the map. It goes on the shelf to open, and
  // into no search: 46,000 town names would crowd out every real answer about a town.
  const map = path.basename(file).startsWith("maps_");
  // A Q&A book is mostly people's profiles and lists of questions. Only the questions,
  // with their answers, are worth reading.
  const qa = /stackexchange\.com_/.test(path.basename(file));
  if (!map) for (const e of z.entries()) if (e.redirect === undefined && /[AC]/.test(e.ns) && (!qa || /^questions\/\d+\//.test(e.url)) && (/^(?:text\/html|application\/pdf)/.test(e.mime) || (e.mime === "application/json" && APP_PAGE.test(e.url)))) list.push({ i: e.i, c: e.cluster, pdf: e.mime.startsWith("application/pdf") });
  list.sort((a, b) => a.c - b.c || a.i - b.i);
  db.exec("BEGIN");
  for (const item of list) {
    const e = z.entry(item.i);
    try {
      if (item.pdf) {
        const name = path.basename(e.url), title = titles[name] || (e.title === e.url ? name.replace(/\.pdf$/i, "") : e.title);
        if (LEAVE_OUT.test(title)) continue;
        pdfPages(z.read(e)).forEach((text, page) => cut(text.replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n")).forEach((body, n) => {
          if (body.length < 80) return;
          addP.run(++id, e.i, n, page + 1, title, body);
          addF.run(id, title, "", body);
        }));
      } else {
        const title = titleOf(z, e);
        if (LEAVE_OUT.test(title)) continue;
        passagesOf(htmlOf(z, e)).forEach(({ head, body }, n) => {
          addP.run(++id, e.i, n, null, title, null);
          addF.run(id, title, head, body);
        });
      }
      if (++pages % 5000 === 0) {
        db.exec("COMMIT; BEGIN");
        say(`  ${pages.toLocaleString("en-US")} of ${list.length.toLocaleString("en-US")} pages`);
      }
    } catch (err) {
      if (++skipped <= 3) say(`  skipped ${e.url}: ${err.message}`);
    }
  }
  db.exec("COMMIT");
  const put = db.prepare("INSERT INTO info VALUES(?,?)");
  for (const [k, v] of Object.entries({ format: FORMAT, size: fs.statSync(file).size, title: meta(z, "Title") || path.basename(file, ".zim"), what: meta(z, "Description"), date: meta(z, "Date"), pages, passages: id, skipped })) put.run(k, String(v));
  db.close();
  z.close();
  // A map or a set of videos has no words to find. It still goes on the shelf, to open.
  fs.renameSync(tmp, dbOf(file));
  return { pages, passages: id, skipped };
}

/** Is this book's index there, whole, and for this copy of the book? */
export function indexed(file) {
  if (!fs.existsSync(dbOf(file))) return false;
  let db;
  try {
    db = new DatabaseSync(dbOf(file), { readOnly: true });
    const get = (k) => db.prepare("SELECT v FROM info WHERE k=?").get(k)?.v;
    return get("format") === String(FORMAT) && get("size") === String(fs.statSync(file).size);
  } catch {
    return false;
  } finally {
    db?.close();
  }
}

const DULL = new Set("the a an and or of to in on at for with from by is are was be it its this that how what when where why who which do does did can could should would will i my me you your we our he she his her they them their if not no so into out up off about get have has had there some any".split(" "));
export const terms = (q) => [...new Set((q.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter((w) => w.length > 1 && !DULL.has(w)))];

export function openLibrary(dir) {
  const books = [];
  if (fs.existsSync(dir))
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".zim")).sort()) {
      const file = path.join(dir, f);
      if (!indexed(file)) continue;
      const db = new DatabaseSync(dbOf(file), { readOnly: true });
      const info = Object.fromEntries(db.prepare("SELECT k, v FROM info").all().map((r) => [r.k, r.v]));
      books.push({ key: f.replace(/\.zim$/, ""), title: info.title, what: info.what, date: info.date, pages: Number(info.pages), passages: Number(info.passages), db, zim: openZim(file) });
    }

  const passage = (b, p) => {
    const e = b.zim.entry(p.e);
    const it = p.body === null ? passagesOf(htmlOf(b.zim, e))[p.n] : { head: "", body: p.body };
    // A Q&A page opens with "Asked May 27 '25 at 21:01 Active ... Viewed 317 times 1".
    const body = it?.body.replace(/^\s*Asked\s+\w{3} \d{1,2} ['’]\d\d at [\d:]+\s+(?:Active|Modified)\s+\w{3} \d{1,2} ['’]\d\d at [\d:]+\s+Viewed\s+[\d.,]+k?\s+times?\s+-?\d+\s+/, "");
    const safe = body?.split("\n").filter((l) => !HARMFUL.test(l)).join("\n");
    const head = it?.head.replace(/^(\d+) Answers?\1$/, "Answers");
    return it && { id: p.id, book: b.key, bookTitle: b.title, title: p.title, head, body: safe, page: p.page, url: e.url, ns: e.ns };
  };

  /** The best passages across every book for a few ways of asking. Each book's own ranking
   *  only says what is best in that book, and the best a medical encyclopedia has on
   *  "iphone 13 battery" is nonsense. So the books are judged against each other by which
   *  of the asked words a passage really has, the rare ones counting most and a word in
   *  the title counting double. */
  function search(queries, want = 12) {
    const found = new Map(), asked = queries.map(terms).filter((t) => t.length);
    const all = [...new Set(asked.flat())];
    const total = books.reduce((n, b) => n + b.passages, 0) || 1;
    const weight = Object.fromEntries(all.map((t) => [t, Math.log(1 + total / (1 + books.reduce((n, b) => n + b.db.prepare("SELECT count(*) AS n FROM f WHERE f MATCH ?").get(`"${t}"`).n, 0)))]));
    for (const ts of asked)
      for (const b of books)
        b.db.prepare("SELECT rowid AS id FROM f WHERE f MATCH ? ORDER BY bm25(f, 5, 3, 1) LIMIT 12").all(ts.map((t) => `"${t}"`).join(" OR ")).forEach(({ id }, place) => {
          const k = `${b.key}:${id}`, hit = found.get(k) || { b, id, place };
          hit.place = Math.min(hit.place, place);
          found.set(k, hit);
        });
    const out = [], perPage = {};
    for (const h of found.values()) {
      const x = passage(h.b, h.b.db.prepare("SELECT * FROM p WHERE id=?").get(h.id));
      if (!x) continue;
      const top = `${x.title} ${x.head}`.toLowerCase(), low = x.body.toLowerCase();
      const stem = (t) => (t.length > 5 ? t.slice(0, -2) : t);
      const fit = (ts) => ts.reduce((n, t) => n + weight[t] * (top.includes(stem(t)) ? 2 : low.includes(stem(t)) ? 1 : 0), 0) / ts.reduce((n, t) => n + 2 * weight[t], 0);
      const fits = asked.map(fit);
      // A page of parts for sale has every word in its title and nothing to say.
      const thin = Math.min(1, 0.6 + x.body.length / 1000);
      out.push({ ...x, score: (Math.max(...fits) + fits.reduce((n, f) => n + f, 0) / fits.length + 0.3 / (1 + h.place)) * thin });
    }
    // Two passages from one page at most: five views of one article is one view.
    return out.sort((x, y) => y.score - x.score).filter((x) => (perPage[`${x.book}/${x.url}/${x.page || ""}`] = (perPage[`${x.book}/${x.url}/${x.page || ""}`] || 0) + 1) <= 2).slice(0, want);
  }

  /** The passage that follows this one on the same page or in the same book, or null. */
  function next(x) {
    const b = books.find((k) => k.key === x.book), now = b.db.prepare("SELECT * FROM p WHERE id=?").get(x.id), p = b.db.prepare("SELECT * FROM p WHERE id=?").get(x.id + 1);
    return p && p.e === now.e ? passage(b, p) : null;
  }
  return { books, search, next, close: () => books.forEach((b) => { b.db.close(); b.zim.close(); }) };
}

/** The emergency sheet (local-ai/chat/emergencies.md) as [{ title, when, instead, text, source }]. */
export function readSheet(md) {
  const sheet = md.replace(/\r/g, "").replace(/<!--[\s\S]*?-->/g, "").split(/\n## /).slice(1).map((s) => {
    const [title, ...rest] = s.trim().split("\n");
    const line = (k) => rest.find((l) => l.startsWith(k))?.slice(k.length).trim() || "";
    return { title: title.trim(), about: line("about:"), who: line("who:"), when: new RegExp(line("when:"), "i"), settled: new RegExp(line("settled:"), "i"), instead: line("instead:"), text: rest.filter((l) => !/^(?:about|who|when|settled|instead|Source):/.test(l)).join("\n").trim(), source: line("Source:") };
  });
  // A baby card comes up on its grown-up card's words, when the message names a baby.
  for (const s of sheet) if (s.who) s.when = new RegExp(`^(?=[\\s\\S]*(?:${s.who}))[\\s\\S]*(?:${sheet.find((x) => x.title === s.instead).when.source})`, "i");
  return sheet;
}

/** The cards on screen once `more` have come up too: two at most. A card that replaces
 *  another takes its place, and the replaced one stays gone. The grown-up steps for a
 *  choking baby, or water for a swallowed battery, would do harm. */
export function addCards(shown, more) {
  const out = [...shown];
  for (const s of more) {
    if (out.some((x) => x.title === s.title || x.instead === s.title)) continue;
    const at = s.instead ? out.findIndex((x) => x.title === s.instead) : -1;
    if (at >= 0) out[at] = s;
    else if (out.length < 2) out.push(s);
  }
  return out;
}

/** Take out every line of the model's answer that speaks on what the sheet has settled.
 *  Asked about a cut forearm, it had the right steps in front of it, was told not to
 *  contradict them, and still put the tourniquet "between the wrist and the elbow"
 *  (2026-12-16). Being told is not enough for this. */
export function leaveSettled(text, settled) {
  if (!settled.length) return text;
  let n = 0;
  const kept = text.split("\n").filter((l) => !settled.some((r) => r.test(l)));
  return kept
    // A line that introduced steps, with no steps left under it, goes too.
    .filter((l, at) => !/:\s*$/.test(l) || /^\s*(?:\d+\.|[-*])\s/.test(kept.slice(at + 1).find((x) => x.trim()) || ""))
    .map((l) => (/^\d+\.\s/.test(l) ? l.replace(/^\d+/, String(++n)) : l))
    .join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** The amounts of medicine in the answer that no page gave, like ["20 ml"]. The number and its
 *  unit have to be on a page together. Kitchen measures count only in a line about
 *  medicine, canning, bleach or lye, or every recipe would set this off. From memory it
 *  gave half the vinegar that keeps canned tomatoes from growing botulism (2026-12-18). */
export function strayDose(text, pages) {
  const WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const UNITS = [["mg", "mg|milligrams?"], ["mcg", "mcg|micrograms?"], ["ml", "ml|milliliters?|cc"], ["unit", "units?"], ["pill", "tablets?|pills?|capsules?|caplets?"], ["g", "g|grams?"], ["tsp", "teaspoons?|tsp"], ["tbsp", "tablespoons?|tbsp"], ["drop", "drops?"], ["oz", "ounces?|oz"], ["puff", "puffs?"]];
  const MEDICINE = /\bdos(?:e|es|age|ing)\b|medic|antibiotic|syrup|suspension|\bchild|\bgive\b|times a day|every \w+ hours|daily|\bmg\b|acidif|citric|\bcann(?:ing|er)\b|per (?:pint|quart|gallon)|\bbleach\b|\blye\b/i;
  const amounts = (s, all) => s.replace(/(\d),(?=\d{3})/g, "$1").replace(new RegExp(`\\b(?:${WORDS.join("|")})\\b`, "gi"), (w) => WORDS.indexOf(w.toLowerCase()) + 1).split("\n").flatMap((l) => UNITS.flatMap(([u, re], i) => (all || i < 5 || MEDICINE.test(l) ? [...l.matchAll(new RegExp(`(\\d+(?:[./]\\d+)?)(?:\\s*(?:to|or|and|-|\u2013)\\s*(\\d+(?:[./]\\d+)?))?[\\s-]*(?:${re})\\b`, "gi"))].flatMap((m) => [m[1], m[2]].filter(Boolean).map((n) => `${n} ${u}`)) : [])));
  const known = new Set(amounts(pages, true));
  return [...new Set(amounts(text))].filter((x) => !known.has(x));
}

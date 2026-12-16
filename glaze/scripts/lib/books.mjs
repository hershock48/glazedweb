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

const FORMAT = 1; // raise when the index changes shape, and old ones are built again
const CHUNK = 1500; // characters in a passage: a few paragraphs, one subject
// In a medical library, and not medicine: it answers questions with nonsense, in earnest.
const LEAVE_OUT = /tongue diagnosis/i;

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

const passagesOf = (html) => sectionsOf(html).flatMap((s) => cut(s.text).map((body) => ({ head: s.head, body })));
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
  for (const e of z.entries()) if (e.redirect === undefined && /^(?:text\/html|application\/pdf)/.test(e.mime) && /[AC]/.test(e.ns)) list.push({ i: e.i, c: e.cluster, pdf: e.mime.startsWith("application/pdf") });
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
        if (LEAVE_OUT.test(e.title)) continue;
        passagesOf(z.read(e).toString("utf8")).forEach(({ head, body }, n) => {
          addP.run(++id, e.i, n, null, e.title, null);
          addF.run(id, e.title, head, body);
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
  for (const [k, v] of Object.entries({ format: FORMAT, size: fs.statSync(file).size, title: meta(z, "Title") || path.basename(file, ".zim"), what: meta(z, "Description"), date: meta(z, "Date"), pages, skipped })) put.run(k, String(v));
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
      books.push({ key: f.replace(/\.zim$/, ""), title: info.title, what: info.what, date: info.date, pages: Number(info.pages), db, zim: openZim(file) });
    }

  /** The best passages across every book for a few ways of asking. Two kinds of rank are
   *  joined: the index's own, and how many of the asked words a passage really has. */
  function search(queries, want = 12) {
    const found = new Map();
    for (const q of queries) {
      const ts = terms(q);
      if (!ts.length) continue;
      const match = ts.map((t) => `"${t}"`).join(" OR ");
      for (const b of books) {
        const rows = b.db.prepare("SELECT rowid AS id, bm25(f, 5, 3, 1) AS r FROM f WHERE f MATCH ? ORDER BY r LIMIT 25").all(match);
        rows.forEach((row, place) => {
          const k = `${b.key}:${row.id}`;
          const hit = found.get(k) || { b, id: row.id, score: 0 };
          hit.score += 1 / (12 + place);
          found.set(k, hit);
        });
      }
    }
    const asked = terms(queries.join(" "));
    const out = [];
    const perPage = {};
    for (const h of [...found.values()].sort((a, b) => b.score - a.score).slice(0, 60)) {
      const p = h.b.db.prepare("SELECT * FROM p WHERE id=?").get(h.id);
      const e = h.b.zim.entry(p.e);
      let body = p.body, head = "";
      if (body === null) {
        const it = passagesOf(h.b.zim.read(e).toString("utf8"))[p.n];
        if (!it) continue;
        ({ body, head } = it);
      }
      const low = `${p.title} ${head} ${body}`.toLowerCase();
      const has = asked.filter((t) => low.includes(t.length > 5 ? t.slice(0, -2) : t)).length / (asked.length || 1);
      out.push({ book: h.b.key, bookTitle: h.b.title, title: p.title, head, body, page: p.page, url: e.url, ns: e.ns, score: h.score * (0.5 + has) });
    }
    // Two passages from one page at most: five views of one article is one view.
    return out.sort((a, b) => b.score - a.score).filter((x) => (perPage[`${x.book}/${x.url}/${x.page || ""}`] = (perPage[`${x.book}/${x.url}/${x.page || ""}`] || 0) + 1) <= 2).slice(0, want);
  }
  return { books, search, close: () => books.forEach((b) => { b.db.close(); b.zim.close(); }) };
}

/** The emergency sheet (local-ai/chat/emergencies.md) as [{ title, when, text, source }]. */
export function readSheet(md) {
  return md.replace(/\r/g, "").replace(/<!--[\s\S]*?-->/g, "").split(/\n## /).slice(1).map((s) => {
    const [title, ...rest] = s.trim().split("\n");
    const line = (k) => rest.find((l) => l.startsWith(k))?.slice(k.length).trim() || "";
    return { title: title.trim(), about: line("about:"), when: new RegExp(line("when:"), "i"), settled: new RegExp(line("settled:"), "i"), text: rest.filter((l) => !/^(?:about|when|settled|Source):/.test(l)).join("\n").trim(), source: line("Source:") };
  });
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

/** Is there an amount of medicine in the answer that no page gave? */
export function strayDose(text, pages) {
  const amounts = (s) => [...s.replace(/(\d),(?=\d{3})/g, "$1").matchAll(/(\d+(?:\.\d+)?)\s*-?(?:mg|mcg|milligrams?|ml|milliliters?|cc|units|tablets?|pills?|capsules?)\b/gi)].map((m) => m[1]);
  const known = new Set(pages.replace(/(\d),(?=\d{3})/g, "$1").match(/\d+(?:\.\d+)?/g) || []);
  return amounts(text).some((n) => !known.has(n));
}

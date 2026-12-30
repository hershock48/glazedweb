/**
 * The offline books: finding the right page in them, with no internet and nothing to
 * install. Each book is a ZIM file from the Kiwix library in <kit>/books. Reading one
 * is lib/zim.mjs; this builds a word index beside it (<book>.v3.db, SQLite's own
 * full-text search, which Node carries) and looks things up.
 *
 * The index holds the words and where they are, not the text: a page is read out of the
 * book again when it is wanted, so the index stays small. PDFs are the exception. Their
 * text is slow to get out, so it is kept.
 *
 * A passage is found again by cutting its page afresh and taking piece number n. So any
 * change to how a page is cut (sectionsOf, passagesOf, cut) must raise FORMAT, or the old
 * indexes point at the wrong text. The number is in the file name: an index built the old
 * way is left alone, and the chat window on the old code keeps working until the new one
 * is built.
 *
 *   indexBook(file, say)                    build <file>.v3.db (minutes, once)
 *   const lib = openLibrary(dir)            lib.books, lib.unread, lib.search(["words", ...], 12)
 *   oldIndexes(dir)                         index files nothing reads any more
 * Tests: node --test glaze/scripts/lib/books.test.mjs
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { openZim } from "./zim.mjs";

const FORMAT = 3; // raise when the index changes shape or a page is cut another way
const CHUNK = 1500; // characters in a passage: a few paragraphs, one subject
// A section this short does not stand alone. It was thrown away until 2026-12-22, and one
// repair guide in five lost a step that way ("Remove both interconnect cables.").
const SHORT = 40;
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

/** A web page as [{ head, leaf, text }], one for each heading. `leaf` is the heading
 *  itself and `head` the way down to it, "Treatment > Surgery": a passage under "Dose"
 *  says nothing about whose dose until the heading above it is read too. */
export function sectionsOf(html) {
  const body = html
    .replace(/<(script|style|noscript|svg|nav|head|footer|button|select|math)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<sup\b[^>]*class="[^"]*reference[^"]*"[\s\S]*?<\/sup>/gi, "")
    // "2 Answers" carries its count again in a span no reader sees.
    .replace(/<span\b[^>]*style="[^"]*display:\s*none[^"]*"[^>]*>[^<]*<\/span>/gi, "");
  const out = [], trail = [];
  let head = "", leaf = "";
  for (const part of body.split(/(<h[1-6]\b[^>]*>[\s\S]*?<\/h[1-6]>)/i)) {
    // A tag ends at its own ">", not at one inside a quoted value: iFixit writes
    // class="[&>*:first-child]:pt-0", and the rest of the tag came out as words.
    const clean = plainEntities(part.replace(/<\/(?:p|li|tr|div|dd|dt|table|ul|ol|h[1-6]|section|blockquote)>|<br\s*\/?>/gi, "\n").replace(/<\/t[dh]>/gi, " | ").replace(/<\/?[a-z!](?:"[^"]*"|'[^']*'|[^'">])*>/gi, "").replace(/<[^>]+>/g, ""))
      .replace(/[ \t\u00a0]+/g, " ").replace(/ ?\n[\s|]*/g, "\n").trim();
    const level = Number(part.match(/^<h([1-6])/i)?.[1]);
    if (level) {
      trail.length = level - 1;
      trail[level - 1] = leaf = clean.replace(/\s+/g, " ");
      // The first heading is the page's own name, which every passage carries already.
      head = trail.slice(1).filter(Boolean).join(" > ") || trail[0] || "";
    } else if (clean && !/^(?:references|see also|external links|further reading|notes|bibliography)$/i.test(leaf)) out.push({ head, leaf, text: clean });
  }
  return out;
}

/** A Q&A page with a heading over each answer that says how it was voted. An answer voted
 *  below zero reached the AI as a bare number with nothing to say what it was. Headings
 *  people typed inside their posts become plain lines, so the answer keeps its label. */
function withAnswers(html) {
  let own = 0; // the page's own heading keeps its opening and its closing tag
  return html
    .replace(/<(\/?)h([1-6])\b/gi, (m, end, n) => (n === "1" && own < 2 ? (own++, m) : `<${end}p`))
    .replace(/<div\b[^>]*\bclass="answer\b[^"]*"[^>]*>/gi, (tag) => {
      const score = Number(tag.match(/data-score="(-?\d+)"/)?.[1] ?? NaN);
      const said = [Number.isFinite(score) ? `${score} vote${Math.abs(score) === 1 ? "" : "s"}` : "", /accepted-answer/.test(tag) ? "the asker took this one" : "", score < 0 ? "voted down" : ""].filter(Boolean).join(", ");
      return `<h2>Answer${said ? ` (${said})` : ""}</h2>${tag}`;
    });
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
export function passagesOf(html, kind = {}) {
  const named = (s) => `${s.leaf ? `${s.leaf}: ` : ""}${s.text}`;
  // A section too short to stand alone joins the one before it, or waits for the next.
  const sections = [];
  let held = null;
  for (const s of sectionsOf(kind.qa ? withAnswers(html) : html)) {
    if (s.text.length > SHORT) {
      sections.push(held ? { ...s, text: `${named(held)}\n${s.text}` } : s);
      held = null;
    } else if (sections.length) sections.at(-1).text += `\n${named(s)}`;
    // A few words above the first heading are a menu ("Questions Tags Users About").
    else if (s.leaf) held = held ? { ...held, text: `${held.text}\n${named(s)}` } : s;
  }
  if (held && held.text.length > SHORT) sections.push(held);
  const out = [];
  for (const s of sections) {
    const last = out.at(-1);
    if (last && last.body.length + s.text.length < CHUNK) last.body += `\n${named(s)}`;
    else out.push(...cut(s.text).map((body) => ({ head: s.head, body })));
  }
  return out;
}

/** What kind of book a file is, from its name. */
export function kindOf(file) {
  const name = path.basename(file);
  return {
    // A map's pages are place names that open the map. It goes on the shelf to open, and
    // into no search: 46,000 town names would crowd out every real answer about a town.
    map: name.startsWith("maps_"),
    // A Q&A book is mostly people's profiles and lists of questions. Only the questions,
    // with their answers, are worth reading.
    qa: /stackexchange\.com_/.test(name),
    // Half of iFixit's pages are member profiles, and 23,000 more are parts for sale.
    leave: /^ifixit_/.test(name) ? /^(?:User|Item|Store|Tools|home|about-us)(?:\/|$)/ : null,
    // Books that come in many languages at once. Appropedia was 40% translations, and
    // Ready.gov had 870 passages he could read against 7,563 he could not.
    tongues: /^(?:appropedia|ready\.gov|energypedia)_/.test(name),
    // Written for British shelves: the same medicine comes in other strengths here.
    british: /^nhs\.uk_/.test(name),
  };
}

const ENGLISH = new Set("the and of to is in that for with you are or be on it as this by from at".split(" "));
/** Is this text in English? One word in five of English prose is from this short list, and
 *  under one in twenty of Spanish, French or German is. A table of numbers and names
 *  fails too, and loses nothing. Too short to tell counts as English. */
export function english(text) {
  const some = text.slice(0, 20000), words = some.toLowerCase().match(/\p{L}+/gu) || [];
  if (words.length < 60) return true;
  const letters = some.match(/\p{L}/gu) || [];
  if (letters.filter((c) => c < "\u0250").length / letters.length < 0.7) return false;
  return words.filter((w) => ENGLISH.has(w)).length / words.length >= 0.05;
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

const dbOf = (file) => file.replace(/\.zim$/, `.v${FORMAT}.db`);
const meta = (z, key) => {
  const e = z.find(`M/${key}`);
  return e ? z.read(e).toString("utf8").trim() : "";
};

// Windows reads print off a picture of a page with what it has built in: nothing to
// install, about a third of a second a page. One line each, because PowerShell takes
// them from standard input as if they were typed. The file and the pages come in the
// environment, so no name is ever part of a command.
const READ_SCAN = [
  "$ErrorActionPreference='Stop'",
  "[Console]::OutputEncoding=[Text.Encoding]::UTF8",
  "Add-Type -AssemblyName System.Runtime.WindowsRuntime",
  "$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]; $null=[Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime]; $null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]; $null=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics,ContentType=WindowsRuntime]; $null=[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]",
  "$m=[System.WindowsRuntimeSystemExtensions].GetMethods()",
  "$asT=($m|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -like 'IAsyncOperation*' -and $_.GetParameters()[0].ParameterType.Name -notlike '*Progress*'})[0]; $asA=($m|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and !$_.IsGenericMethod})[0]",
  "function Op($o,$t){$k=$asT.MakeGenericMethod($t).Invoke($null,@($o));$k.Wait();$k.Result}",
  "function Act($o){$asA.Invoke($null,@($o)).Wait()}",
  "$f=Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($env:GLAZED_PDF)) ([Windows.Storage.StorageFile])",
  "$d=Op ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($f)) ([Windows.Data.Pdf.PdfDocument])",
  "$e=[Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()",
  "if(!$e){exit 3}",
  "foreach($n in $env:GLAZED_PAGES.Split(',')){$p=$d.GetPage([int]$n-1);$s=New-Object Windows.Storage.Streams.InMemoryRandomAccessStream;$o=New-Object Windows.Data.Pdf.PdfPageRenderOptions;$o.DestinationWidth=1700;Act ($p.RenderToStreamAsync($s,$o));$b=Op ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($s)) ([Windows.Graphics.Imaging.BitmapDecoder]);$i=Op ($b.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap]);$r=Op ($e.RecognizeAsync($i)) ([Windows.Media.Ocr.OcrResult]);[Console]::Out.Write(([string][char]12)+$n+([string][char]10)+(($r.Lines|%{$_.Text}) -join ([string][char]10))+([string][char]10))}",
  "exit 0",
  "",
].join("\n");

/** The words on pages that are photographs, as { pageNumber: text }. Empty when this is
 *  not Windows, or Windows has no reader for his language, or the file will not open. */
export function readScan(pdf, pages) {
  if (process.platform !== "win32" || !pages.length) return {};
  try {
    const out = execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "-"], { input: READ_SCAN, env: { ...process.env, GLAZED_PDF: pdf, GLAZED_PAGES: pages.join(",") }, maxBuffer: 1 << 28, stdio: ["pipe", "pipe", "ignore"], windowsHide: true, timeout: 30 * 60 * 1000 }).toString("utf8");
    return Object.fromEntries(out.split("\f").slice(1).map((s) => [Number(s.slice(0, s.indexOf("\n"))), s.slice(s.indexOf("\n") + 1).trim()]));
  } catch {
    return {};
  }
}

const NO_WORDS = 80; // characters on a page, under which it has nothing to read

/** A PDF as [{ text, scan }], a page each. Git for Windows brings pdftotext, and every
 *  machine the kit runs on has Git. A book that is photographs of its pages has no text
 *  in it at all: 42 of them, the Special Forces medical handbook among them, sat on the
 *  shelf with not a word in the index (2026-12-19). Those are read by machine, and each
 *  page says so, because a machine misreads a digit now and then. */
function pdfPages(bytes, scan = readScan) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "glazed-pdf-"));
  try {
    const p = path.join(dir, "book.pdf");
    fs.writeFileSync(p, bytes);
    const exe = ["C:/Program Files/Git/ucrt64/bin/pdftotext.exe", "C:/Program Files/Git/mingw64/bin/pdftotext.exe"].find((x) => fs.existsSync(x)) || "pdftotext";
    const pages = execFileSync(exe, ["-enc", "UTF-8", p, "-"], { maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"], windowsHide: true }).toString("utf8").split("\f").map((text) => ({ text, scan: false }));
    // pdftotext ends every page with a form feed, so the last piece is no page.
    if (pages.length > 1 && !pages.at(-1).text.trim()) pages.pop();
    const bare = pages.map((x, i) => (x.text.trim().length < NO_WORDS ? i + 1 : 0)).filter(Boolean);
    // A figure or a blank page in a printed book is left alone. Half the book is a scan.
    if (bare.length >= Math.max(1, pages.length / 2)) for (const [n, text] of Object.entries(scan(p, bare))) if (text.length >= NO_WORDS) pages[n - 1] = { text, scan: true };
    return pages;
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

/** Build a book's index. Returns what went in and what did not: `left` pages left out on
 *  purpose (another language, a member's profile), `scanned` pages read by machine off a
 *  photograph, `blank` PDF pages with no words on them, `skipped` pages that would not
 *  open. Passages go in by cluster and then by entry, and pageStart counts on that. */
/** What a small book's own pages call its PDFs, { "bandage.pdf": "Bandaging and Splinting" }.
 *  The military manuals are filed as "surghand" and "milderm", and that was all the
 *  search or his source line had to go on. A link that says "Download" or "Part 2", or is
 *  not in his alphabet, names nothing. */
function linkNames(z, pages) {
  const out = {};
  for (const i of pages)
    for (const m of htmlOf(z, z.entry(i)).matchAll(/<a\b[^>]*href="([^"#?]+\.pdf)(?:[#?][^"]*)?"[^>]*>([\s\S]*?)<\/a>/gi)) {
      const said = plainEntities(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
      let name = m[1].split("/").pop();
      try {
        name = decodeURIComponent(name);
      } catch {}
      if (!(name in out) && said.length >= 12 && said.length <= 140 && /\s/.test(said) && !/[^\u0000-\u024f\u2010-\u2027]/.test(said) && !/^(?:download|click|view|read|open|pdf|part \d|here\b)/i.test(said) && !/\.pdf$/i.test(said)) out[name] = said;
    }
  return out;
}

export function indexBook(file, say = console.log, { scan = readScan } = {}) {
  const z = openZim(file), tmp = dbOf(file) + ".part", kind = kindOf(file);
  fs.rmSync(tmp, { force: true });
  const db = new DatabaseSync(tmp);
  db.exec(`PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF; PRAGMA cache_size=-200000;
    CREATE TABLE info(k TEXT PRIMARY KEY, v TEXT);
    CREATE TABLE p(id INTEGER PRIMARY KEY, e INTEGER, n INTEGER, page INTEGER, title TEXT, body TEXT, scan INTEGER);
    CREATE VIRTUAL TABLE f USING fts5(title, head, body, content='', tokenize='porter unicode61 remove_diacritics 2');`);
  const addP = db.prepare("INSERT INTO p(id,e,n,page,title,body,scan) VALUES(?,?,?,?,?,?,?)");
  const addF = db.prepare("INSERT INTO f(rowid,title,head,body) VALUES(?,?,?,?)");
  const titles = pdfTitles(z);
  let id = 0, pages = 0, skipped = 0, left = 0, blank = 0, scanned = 0;
  // By cluster, not by address: pages packed together are unpacked together, once.
  const list = [];
  if (!kind.map)
    for (const e of z.entries()) {
      if (e.redirect !== undefined || !/[AC]/.test(e.ns)) continue;
      const pdf = e.mime.startsWith("application/pdf");
      if (!pdf && !/^text\/html/.test(e.mime) && !(e.mime === "application/json" && APP_PAGE.test(e.url))) continue;
      if (kind.qa && !/^questions\/\d+\//.test(e.url)) continue;
      if (kind.leave?.test(e.url)) left++;
      else list.push({ i: e.i, c: e.cluster, pdf });
    }
  list.sort((a, b) => a.c - b.c || a.i - b.i);
  // Only where it is quick: a library of PDFs has a few pages that list them.
  const web = list.filter((x) => !x.pdf);
  const linked = list.length > web.length && web.length <= 3000 ? linkNames(z, web.map((x) => x.i)) : {};
  db.exec("BEGIN");
  for (const item of list) {
    const e = z.entry(item.i);
    try {
      if (item.pdf) {
        // Appropedia and Energypedia name every PDF "null", and 5,554 passages carried it.
        const name = path.basename(e.url), plain = decodeURIComponent(name.replace(/%(?![0-9a-f]{2})/gi, "%25")).replace(/\.pdf$/i, "").replace(/[_+]+/g, " ").trim();
        const title = titles[name] || linked[name] || (!e.title || e.title === e.url || /^null$/i.test(e.title) ? plain : e.title);
        if (LEAVE_OUT.test(title)) continue;
        const sheets = pdfPages(z.read(e), scan);
        if (kind.tongues && !english(sheets.map((s) => s.text).join("\n"))) {
          left++;
          continue;
        }
        sheets.forEach((sheet, page) => {
          if (sheet.text.trim().length < NO_WORDS) return void blank++;
          if (sheet.scan) scanned++;
          cut(sheet.text.replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n")).forEach((body, n) => {
            if (body.length < 80) return;
            addP.run(++id, e.i, n, page + 1, title, body, sheet.scan ? 1 : null);
            addF.run(id, title, "", body);
          });
        });
      } else {
        const title = titleOf(z, e);
        if (LEAVE_OUT.test(title)) continue;
        const parts = passagesOf(htmlOf(z, e), kind);
        if (kind.tongues && !english(parts.map((x) => x.body).join("\n"))) {
          left++;
          continue;
        }
        parts.forEach(({ head, body }, n) => {
          addP.run(++id, e.i, n, null, title, null, null);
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
  for (const [k, v] of Object.entries({ format: FORMAT, size: fs.statSync(file).size, title: meta(z, "Title") || path.basename(file, ".zim"), what: meta(z, "Description"), date: meta(z, "Date"), pages, passages: id, skipped, left, blank, scanned })) put.run(k, String(v));
  db.close();
  z.close();
  // A map or a set of videos has no words to find. It still goes on the shelf, to open.
  fs.renameSync(tmp, dbOf(file));
  return { pages, passages: id, skipped, left, blank, scanned };
}

/** Index files in the folder that nothing reads now: built an older way, or for a book
 *  that is gone. They are safe to delete, and are never deleted without being asked. */
export function oldIndexes(dir) {
  if (!fs.existsSync(dir)) return [];
  const all = fs.readdirSync(dir), live = new Set(all.filter((f) => f.endsWith(".zim")).map((f) => path.basename(dbOf(f))));
  return all.filter((f) => f.endsWith(".db") && !live.has(f)).map((f) => path.join(dir, f));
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

// "can" is not in this list. It was, and "can green beans safely" lost the one word that
// mattered: the first page on canning came ninth.
const DULL = new Set("the a an and or of to in on at for with from by is are was be it its this that how what when where why who which do does did could should would will i my me you your we our he she his her they them their if not no so into out up off about get have has had there some any".split(" "));
export const terms = (q) => [...new Set((q.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter((w) => w.length > 1 && !DULL.has(w)))];
const stem = (t) => (t.length > 5 ? t.slice(0, -2) : t);

const BIG = 400_000; // passages, over which a book gives its best 30 and not its best 12
const COUNT_TO = 3_000_000; // counting a word stops here: past it, the word is simply common
const RARE = 7; // a word's weight when it is in about one passage in a thousand, or fewer
// The settings of a search, measured on the 61 test questions of 2026-12-19. A test or a
// bench passes its own to openLibrary to try another.
const SET = {
  ways: 7, // ways of asking that one question is searched
  share: 20, least: 3000, most: 60_000, // passages ranked in one book: a twentieth of it, between these
  // Passages opened and read, of the thousand or so the books offer. Once each way of
  // asking sent its own nearest, the number stopped mattering: with all 29 books the right
  // page was among the 24 for 14 of 20 known pages at 160, 200, 250, 400 and 600. Opening
  // is the slow part, so it is the low end: a search took 1.4 seconds at 200, 1.7 at 400.
  read: 200,
  own: 2, // what his own words count for, beside 1 for a search the AI wrote
  spread: 6, // how fast a place further down an order counts for less
  door: 0.2, // a head start for the page his own name for a thing opens
  // A guidance book's passage counts for half as much again, and its best two for each
  // way of asking are always opened. With both, its pages were among the 24 on 17 of the
  // 61 questions and on 4 without. All but three of the 52 pages were on the subject, and
  // a question about a web page, a car or baseball got none. One more known page was
  // found (15 of 20) and none was lost. Places kept for them by rule were tried first:
  // those filled with medicine pages on a question about an oil change.
  guide: 1.5, sure: 2,
};
// The same pages under two covers: the medical encyclopedia is the full one's pages
// again, and the big survival library holds the four small ones.
const FAMILY = /^(?:wikipedia|zimgit)(?=[_-])/;
// Guidance an agency or a service wrote, and the manuals: Ready.gov, the NHS medicines,
// the Army's medical manuals, the survival library. A forum thread repeats the question
// in its title and these do not, so on wording alone they lost their places: over the
// 61 test questions Ready.gov and the NHS had 8 pages among those returned before the
// rework of 2026-12-22 and none after it, and one answer lost the four hours food keeps
// in a fridge with the power out. A new book of this kind gets its name added here.
const GUIDES = /^(?:ready\.gov|nhs\.uk|irp\.fas\.org|zimgit-)/;
// The books that keep other names for their pages.
const DOORS = /^(?:wikipedia|wikibooks|wikivoyage)_/;

/** The part of a passage to show when pages are being chosen: the stretch with the most
 *  of the asked words in it. The opening 260 characters of a passage that starts halfway
 *  through an answer said nothing about what was further down. */
export function peekOf(body, words, weigh = () => 1, size = 280) {
  const flat = body.replace(/\s+/g, " ").trim();
  if (flat.length <= size) return flat;
  const low = flat.toLowerCase(), spots = [];
  for (const t of words) for (let s = stem(t), i = low.indexOf(s); i >= 0 && spots.length < 300; i = low.indexOf(s, i + s.length)) spots.push({ i, t });
  spots.sort((a, b) => a.i - b.i);
  const worth = (from) => [...new Set(spots.filter((s) => s.i >= from && s.i < from + size - 30).map((s) => s.t))].reduce((n, t) => n + weigh(t), 0);
  // The opening unless a later stretch has clearly more, and then the last of the best
  // ones: that is the one that starts on his words and not 200 characters before them.
  const first = worth(0);
  let at = 0, best = first * 1.2;
  for (const s of spots) {
    const v = worth(s.i);
    if (v > first * 1.2 && v >= best) (best = v), (at = s.i);
  }
  if (!at) return flat.slice(0, size);
  const from = flat.lastIndexOf(" ", Math.max(0, at - 30)) + 1;
  return `... ${flat.slice(from, from + size)}`;
}

/** Words that are on the page itself, to open the page at this passage. The heading over
 *  an answer ("Answer (12 votes)") is ours and is on no page, so an answer is found by
 *  its opening words. */
export function placeOf(p) {
  const leaf = (p.head || "").split(" > ").at(-1);
  if (!/^Answer(?: \(|$)/.test(leaf) || !kindOf(`${p.book}.zim`).qa) return leaf;
  const line = p.body.split("\n").find((l) => l.trim().split(/\s+/).length >= 6) || "";
  return line.trim().split(/\s+/).slice(0, 6).join(" ");
}

/** The books in a folder, open. `unread` names the ones on the shelf with no index this
 *  code can use: they were left out without a word until 2026-12-22. */
export function openLibrary(dir, settings = {}) {
  const set = { ...SET, ...settings };
  const books = [], unread = [];
  if (fs.existsSync(dir)) {
    // One copy of a book: the newest that has its index. A newer copy put beside the old
    // one meant both were searched, and every page came up twice.
    const newest = new Map();
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".zim")).sort()) {
      if (indexed(path.join(dir, f))) newest.set(f.replace(/_\d{4}-\d\d[a-z]?\.zim$/, ""), f);
      else unread.push(f.replace(/\.zim$/, ""));
    }
    for (const f of [...newest.values()].sort()) {
      const file = path.join(dir, f), db = new DatabaseSync(dbOf(file), { readOnly: true });
      const info = Object.fromEntries(db.prepare("SELECT k, v FROM info").all().map((r) => [r.k, r.v]));
      books.push({
        key: f.replace(/\.zim$/, ""), title: info.title, what: info.what, date: info.date, pages: Number(info.pages), passages: Number(info.passages), scanned: Number(info.scanned) || 0,
        db, zim: openZim(file), kind: kindOf(file), guide: GUIDES.test(f), cuts: new Map(),
        row: db.prepare("SELECT * FROM p WHERE id=?"),
        top: db.prepare("SELECT rowid AS id, bm25(f, 5, 3, 1) AS s FROM f WHERE f MATCH ? ORDER BY s LIMIT ?"),
        many: db.prepare(`SELECT count(*) AS n FROM (SELECT 1 FROM f WHERE f MATCH ? LIMIT ${COUNT_TO})`),
      });
    }
  }

  // How many passages have a word, book by book. Counting "one" in the full Wikipedia
  // takes two seconds, so each word is counted once and the count kept beside the books.
  const tally = path.join(dir, `counts.v${FORMAT}.json`), made = books.map((b) => `${b.key}:${b.passages}`).join();
  const counts = Object.create(null);
  let fresh = false;
  try {
    const j = JSON.parse(fs.readFileSync(tally, "utf8"));
    if (j.made === made) for (const [k, v] of Object.entries(j.n)) counts[k] = Object.assign(Object.create(null), v);
  } catch {}
  const count = (b, t) => {
    const mine = (counts[b.key] ||= Object.create(null));
    if (mine[t] === undefined) {
      try {
        mine[t] = b.many.get(`"${t}"`).n;
      } catch {
        mine[t] = 0;
      }
      fresh = true;
    }
    return mine[t];
  };
  const keep = () => {
    if (!fresh) return;
    fresh = false;
    try {
      fs.writeFileSync(`${tally}.part`, JSON.stringify({ made, n: counts }));
      fs.renameSync(`${tally}.part`, tally);
    } catch {}
  };

  // A page is cut once for all the passages wanted from it.
  const cutPage = (b, e) => {
    let it = b.cuts.get(e.i);
    if (!it) {
      it = passagesOf(htmlOf(b.zim, e), b.kind);
      b.cuts.set(e.i, it);
      if (b.cuts.size > 40) b.cuts.delete(b.cuts.keys().next().value);
    }
    return it;
  };
  const passage = (b, p) => {
    const e = b.zim.entry(p.e);
    const it = p.body === null ? cutPage(b, e)[p.n] : { head: "", body: p.body };
    if (!it) return null;
    // A Q&A page opens with "Asked May 27 '25 at 21:01 Active ... Viewed 317 times 1".
    const body = it.body.replace(/^\s*Asked\s+\w{3} \d{1,2} ['’]\d\d at [\d:]+\s+(?:Active|Modified)\s+\w{3} \d{1,2} ['’]\d\d at [\d:]+\s+Viewed\s+[\d.,]+k?\s+times?\s+-?\d+\s+/, "");
    const safe = body.split("\n").filter((l) => !HARMFUL.test(l)).join("\n");
    return { id: p.id, book: b.key, bookTitle: b.title, title: p.title, head: it.head, body: safe, page: p.page, url: e.url, ns: e.ns, ...(p.scan ? { scan: true } : {}), ...(b.kind.british ? { british: true } : {}) };
  };

  /** The first passage of a page, or the one under a heading on it. Passages went into
   *  the index in the order the book is packed, so a page is found by halving. */
  function pageStart(b, e, heading = "") {
    let lo = 1, hi = b.passages;
    while (lo < hi) {
      const mid = (lo + hi) >> 1, at = b.zim.entry(b.row.get(mid).e);
      if (at.cluster < e.cluster || (at.cluster === e.cluster && at.i < e.i)) lo = mid + 1;
      else hi = mid;
    }
    const p = b.passages ? b.row.get(lo) : null;
    if (!p || p.e !== e.i) return null;
    if (!heading || p.body !== null) return p;
    const n = cutPage(b, e).findIndex((x) => x.head.split(" > ").at(-1).toLowerCase() === heading.toLowerCase());
    const under = n > 0 ? b.row.get(p.id + n) : null;
    return under && under.e === e.i ? under : p;
  }

  /** Other names for things. The encyclopedias keep millions of forwarding addresses:
   *  "Heart attack" sends the reader to Myocardial infarction, "Zoloft" to Sertraline,
   *  "GFCI" to Residual-current device. His words are tried against them, four at a time
   *  down to one, and each page they lead to goes among the candidates. A word search
   *  cannot find these: the page never uses his word in its name, and the name counts
   *  five times what the text does. */
  function doors(texts) {
    const out = new Map(), tried = new Set();
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    for (const text of texts) {
      const w = (text.match(/[\p{L}\p{N}][\p{L}\p{N}'\u2019-]*/gu) || []).slice(0, 30);
      for (let n = Math.min(4, w.length); n >= 1; n--)
        for (let i = 0; i + n <= w.length; i++) {
          const g = w.slice(i, i + n), low = g.map((x) => x.toLowerCase()), said = low.join(" ");
          if (tried.has(said) || DULL.has(low[0]) || DULL.has(low.at(-1)) || (n === 1 && said.length < 4)) continue;
          tried.add(said);
          const forms = new Set([cap(low.join("_")), low.map(cap).join("_"), cap(g.join("_")), ...(n === 1 ? [said.toUpperCase()] : [])]);
          for (const b of books) {
            if (!DOORS.test(b.key)) continue;
            for (const form of forms) {
              try {
                let e = b.zim.at(`C/${form}`) || b.zim.at(`A/${form}`), sent = false, heading = "";
                if (!e) continue;
                if (e.redirect !== undefined) (sent = true), (e = b.zim.follow(e));
                if (!e || !/^text\/html/.test(e.mime)) continue;
                // A page of one line that only sends the reader on, often to a section.
                let raw = b.zim.read(e);
                const on = raw.length < 3000 && raw.toString("utf8").match(/http-equiv=["']?refresh[^>]*url=['"]?([^'">]+)/i);
                if (on) {
                  const [to, mark] = decodeURIComponent(on[1].replace(/^\.\//, "")).split("#");
                  e = b.zim.find(`${e.ns}/${to}`);
                  if (!e) continue;
                  sent = true;
                  heading = (mark || "").replace(/_/g, " ");
                  raw = b.zim.read(e);
                }
                // A page that only lists what a word can mean ("Shock may refer to")
                // answers nothing. Wikipedia marks those with this box.
                if (raw.includes("dmbox")) continue;
                // One word that is the page's own name is found by the word search already.
                if ((sent || n > 1) && !out.has(`${b.key}:${e.i}`)) out.set(`${b.key}:${e.i}`, { b, e, said, sent, heading, n });
                break;
              } catch {}
            }
          }
        }
    }
    return [...out.values()].sort((x, y) => y.n - x.n);
  }

  const quoted = (t) => `"${t}"`;
  // How rare a word is in one book, the way the book's own ranking counts it.
  const rare = (b, t) => Math.max(1e-6, Math.log((b.passages - count(b, t) + 0.5) / (count(b, t) + 0.5)));
  /** The search to run in one book, and the most its score could come to. A common word
   *  is in millions of passages, and ranking them all took up to twelve seconds in the
   *  full Wikipedia. So the rare words choose the passages and every word still ranks
   *  them: only so many passages are ranked in a book, however big it is. */
  function matchFor(b, here) {
    const any = here.map(quoted).join(" OR "), sum = (ts) => ts.reduce((n, t) => n + rare(b, t), 0);
    const room = Math.min(set.most, Math.max(set.least, b.passages / set.share));
    const order = [...here].sort((x, y) => count(b, x) - count(b, y)), picked = [];
    let got = 0;
    for (const t of order) {
      if (picked.length && got + count(b, t) > room) break;
      picked.push(t);
      got += count(b, t);
    }
    if (picked.length === here.length) return { sql: any, most: sum(here) };
    // Even the rarest is common: only passages that have the two rarest together.
    if (got > room) return { sql: `(${quoted(order[0])} AND ${quoted(order[1])}) AND (${any})`, most: sum(here) + sum(order.slice(0, 2)) };
    return { sql: `(${picked.map(quoted).join(" OR ")}) AND (${any})`, most: sum(here) + sum(picked) };
  }

  /** The best passages across every book for a few ways of asking, his own words first.
   *
   *  Each book's own ranking only says what is best in that book, and the best a medical
   *  encyclopedia has on "iphone 13 battery" is nonsense. So it goes in two steps. First
   *  every book gives its best few, each with how near it came to the most that book
   *  could have scored: a book that lacks a word he used cannot come near. Only the
   *  nearest are opened and read, because opening a page is the slow part. Those are
   *  judged against each other by which of the asked words they really have, the rare
   *  ones counting most and a word in the title counting double.
   *
   *  Then each way of asking puts them in its own order, and a passage is placed by how
   *  high it stands in those orders, his own words counting double. Adding them up any
   *  other way let four searches the AI wrote outvote the one thing he typed: his words
   *  alone found 9 of 17 known pages, and with the AI's searches beside them, 5.
   *
   *  Each hit carries `peek`, the stretch of it to show when pages are chosen, and `said`
   *  when his own name for the page led to it. */
  function search(queries, want = 12) {
    const texts = queries.filter((q) => typeof q === "string" && q.trim()), asked = [];
    const ask = (ts) => void (ts.length && asked.length < set.ways && !asked.some((a) => a.join() === ts.join()) && asked.push(ts));
    texts.forEach((q) => ask(terms(q)));
    if (!asked.length || !books.length) return [];
    const total = books.reduce((n, b) => n + b.passages, 0) || 1, weights = new Map();
    const weigh = (t) => {
      if (!weights.has(t)) weights.set(t, Math.log(1 + total / (1 + books.reduce((n, b) => n + count(b, t), 0))));
      return weights.get(t);
    };
    const found = new Map();
    const note = (b, id, place, q, near, said) => {
      const k = `${b.key}:${id}`, hit = found.get(k) || { b, id, place, near: [] };
      hit.place = Math.min(hit.place, place);
      if (q >= 0) hit.near[q] = near;
      if (b.guide && q >= 0 && place < set.sure) hit.sure = true;
      if (said !== undefined) (hit.door = true), (hit.said = said);
      found.set(k, hit);
    };
    // One common word is a door to nothing: "tigers" forwards to the animal.
    for (const d of doors(texts).filter((x) => x.n > 1 || weigh(x.said) >= RARE).slice(0, 5)) {
      try {
        const p = pageStart(d.b, d.e, d.heading);
        if (!p) continue;
        note(d.b, p.id, 0, -1, 1, d.sent ? d.said : "");
        // The page's own name is what the other books call it too.
        if (d.sent) ask(terms(d.e.title));
      } catch {}
    }
    asked.forEach((ts, q) => {
      const whole = ts.reduce((n, t) => n + weigh(t), 0);
      for (const b of books) {
        if (!b.passages) continue;
        const here = ts.filter((t) => count(b, t) > 0);
        // A book without the words that matter has nothing to say on this one.
        if (here.reduce((n, t) => n + weigh(t), 0) < whole * 0.4) continue;
        const m = matchFor(b, here);
        // 2.2 is the most one word can add. A word the book has nowhere counts as its rarest.
        const most = 2.2 * (m.most + (ts.length - here.length) * Math.log(2 * b.passages + 1));
        try {
          b.top.all(m.sql, b.passages > BIG ? 30 : 12).forEach(({ id, s }, place) => note(b, id, place, q, -s / most));
        } catch {}
      }
    });
    keep();
    const all = [...new Set(asked.flat())], read = [];
    // Which to open. How near a passage came only compares within one way of asking: two
    // words are easy to come near and his whole sentence is not, so one list of the
    // nearest filled up with the AI's short searches. With the full Wikipedia on the
    // shelf that cost 4 of the 12 known pages found without it. So each way of asking
    // sends its own nearest in turn, his own words two at a time.
    // A guidance book's best for each way of asking are opened on top of those: they are
    // few, and by nearness alone the forums and the encyclopedia took every turn.
    const pool = [...found.values()], open = new Set(pool.filter((h) => h.door || h.sure)), most = set.read + pool.filter((h) => h.sure).length;
    const lines = asked.map((_, q) => pool.filter((h) => h.near[q] !== undefined).sort((x, y) => y.near[q] - x.near[q])), at = lines.map(() => 0);
    for (let more = true; more && open.size < most; ) {
      more = false;
      lines.forEach((line, q) => {
        for (let n = q ? 1 : set.own; n > 0 && at[q] < line.length && open.size < most; more = true) {
          const h = line[at[q]++];
          if (!open.has(h)) open.add(h), n--;
        }
      });
    }
    for (const h of open) {
      let x = null;
      // A page that will not open is passed over. It used to stop the whole question.
      try {
        x = passage(h.b, h.b.row.get(h.id));
      } catch {}
      if (!x) continue;
      const top = `${x.title} ${x.head}`.toLowerCase(), low = x.body.toLowerCase();
      // A page of parts for sale has every word in its title and nothing to say.
      const thin = Math.min(1, 0.6 + x.body.length / 1000);
      const fits = asked.map((ts) => (thin * ts.reduce((n, t) => n + weigh(t) * (top.includes(stem(t)) ? 2 : low.includes(stem(t)) ? 1 : 0), 0)) / ts.reduce((n, t) => n + 2 * weigh(t), 0));
      read.push({ ...x, ...(h.said ? { said: h.said } : {}), fits, place: h.place, guide: !!h.b.guide, score: h.said ? set.door : 0 });
    }
    asked.forEach((ts, q) => {
      const order = read.filter((x) => x.fits[q] > 0).sort((x, y) => y.fits[q] - x.fits[q] || x.place - y.place);
      order.forEach((x, at) => (x.score += (q ? 1 : set.own) / (set.spread + at)));
    });
    for (const x of read) if (x.guide) x.score *= set.guide;
    // Two passages from one page at most: five views of one article is one view. And a
    // passage once, whichever book it is in: one place in eight went to an exact repeat.
    const perPage = Object.create(null), seen = new Set();
    const ranked = read.sort((x, y) => y.score - x.score).filter((x) => {
      const family = x.book.match(FAMILY)?.[0], page = family ? `${family}/${x.title}/${x.page || ""}` : `${x.book}/${x.url}/${x.page || ""}`;
      const start = x.body.replace(/\s+/g, " ").slice(0, 160).toLowerCase();
      if (seen.has(start) || (perPage[page] = (perPage[page] || 0) + 1) > 2) return false;
      seen.add(start);
      return true;
    });
    return ranked.slice(0, want).map(({ fits, place, guide, ...x }) => ({ ...x, peek: peekOf(x.body, all, weigh) }));
  }

  /** The passage that follows this one on the same page or in the same book, or null. */
  function next(x) {
    try {
      const b = books.find((k) => k.key === x.book), now = b.row.get(x.id), p = b.row.get(x.id + 1);
      return p && p.e === now.e ? passage(b, p) : null;
    } catch {
      return null;
    }
  }
  return { books, unread, search, next, close: () => (keep(), books.forEach((b) => { b.db.close(); b.zim.close(); })) };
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

/** The phone numbers in the answer that nothing in front of it gave, as the answer wrote
 *  them. Asked for the power company's outage line it gave 800-477-6200 from memory, a
 *  number that looks right and is not theirs, on 2026-12-19 and again on 2026-12-23
 *  after it was told never to guess one. `given` is everything a number may fairly come
 *  from: the pages, the steps on screen, his files, his own words.
 *
 *  Only the digits are compared, so "(800) 477-5050" on a page covers "1-800-477-5050"
 *  in the answer. A seven-digit number, or ten digits run together, counts only in a
 *  line about calling, or every part number would set this off. 911 and the other
 *  three-digit lines are never matched: they are the same everywhere. A number with 555
 *  in it is one nobody can be reached on, the kind written into a sample, and is left
 *  alone: asked for a contact card to copy, it filled one with seven of them. */
export function strayPhones(text, given) {
  const CALL = /\b(?:call(?:s|ed|ing)?|phone|dial|text|hotline|helpline|tel|fax)\b/i;
  const have = given.replace(/[\s().+\u00a0\u2010-\u2015-]/g, "");
  const sample = (k) => (k.length === 7 ? /^555/ : k.length === 10 ? /^(?:555|\d{3}555)/ : /(?!)/).test(k);
  const out = new Map();
  for (let line of text.split("\n")) {
    const take = (re, key) => {
      line = line.replace(re, (m) => {
        const k = key(m.replace(/\D/g, ""));
        if (k && !sample(k) && !have.includes(k) && !out.has(k)) out.set(k, m.trim());
        return k ? " ".repeat(m.length) : m;
      });
    };
    take(/(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}\b/g, (d) => d.slice(-10));
    // Another country's number: the digits after the plus sign, eight or more of them.
    take(/\+\d{1,3}(?:[\s.-]?\(?\d{1,4}\)?){2,5}/g, (d) => (d.length === 11 && d[0] === "1" ? d.slice(1) : d.length >= 8 && d.length <= 15 ? d : ""));
    if (!CALL.test(line)) continue;
    take(/\b1?\d{10}\b/g, (d) => d.slice(-10));
    take(/(?<![\d.-])\d{3}[.-]\d{4}\b(?![.-]?\d)/g, (d) => d);
  }
  return [...out.values()];
}

#!/usr/bin/env node
/**
 * The shelf of offline books behind "Ask anything" in the chat window.
 *
 *   local.mjs books                      what is on the shelf; index any book that is new
 *   local.mjs books add <folder/name>..  download from the Kiwix library, check it arrived
 *                                        whole, index it. The folder and name are the ones
 *                                        at download.kiwix.org/zim, without ".zim"
 *   local.mjs books find "<words>"       try the search
 *   local.mjs books sweep                delete index files that nothing reads any more
 *
 * Books live in <kit>/books: <name>.zim is the book, <name>.v3.db is its word index. To
 * remove a book, close the chat window and delete both. A download that is cut off
 * carries on from where it stopped when the same command is run again. When the index
 * changes shape the number in its name goes up, the books are indexed again beside the
 * old files, and "sweep" clears the old ones away once the new ones are in use.
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { OUT_ROOT } from "./local.mjs";
import { indexBook, indexed, oldIndexes, openLibrary } from "./lib/books.mjs";

const DIR = process.env.GLAZED_BOOKS || path.join(OUT_ROOT, "books");
const FROM = "https://download.kiwix.org/zim";
const size = (n) => (n > 1e9 ? `${(n / 1e9).toFixed(1)} GB` : `${Math.max(1, Math.round(n / 1e6))} MB`);

/** Each request may land on a different mirror, and some of them are slow to answer. */
async function reach(url, opts) {
  for (let left = 4; ; left--) {
    try {
      return await fetch(url, opts);
    } catch {
      if (!left) throw new Error("The Kiwix library did not answer. Check the internet connection and run it again.");
    }
  }
}

async function sha256(file) {
  const h = createHash("sha256");
  for await (const b of fs.createReadStream(file, { highWaterMark: 1 << 22 })) h.update(b);
  return h.digest("hex");
}

function index(file) {
  console.log(`Indexing ${path.basename(file)}`);
  const r = indexBook(file, console.log);
  const n = (x) => x.toLocaleString("en-US");
  // Every count is said out loud. 42 scanned books once went in with not a word read,
  // and the line said nothing was skipped.
  console.log(`  ${n(r.pages)} pages, ${n(r.passages)} passages${r.scanned ? `, ${n(r.scanned)} scanned pages read by machine` : ""}${r.blank ? `, ${n(r.blank)} PDF pages with no words on them` : ""}${r.left ? `, ${n(r.left)} pages left out (another language, a profile, a thing for sale)` : ""}${r.skipped ? `, ${n(r.skipped)} pages that would not open` : ""}`);
}

async function add(what) {
  if (!/^[a-z0-9_-]+\/[\w.-]+$/i.test(what)) throw new Error(`"${what}" should look like ifixit/ifixit_en_all_2026-12`);
  const name = `${path.posix.basename(what).replace(/\.zim$/, "")}.zim`, url = `${FROM}/${path.posix.dirname(what)}/${name}`;
  const file = path.join(DIR, name), part = `${file}.part`;
  if (!fs.existsSync(file)) {
    const res = await reach(`${url}.sha256`);
    const want = res.ok ? (await res.text()).trim().slice(0, 64) : "";
    if (!/^[0-9a-f]{64}$/.test(want)) throw new Error(`The Kiwix library has no book at ${url}`);
    const head = await reach(url, { method: "HEAD" });
    const bytes = Number(head.headers.get("content-length"));
    const free = fs.statfsSync(DIR), room = free.bavail * free.bsize, have = fs.existsSync(part) ? fs.statSync(part).size : 0;
    // The index is about a sixth of the book, and the computer needs room to breathe.
    if (bytes * 1.2 - have > room - 30e9) throw new Error(`${name} is ${size(bytes)} and there is only ${size(room)} free. Nothing was downloaded.`);
    console.log(`Downloading ${name}, ${size(bytes)}${have ? `, ${size(have)} already here` : ""}`);
    if (have < bytes && spawnSync("curl", ["-sS", "-L", "--fail", "--retry", "20", "--retry-delay", "10", "--retry-all-errors", "-C", "-", "-o", part, url], { stdio: "inherit", windowsHide: true }).status !== 0) throw new Error(`The download of ${name} stopped early. Run the same command to carry on.`);
    if ((await sha256(part)) !== want) throw new Error(`${name} did not arrive whole. Delete ${part} and run it again.`);
    fs.renameSync(part, file);
  }
  if (!indexed(file)) index(file);
}

async function books([verb, ...rest]) {
  fs.mkdirSync(DIR, { recursive: true });
  if (verb === "add") {
    let bad = 0;
    for (const b of rest) await add(b).catch((e) => (bad++, console.error(e.message)));
    if (bad) process.exitCode = 1;
  } else if (verb === "find") {
    const lib = openLibrary(DIR);
    for (const h of lib.search(rest, 8)) console.log(`${h.bookTitle}: ${h.title}${h.said ? ` (the book's name for "${h.said}")` : ""}${h.head ? `, ${h.head}` : ""}${h.page ? `, page ${h.page}` : ""}${h.scan ? " (scanned)" : ""}\n    ${h.peek.slice(0, 200)}`);
    lib.close();
    return;
  } else if (verb === "sweep") {
    // A chat window still running the older version holds its index files open, and
    // Windows will not delete an open file. Those are left, and said.
    const old = oldIndexes(DIR), kept = [];
    for (const f of old) {
      try {
        fs.rmSync(f, { force: true });
      } catch {
        kept.push(path.basename(f));
      }
    }
    const gone = old.length - kept.length;
    console.log(old.length ? `Deleted ${gone} old index file${gone === 1 ? "" : "s"}.` : "No old index files to delete.");
    if (kept.length) console.log(`${kept.length} could not be deleted because something has them open. Close the chat window and run this again: ${kept.join(", ")}`);
    return;
  }
  for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith(".zim"))) if (!indexed(path.join(DIR, f))) index(path.join(DIR, f));
  const lib = openLibrary(DIR);
  console.log(lib.books.length ? `\nOn the shelf, in ${DIR}:` : `No books yet in ${DIR}.`);
  for (const b of lib.books) console.log(`  ${b.title}, ${b.date}. ${size(fs.statSync(path.join(DIR, `${b.key}.zim`)).size)}. ${b.what}`);
  if (lib.unread.length) console.log(`\nNot searched, because the index is missing or did not finish: ${lib.unread.join(", ")}`);
  lib.close();
  const old = oldIndexes(DIR);
  if (old.length) console.log(`\n${old.length} old index file${old.length === 1 ? "" : "s"} (${size(old.reduce((n, f) => n + fs.statSync(f).size, 0))}) that nothing reads now. Once the chat window is running this version, clear them with: local.mjs books sweep`);
}

await books(process.argv.slice(2));

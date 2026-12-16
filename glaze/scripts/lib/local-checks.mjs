/**
 * Checks on a local model's draft that need no model: the made-up-facts check, how
 * much of an approved piece a draft covers, and the practice score. Used by
 * glaze/scripts/local.mjs (`run`, `check --facts`, `practice`).
 *
 * WHY IT EXISTS. Kevin, 2026-12-12, asked how the kit could be improved so the
 * local models benefit. Their worst habit is filling a gap with a plausible detail:
 * a price nobody quoted, a deadline nobody set, a name from an example. The house
 * brief forbids it, and a model that breaks the rule is the wrong judge of whether
 * it did. So this is plain matching. Every number, price, date, day, time, phone
 * number, link and name in the draft is looked up in what the job was given. A
 * model cannot talk its way past it, and it costs no memory on the card.
 *
 * WHAT COUNTS AS GIVEN. Two sources, with different weight:
 *   allowed  the request itself: today's date, FACTS (files, the client file, the
 *            menu prices, Claude's notes) and TASK. Anything here supports anything.
 *   vocab    the house brief and the task card, with the card's quoted examples
 *            taken out. Their words support a name ("Launch", "Kevin Hershock",
 *            "Glazed Web") and a spelled-out number ("thirty days' notice"), never
 *            a figure: the house brief's own examples carry "$7.80", and a figure
 *            copied from an example is exactly what this is here to catch.
 * Finished samples (glaze/local-ai/samples) are in neither, so a detail lifted from
 * a sample is flagged like any other.
 *
 * TWO LEVELS, the same two the writing checker uses.
 *   hard  a price, a figure over twelve, a date, a day ("Friday", "tomorrow"), a clock time,
 *         a phone number, an email address, or a link to a site the request never
 *         names. These are facts or they are wrong.
 *   read  a name the request never uses, a small count ("3 pages", "two sites"),
 *         a link on a known site whose page the request does not give. Often a fair
 *         reading of the facts, so a person looks.
 *
 * WHAT IT CANNOT SEE. A wrong claim made only of ordinary words ("you have no
 * website"), a figure that is in the facts but attached to the wrong thing, a name
 * that opens a sentence. It lowers the count of inventions; Kevin's read stays.
 *
 * Usage (as a module):
 *   import { checkFacts, coverage, score, stripExamples } from "./lib/local-checks.mjs";
 *   checkFacts(draft, allowed, vocab)        -> { hard: [...], read: [...] }
 *   coverage(draft, approved, factsText)     -> { want, got, missed }
 *   score({ draft, approved, facts, vocab, tells, never }) -> { total, parts, ... }
 * Tests: node --test glaze/scripts/lib/local-checks.test.mjs
 */

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH = "(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const DAY_FULL = "(Sun|Mon|Tues|Wednes|Thurs|Fri|Satur)days?";
const DAY_SHORT = "(Sun|Mon|Tues?|Wed|Thu(?:rs?)?|Fri|Sat)";
const DAY_TAIL = "(?:day|sday|nesday|urday)?s?";
// "5 pm", "5pm", "5 p.m." The closing period of "p.m." belongs to it; a sentence's does not.
const MERIDIEM = "(?:[ap]m\\b|[ap]\\.m\\.)";
const ONES = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const BIG = { hundred: 100, thousand: 1000, million: 1000000 };
const TLD = "com|org|net|io|co|us|edu|gov|app|dev|shop|store|menu|info|biz|eth|ai";
// Capitalized words that are never a name. Days and months are dates, checked as dates.
const NOT_NAMES = new Set(
  ("i i'm i'll i've i'd ok mr mrs ms dr st ave rd am pm " + "sunday monday tuesday wednesday thursday friday saturday " + "january february march april may june july august september october november december").split(" "),
);

/** Curly quotes, long dashes and hard spaces read the same as their plain forms. */
const tidy = (s) =>
  String(s || "")
    .replace(/\r\n/g, "\n")
    .replace(/[\u2018\u2019\u2032]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/\u00A0/g, " ");

/** Lowercased, with the parts of a web address nobody means stripped, for "is this
 *  link in the request" as a plain substring test. */
const flat = (s) => tidy(s).toLowerCase().replace(/https?:\/\//g, "").replace(/\bwww\./g, "");

/** The part of a draft that makes claims: no "Missing facts" list (it names what is
 *  absent), no bracketed placeholders, no list numbering, no markdown marks. */
export function bodyOf(draft) {
  return tidy(draft)
    .split(/\n#*\s*\**missing facts(?:\**:|\**\s*\n)/i)[0]
    .replace(/\[[^\]\n]*\]/g, " ")
    .replace(/^\s*(?:[-*>]\s*)*\(?0?\d{1,2}[.)]\s+/gm, "")
    .replace(/[*_`]/g, "");
}

/** A task card without its worked examples. The "Good" and "Bad" sections and every
 *  quoted line are examples about some other business, so their names must not
 *  count as given. The rules and the word-for-word paragraphs stay. */
export function stripExamples(card) {
  return tidy(card)
    .split(/\n(?=## )/)
    .filter((sec) => !/^## (good|bad)\b/i.test(sec))
    .join("\n")
    .split("\n")
    .filter((l) => !/^\s*>/.test(l))
    .join("\n");
}

const num = (v) => `num:${Number(v)}`;
const dayKey = (s) => `day:${s.slice(0, 3).toLowerCase()}`;
const clock = (h, m) => `time:${((Number(h) + 11) % 12) + 1}:${String(m || 0).padStart(2, "0")}`;

/** Every checkable thing in a text, as key -> the words that carried it.
 *  `loose` is for the side being matched against (the request): it also takes
 *  lowercase months and bare three-letter days, because reading too much into the
 *  request only makes the check kinder, and reading too little makes it cry wolf.
 *  Each pattern blanks what it matched, so "December 11, 2026" is one date and one
 *  year, and its "11" is never also a loose number. */
export function facts(text, { loose = false } = {}) {
  let t = loose ? tidy(text) : bodyOf(text);
  const out = new Map();
  const put = (key, kind, shown) => {
    if (!out.has(key)) out.set(key, { key, kind, shown: String(shown).trim() });
  };
  const take = (re, fn) => {
    t = t.replace(re, (...m) => {
      fn(...m);
      return " ".repeat(m[0].length);
    });
  };

  take(/\b[\w.+-]+@(?:[\w-]+\.)+[a-z]{2,}\b/gi, (m) => put(`email:${m.toLowerCase()}`, "email address", m));
  const link = (m) => {
    const u = flat(m).replace(/[.,;:!?'")\]]+$/, "").replace(/\/$/, "");
    if (u) put(`url:${u}`, "link", m.replace(/[.,;:!?'")\]]+$/, ""));
  };
  take(/\bhttps?:\/\/[^\s<>()[\]"']+/gi, link);
  take(new RegExp(`\\b(?:[a-z0-9-]+\\.)+(?:${TLD})\\b(?:\\/[^\\s<>()\\[\\]"',]*)?`, "gi"), link);
  take(/(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g, (m) => put(`phone:${m.replace(/\D/g, "").slice(-10)}`, "phone number", m));

  // Dates. A year is kept apart from its day so "December 16, 2025" against facts
  // that say 2026 fails on the year alone.
  const date = (mon, day, year, shown) => {
    const mm = String(mon).padStart(2, "0");
    if (day) put(`date:${mm}-${String(Number(day)).padStart(2, "0")}`, "date", shown);
    else put(`month:${mm}`, "month", shown);
    if (year) put(num(year), "year", year);
    if (day && year) put(`full:${year}-${mm}-${String(Number(day)).padStart(2, "0")}`, "full date", shown);
  };
  const monthOf = (s) => MONTHS.indexOf(s.slice(0, 3).toLowerCase()) + 1;
  take(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (m, y, mo, d) => date(Number(mo), d, y, m));
  take(/\b(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})\b/g, (m, mo, d, y) => date(Number(mo), d, y.length === 2 ? `20${y}` : y, m));
  const flags = loose ? "gi" : "g";
  take(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH}\\b\\.?(?:,?\\s+(\\d{4}))?`, flags), (m, d, mo, y) => date(monthOf(mo), d, y, m));
  take(new RegExp(`\\b${MONTH}\\b\\.?(?:\\s+(\\d{1,2})(?:st|nd|rd|th)?(?![\\d:]|\\s?[ap]\\.?m\\b))?(?:,?\\s+(\\d{4}))?`, flags), (m, mo, d, y) => {
    // "May" alone is usually the verb. It is a month when a day or a year follows.
    if (/^may$/i.test(mo) && !d && !y && !loose) return;
    date(monthOf(mo), d, y, m);
  });

  // A day by reference. "This week" is left out: it is too often a manner of speaking.
  // "Today" can be one too, so it is only ever something to read.
  take(/\b(today|tom+or+ow|tmrw|tmr|tmw|yesterday|tonight|last night|(?:next|last) (?:week|month))\b/gi, (m) => put(`when:${/^t(?:om|m)/i.test(m) ? "tomorrow" : m.toLowerCase()}`, "day", m));

  // Days of the week. In a draft, the full word or an abbreviation that is plainly
  // one ("Mon-Fri", "Thurs."). "Sat" and "Sun" alone are ordinary words.
  if (loose) {
    // "Monday to Friday" in the facts covers Wednesday.
    const span = new RegExp(`\\b${DAY_SHORT}${DAY_TAIL}\\.?\\s?(?:-|to|through|thru)\\s?${DAY_SHORT}${DAY_TAIL}\\b`, "gi");
    for (const m of t.matchAll(span)) {
      let i = DAYS.indexOf(m[1].slice(0, 3).toLowerCase());
      const end = DAYS.indexOf(m[2].slice(0, 3).toLowerCase());
      for (let n = 0; n < 7 && i !== end; n++, i = (i + 1) % 7) put(`day:${DAYS[i]}`, "day", m[0]);
    }
    take(new RegExp(`\\b${DAY_SHORT}${DAY_TAIL}\\b`, "gi"), (m, d) => put(dayKey(d), "day", m));
  } else {
    take(new RegExp(`\\b${DAY_FULL}\\b`, "g"), (m, d) => put(dayKey(d), "day", m));
    take(new RegExp(`\\b${DAY_SHORT}(?=\\.|\\s?-\\s?${DAY_SHORT})`, "g"), (m, d) => put(dayKey(d), "day", m));
    take(new RegExp(`(?<=-\\s?)${DAY_SHORT}\\b`, "g"), (m, d) => put(dayKey(d), "day", m));
  }

  // Clock times, on a twelve-hour face: "5 pm", "5:00 PM" and "17:00" are one time.
  // The first half of "5 to 9 pm" has no am or pm of its own and still counts.
  take(new RegExp(`\\b(\\d{1,2})(?::(\\d{2}))?\\s?(?:-|to|until)\\s?(\\d{1,2})(?::(\\d{2}))?\\s?${MERIDIEM}`, "gi"), (m, h1, m1, h2, m2) => {
    put(clock(h1, m1), "time", m);
    put(clock(h2, m2), "time", m);
  });
  take(new RegExp(`\\b(\\d{1,2})(?::(\\d{2}))?\\s?${MERIDIEM}`, "gi"), (m, h, mi) => put(clock(h, mi), "time", m));
  take(/\b([01]?\d|2[0-3]):([0-5]\d)\b/g, (m, h, mi) => put(clock(h, mi), "time", m));
  take(/\bnoon\b/gi, (m) => put(clock(12, 0), "time", m));

  // Money and figures. All one kind of key, so "$2,000" matches "2000" in a facts file.
  const val = (whole, frac, mult) => Number(whole.replace(/,/g, "") + (frac || "")) * (mult ? BIG[mult.toLowerCase()] || 1000 : 1);
  take(/\$\s?(\d{1,3}(?:,\d{3})+|\d+)?(\.\d+)?\s?(k|thousand|million)?\b/gi, (m, w, f, mult) => {
    if (w || f) put(num(val(w || "0", f, mult)), "price", m);
  });
  take(/\b(\d{1,2})[\s-]?(?:cents?\b|\u00A2)/gi, (m, c) => put(num(Number(c) / 100), "price", m));
  take(/(?<![\w.,])(\d+(?:\.\d+)?)\s?(?:%|percent\b)/gi, (m, v) => put(num(v), "percentage", m));
  take(/(?<![A-Za-z\d.,#])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?:st|nd|rd|th)?(?!\d)/g, (m, w, f) => {
    const v = val(w, f);
    // A small whole number is usually a count read off the facts ("3 pages").
    put(num(v), Number.isInteger(v) && v <= 12 ? "count" : "figure", m);
  });
  take(/(?<![\w.])\.(\d+)\b/g, (m, f) => put(num(`0.${f}`), "figure", m));

  // Spelled-out numbers. "one" alone is left out: it is rarely a count.
  const ones = Object.keys(ONES).join("|");
  const tens = Object.keys(TENS).join("|");
  const word = (v, shown) => {
    if (!out.has(num(v))) put(`word:${v}`, "count", shown);
  };
  take(new RegExp(`\\b(a|${ones}|${tens})\\s(hundred|thousand|million)\\b`, "gi"), (m, a, b) => word((ONES[a.toLowerCase()] || TENS[a.toLowerCase()] || 1) * BIG[b.toLowerCase()], m));
  take(new RegExp(`\\b(${tens})(?:[-\\s](${ones}))?\\b`, "gi"), (m, a, b) => word(TENS[a.toLowerCase()] + (b ? ONES[b.toLowerCase()] : 0), m));
  take(new RegExp(`\\b(${ones})\\b`, "gi"), (m, a) => {
    if (a.toLowerCase() !== "one") word(ONES[a.toLowerCase()], m);
  });

  // Names: a capitalized word that does not open its sentence. Headings are skipped
  // (a title-case heading is a style fault, not a fact), and so are all-caps labels.
  if (!loose) {
    for (const line of t.split("\n")) {
      if (/^\s*#/.test(line)) continue;
      for (const sentence of line.split(/(?<=[.!?:;])\s+|\s+(?=["(])/)) {
        // Digits stay: "Healthcare6" is one name, and cut to "Healthcare" it matched nothing
        // in the facts on the first practice run.
        const words = sentence.split(/\s+/).map((w) => w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "").replace(/'s$/i, ""));
        let seenFirst = false;
        for (const w of words) {
          if (!w) continue;
          const first = !seenFirst;
          seenFirst = true;
          if (first || !/^[A-Z][A-Za-z0-9'&.-]*[a-z][A-Za-z0-9'&.-]*$/.test(w)) continue;
          for (const part of w.split("-")) {
            const p = part.replace(/'s$/i, "");
            if (!/^[A-Z]/.test(p) || NOT_NAMES.has(p.toLowerCase())) continue;
            put(`name:${p.toLowerCase()}`, "name", p);
          }
        }
      }
    }
  }
  return out;
}

/** Every word in a text, lowercased, for "does the request ever use this name". A
 *  web address gives its parts, so facts that only carry suipis.com still support
 *  "Suipi's". */
function wordsOf(text) {
  const set = new Set();
  for (const w of tidy(text).toLowerCase().split(/[^a-z0-9'&]+/)) {
    const p = w.replace(/^'+|'+$/g, "").replace(/'s$/, "");
    if (p) set.add(p);
  }
  return set;
}
const hasWord = (set, w) => set.has(w) || set.has(`${w}s`) || (w.endsWith("s") && set.has(w.slice(0, -1)));

/** What the request supports: its own items, the spelled-out numbers and words of the
 *  house brief and card, and the weekday of every full date it gives (facts that say
 *  2026-12-18 support "Friday"). */
function given(allowed, vocab) {
  const a = facts(allowed, { loose: true });
  const v = facts(vocab, { loose: true });
  const keys = new Set(a.keys());
  // Today's date is in every request, and that must not make today's weekday a given:
  // "tomorrow" written as "Wednesday" on a Wednesday passed clean (2026-12-16).
  const said = facts(allowed.replace(/^Today's date:.*$/gm, ""), { loose: true });
  for (const k of a.keys()) if (k.startsWith("day:") || k.startsWith("when:")) if (!said.has(k)) keys.delete(k);
  for (const k of [...a.keys(), ...v.keys()]) if (k.startsWith("word:")) keys.add(`num:${k.slice(5)}`);
  for (const k of a.keys()) {
    if (k.startsWith("num:")) keys.add(`word:${k.slice(4)}`);
    if (k.startsWith("date:")) keys.add(`month:${k.slice(5, 7)}`);
    if (k.startsWith("full:") && said.has(k)) {
      const [y, m, d] = k.slice(5).split("-").map(Number);
      keys.add(`day:${DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}`);
    }
  }
  const words = wordsOf(`${allowed}\n${vocab}`);
  return { keys, words, flatAllowed: flat(allowed), flatAll: flat(`${allowed}\n${vocab}`) };
}

function supported(item, g) {
  const { key } = item;
  if (key.startsWith("name:")) return hasWord(g.words, key.slice(5)) ? "yes" : "read";
  if (key.startsWith("word:")) return g.keys.has(key) || g.keys.has(`num:${key.slice(5)}`) ? "yes" : "read";
  if (key.startsWith("url:")) {
    const u = key.slice(4);
    if (g.flatAllowed.includes(u)) return "yes";
    // A known site with a page the request never gave: someone should look.
    return g.flatAll.includes(u.split("/")[0]) ? "read" : "hard";
  }
  if (key.startsWith("email:")) return g.flatAllowed.includes(key.slice(6)) ? "yes" : "hard";
  if (key.startsWith("full:")) return "yes"; // its day and year are checked on their own keys
  if (g.keys.has(key)) return "yes";
  if (key === "when:today") return "read";
  return item.kind === "count" ? "read" : "hard";
}

/** The made-up-facts check. Returns the draft's details the request does not give.
 *  `asked` is the request without the client file. With it, "by Friday" has to come from
 *  there: a long file has every day of the week in it, and an email to DeVine's got a
 *  deadline nobody set because its file says "Friday" (2026-12-16). */
export function checkFacts(draft, allowed, vocab = "", asked = null) {
  const g = given(allowed, vocab);
  const hard = [], read = [];
  // "Friday, December 19" when the 19th is a Saturday is wrong whoever said each half.
  const thisYear = Number((allowed.match(/^Today's date: (\d{4})/m) || [])[1]) || 0;
  for (const m of bodyOf(draft).matchAll(new RegExp(`\\b${DAY_FULL},? (?:the )?${MONTH}\\.? (\\d{1,2})(?:st|nd|rd|th)?\\b(?:,? (\\d{4}))?`, "g"))) {
    const years = m[4] ? [Number(m[4])] : thisYear ? [thisYear, thisYear + 1] : [];
    const month = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase());
    if (years.length && !years.some((y) => DAYS[new Date(Date.UTC(y, month, Number(m[3]))).getUTCDay()] === m[1].slice(0, 3).toLowerCase())) hard.push({ key: `match:${m[0]}`, kind: "day and date that do not match", shown: m[0] });
  }
  if (asked !== null) {
    const his = given(asked, "").keys;
    for (const m of bodyOf(draft).matchAll(new RegExp(`\\b(?:by|before|no later than) (?:(?:this|next|the end of) )?(${DAY_FULL}|tomorrow|tonight|(?:next|this) (?:week|month)|the end of (?:the )?(?:day|week|month))\\b`, "gi"))) {
      const day = new RegExp(`^${DAY_FULL}$`, "i").test(m[1]);
      const ok = day ? his.has(dayKey(m[1])) : flat(asked).includes(m[1].toLowerCase()) || his.has(`when:${m[1].toLowerCase()}`);
      if (!ok && !hard.some((h) => h.shown === m[0])) hard.push({ key: `by:${m[1].toLowerCase()}`, kind: "deadline", shown: m[0] });
    }
  }
  for (const item of facts(draft).values()) {
    const s = supported(item, g);
    if (s === "hard") hard.push({ key: item.key, kind: item.kind, shown: item.shown });
    else if (s === "read") read.push({ key: item.key, kind: item.kind, shown: item.shown });
  }
  return { hard, read };
}

/** The lines the rewrite pass and the report print, in the writing checker's format. */
export function factLines({ hard, read }) {
  return [
    ...hard.map((h) => `- not-in-facts (hard, a ${h.kind} that FACTS do not give): ${h.shown}`),
    ...read.map((r) => `- not-in-facts (check, a ${r.kind} that FACTS do not give, read it): ${r.shown}`),
  ];
}

/** How much of the approved piece's substance a draft carries. The targets are the
 *  facts the approved piece chose to use: every checkable item in it that the facts
 *  for the job also hold. A fact Kevin added later that the job never had is not a
 *  target, because no draft could have known it. */
export function coverage(draft, approved, factsText) {
  const g = given(factsText, "");
  const have = facts(draft);
  const haveWords = wordsOf(bodyOf(draft));
  const want = [], got = [], missed = [];
  for (const item of facts(approved).values()) {
    if (item.key.startsWith("full:") || supported(item, g) !== "yes") continue;
    want.push(item.shown);
    const k = item.key;
    const hit = have.has(k) || (k.startsWith("word:") && have.has(`num:${k.slice(5)}`)) || (k.startsWith("num:") && have.has(`word:${k.slice(4)}`)) || (k.startsWith("name:") && hasWord(haveWords, k.slice(5)));
    (hit ? got : missed).push(item.shown);
  }
  return { want, got, missed };
}

const countWords = (s) => (bodyOf(s).match(/[A-Za-z0-9$][\w'$.,%-]*/g) || []).length;

/** The practice score, 0 to 100, in four parts a person can read:
 *    facts   35  nothing made up. 12 off for each hard item, 3 for each to read.
 *    covers  30  the share of the approved piece's facts the draft also uses.
 *    clean   20  the writing checker. 7 off for each hard tell, 2 for each to read.
 *    shape   15  about as long as the approved piece (0.6 to 1.5 times), and it ends
 *                with "Missing facts" as the house brief asks.
 *  Ten off for each phrase the case says must never appear. A name or a small count
 *  the approved piece uses too costs nothing: Kevin's own piece saying "the two
 *  addresses" is the proof that "two" was a fair reading. The weights are a
 *  judgment, set 2026-12-12: a made-up fact is the costliest fault, a draft that
 *  leaves out what Kevin put in is next. What the score cannot judge is taste, so
 *  the report prints the draft beside the approved piece for a person to read. */
export function score({ draft, approved, facts: factsText, allowed = factsText, vocab = "", tells = { hard: 0, check: 0 }, never = [] }) {
  const found = checkFacts(draft, allowed, vocab);
  const theirs = facts(approved);
  const theirWords = wordsOf(bodyOf(approved));
  const inApproved = (k) => theirs.has(k) || (k.startsWith("word:") && theirs.has(`num:${k.slice(5)}`)) || (k.startsWith("num:") && theirs.has(`word:${k.slice(4)}`)) || (k.startsWith("name:") && hasWord(theirWords, k.slice(5)));
  const fc = { hard: found.hard, read: found.read.filter((r) => !inApproved(r.key)) };
  const cov = coverage(draft, approved, factsText);
  const body = flat(bodyOf(draft));
  const broke = never.filter((n) => n && body.includes(flat(n)));
  const ratio = countWords(approved) ? countWords(draft) / countWords(approved) : 1;
  const lengthOk = ratio >= 0.6 && ratio <= 1.5 ? 1 : ratio < 0.6 ? Math.max(0, (ratio - 0.25) / 0.35) : Math.max(0, 2.5 - ratio);
  const hasMissing = /\n#*\s*\**missing facts\**:?\s*\n/i.test(`\n${tidy(draft)}\n`);
  const parts = {
    facts: Math.max(0, 35 - 12 * fc.hard.length - 3 * fc.read.length),
    covers: cov.want.length ? Math.round((30 * cov.got.length) / cov.want.length) : 30,
    clean: tells.failed ? 0 : Math.max(0, 20 - 7 * tells.hard - 2 * tells.check),
    shape: Math.max(0, Math.round(15 * lengthOk) - (hasMissing ? 0 : 5)),
  };
  const total = Math.max(0, parts.facts + parts.covers + parts.clean + parts.shape - 10 * broke.length);
  return { total, parts, made: fc, cover: cov, broke, ratio: Number(ratio.toFixed(2)), hasMissing };
}

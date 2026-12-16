/**
 * The sorting the chat window does without a model: which client a message is
 * about, what is the draft and what is its list of missing facts, and how much of a
 * long conversation still fits.
 *
 * Finding the client is plain matching on purpose. A small model asked "which
 * client is this?" answers every time, and a wrong client puts one business's
 * prices in another one's email. Matching can say "two of them have a Katy", and
 * then the window asks Kevin.
 *
 * Usage: buildIndex([{slug, text}]) once, then findClients(message, index).
 * Tests: node --test glaze/scripts/lib/chat-sort.test.mjs
 */

// Words in a client's name that people also use for other things.
const COMMON = new Set(
  "the and with of at for bar club company brewing bakery ranch shop stage dance center collective party camp super copper athletic dark horse north true cream ice catering flowers botanicals containers insurance international number safaris encounter africa barber sparkles chicken homer ruin burgers beans cookin mike mikes place griffin claw ease anchor short stop".split(" "),
);
// What a business is, at the end of its name. Nobody says "Dark Horse Brewing Co.".
const TRADE = new Set("brewing co company club bakery ranch shop ice cream catering containers insurance international safaris llc inc burgers barber collective of homer bb".split(" "));
// First names and words that show up beside a capital in almost any file.
const NOT_PEOPLE = new Set("Kevin Glazed Google Square Stripe Toast Facebook Marshall Battle Main New North South East West The This That Saint Michigan Launch Build Photo Client Price Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December Apple Lake Hill Industrial Shopify Uber".split(" "));

const plain = (s) => s.toLowerCase().replace(/[\u2018\u2019']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const has = (hay, needle) => ` ${hay} `.includes(` ${needle} `);

/** What each client can be called: its title, the parts of a title that names two
 *  places, its slug, the one unusual word in it, and the people named in its file. */
export function buildIndex(files) {
  const all = files.map((f) => f.text).join("\n");
  const lower = new Set(all.match(/\b[a-z]{3,}\b/g) || []);
  const titles = new Set(files.flatMap((f) => plain((f.text.match(/^#\s+(.+)$/m) || [, ""])[1]).split(" ")));
  const index = files.map(({ slug, text }) => {
    const title = (text.match(/^#\s+(.+)$/m) || [, slug])[1].trim();
    const names = new Set([plain(slug)]);
    for (const part of [title, ...title.split(/\s+and\s+|\s+&\s+/)]) {
      const p = plain(part);
      if (p && !(COMMON.has(p) && !p.includes(" "))) names.add(p);
      const bare = p.replace(/^the /, "");
      if (bare && !COMMON.has(bare)) names.add(bare);
    }
    const short = plain(title).replace(/^the /, "").split(" ");
    while (short.length > 2 && TRADE.has(short.at(-1))) short.pop();
    names.add(short.join(" "));
    for (const w of plain(title).split(" ")) if (w.length >= 5 && !COMMON.has(w)) names.add(w);
    for (const n of [...names]) if (COMMON.has(n)) names.delete(n);
    const people = new Set();
    for (const m of text.matchAll(/\b([A-Z][a-z]{2,})(?= (?:and [A-Z][a-z]+ )?[A-Z][A-Za-z]+\b)/g)) {
      if (!NOT_PEOPLE.has(m[1]) && !titles.has(m[1].toLowerCase()) && !lower.has(m[1].toLowerCase())) people.add(m[1].toLowerCase());
    }
    return { slug, title, names: [...names], people };
  });
  // A first name in many files is a town, a product or one of us.
  const count = {};
  for (const c of index) for (const n of c.people) count[n] = (count[n] || 0) + 1;
  for (const c of index) c.people = [...c.people].filter((n) => count[n] <= 3);
  return index;
}

/** { sure: slug } when one client is named, with `who` when only a person was.
 *  { maybe: [slugs], who } when a person is in more than one file. {} for nobody. */
export function findClients(message, index) {
  const m = plain(message);
  const named = index
    .map((c) => ({ slug: c.slug, len: Math.max(0, ...c.names.filter((n) => has(m, n)).map((n) => n.length)) }))
    .filter((c) => c.len)
    .sort((a, b) => b.len - a.len);
  if (named.length === 1 || (named.length > 1 && named[0].len > named[1].len)) return { sure: named[0].slug };
  if (named.length > 1) return { maybe: named.map((c) => c.slug) };
  // A first name counts only where a person would be: "to katy", "ask jason", "katy
  // wants". On its own it is too easily a street, a flavor or a product in the file.
  const spoken = [
    ...m.matchAll(/(?<=\b(?:to|for|ask|asking|tell|telling|email|emailing|text|texting|call|calling|with|from|hi|hey|dear|remind|thank|thanking|about|give|send|write|and) )([a-z]+)\b/g),
    ...m.matchAll(/\b([a-z]+)(?:s)? (?:said|says|wants|want|asked|needs|is|has|told|texted|emailed|called|and)\b/g),
  ].map((x) => x[1]);
  for (const w of new Set(spoken)) {
    const who = index.filter((c) => c.people.includes(w));
    const Who = w.charAt(0).toUpperCase() + w.slice(1);
    if (who.length === 1) return { sure: who[0].slug, who: Who };
    if (who.length > 1) return { maybe: who.map((c) => c.slug), who: Who };
  }
  return {};
}

/** A draft in two parts: the piece itself, and what it says it was missing. */
export function splitDraft(text) {
  const at = text.search(/(?:^|\n)[#*\s]*missing facts[*:\s]*(?:\n|none\b|$)/i);
  if (at < 0) return { body: text.trim(), missing: [] };
  const rest = text.slice(at).replace(/^[#*\s]*missing facts[*:\s]*/i, "");
  const missing = rest
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-*\u2022]|\d+\.)\s*/, "").replace(/^\[PLACEHOLDER:\s*(.*)\]$/i, "$1").trim())
    .filter((l) => l && !/^none\.?$/i.test(l));
  return { body: text.slice(0, at).replace(/\s*-{3,}\s*$/, "").trim(), missing };
}

/** The newest messages that fit in `room`, and whether any were left behind. */
export function fitHistory(messages, room, tokens) {
  const kept = [];
  let used = 0;
  for (const m of [...messages].reverse()) {
    const t = tokens(m.content) + 8;
    if (used + t > room) break;
    used += t;
    kept.unshift(m);
  }
  // A conversation handed to the model starts with Kevin, not halfway through an answer.
  while (kept.length && kept[0].role !== "user") kept.shift();
  return { kept, dropped: kept.length < messages.length };
}

/** A short name for a chat, from the first thing said in it. */
export function titleFrom(text) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= 46) return t;
  return t.slice(0, 46).replace(/\s+\S*$/, "") + "...";
}

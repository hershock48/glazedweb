/**
 * A long client file, cut to the parts a job needs. DeVine's file is 16,000 tokens and
 * the better writer holds 8,000, so every DeVine piece went to the weaker model with
 * the whole file in front of it, and came back padded and invented (2026-12-16).
 *
 * What stays: the opening sections that say who they are, then the entries that share
 * the most telling words with the request, then the newest entries if there is room.
 * The entries keep the file's order, because a later one often corrects an earlier one.
 *
 *   fitClient(text, request, room, tokens) -> the shorter text
 * Tests: node --test glaze/scripts/lib/client-fit.test.mjs
 */
const ALWAYS = /^## (?:what they are|terms|permissions)/i;
const PLAIN = new Set("the a an and or of to in on at for with from by is are was were be been it its this that these those they them their he she his her we our us you your i my me as not no so if then than but can will would could should have has had do does did done about into out up down over just get got make made new one two say said tell ask write email text send note letter reply message client site website page kevin".split(" "));
const words = (s) => new Set((s.toLowerCase().match(/[a-z0-9$]{3,}/g) || []).map((w) => w.replace(/(?:ing|ies|es|ed|s)$/, "")).filter((w) => w.length > 2 && !PLAIN.has(w)));

export function fitClient(text, request, room, tokens) {
  if (tokens(text) <= room) return text;
  const parts = []; // { head, body, n }
  for (const sec of text.split(/\n(?=## )/)) {
    const [head, ...rest] = sec.split("\n");
    if (!head.startsWith("## ") || ALWAYS.test(head)) parts.push({ head: "", body: sec.trim(), keep: true });
    else for (const body of rest.join("\n").split(/\n(?=- |\n(?!  ))/)) if (body.trim()) parts.push({ head, body: body.trim() });
  }
  const all = parts.map((p) => words(p.body));
  const want = words(request);
  // A word in every entry tells nothing. A word in two of them is why one was asked for.
  const weight = (w) => Math.log((parts.length + 1) / (1 + all.filter((s) => s.has(w)).length));
  parts.forEach((p, i) => {
    p.n = i;
    // A long entry holds more words by chance, so length counts against it.
    p.score = [...want].reduce((n, w) => n + (all[i].has(w) ? weight(w) : 0), 0) / Math.sqrt(1 + tokens(p.body) / 100);
  });
  const NOTE = "(This is the part of a long file that matches the job. Something it does not say is a blank, not a guess.)";
  let left = room - tokens(NOTE) - 60; // the section names take a little
  const take = (p) => {
    const t = tokens(p.body) + 2;
    if (p.in || t > left) return;
    p.in = true;
    left -= t;
  };
  parts.filter((p) => p.keep).forEach(take);
  parts.filter((p) => p.score > 0).sort((a, b) => b.score - a.score || b.n - a.n).forEach(take);
  for (const p of [...parts].reverse()) if (left > room * 0.6) take(p);
  let head = "";
  const out = [NOTE];
  for (const p of parts) {
    if (!p.in) continue;
    if (p.head && p.head !== head) out.push((head = p.head));
    out.push(p.body);
  }
  return out.join("\n");
}

/**
 * The second facts check: statements made of plain words. lib/local-checks.mjs
 * catches a figure, date or link nobody gave, and cannot see "the menu page is up and
 * ordering is connected to your register", which a local model added to "tell Sam the
 * site is live" on 2026-12-16. Only a reader can judge that, so the model reads its own
 * draft back against what it was given, one numbered sentence at a time, and names the
 * ones nothing supports. Reading is an easier job than writing, and it is a fresh
 * conversation, so it is not defending what it wrote.
 *
 * It is a reader, not proof. Measured 2026-12-16 on Qwen3.8 over 42 short drafts with
 * known answers, 25 of them used to tune the prompt: 22 of 22 invented
 * statements caught, 5 false alarms in 61 sound sentences, about a second a draft.
 * On longer pieces and stranger inventions, expect less. claims.test.mjs covers the
 * parts that do not need a model.
 */

/** The draft as sentences worth judging. Questions, greetings, signatures and blanks
 *  state nothing about the client, so they are never put up for judging. */
export function sentencesOf(text) {
  return text
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-*#>•]+|\d+\.|[A-Z][A-Z ]{2,}:)\s*/, "").replace(/\*\*/g, "").trim())
    .flatMap((l) => l.split(/(?<=[.!?])\s+(?=["'A-Z[])/))
    .map((s) => s.trim())
    // "Ordering is live." is three words and a claim. "Thanks again, Derek." is not.
    .filter((s) => (s.split(/\s+/).length > 3 || /\b(?:is|are|was|were|has|have|had|works?|went|goes|opens?|closes?|starts?|ends?)\b/i.test(s)) && !s.endsWith("?") && !/^kevin hershock/i.test(s) && !/^\[[^\]]*\]\.?$/.test(s));
}

/** Is a sentence one of ours, word for word? Whole sentences only: matched anywhere in
 *  the text, the tail of some rule could wave a made-up line through (review, PR #60). */
export function oursIn(text) {
  const flat = (s) =>
    ` | ${s
      .toLowerCase()
      .replace(/\n\s*\n|\n(?=\s*(?:[-*#>]|\d+\.)\s)/g, " | ")
      .replace(/[.!?:"\u201c\u201d]+/g, " | ")
      .replace(/[^a-z0-9|]+/g, " ")} | `.replace(/(?:\s*\|\s*)+/g, " | ");
  const all = flat(text);
  return (s) => flat(s).length > 3 && all.includes(flat(s));
}

export const CLAIMS_SYSTEM = `You check a draft before it is sent. You get GIVEN, which is everything the writer was told, and the DRAFT as numbered sentences.

List the number of every sentence that tells the reader something as a fact that GIVEN does not say: what was built, what is started, drafted, ready or finished, what the client did, sent, has or wants, what is wrong with their business, when something happens, why something is needed.

Do not list a sentence that only:
- says what GIVEN says in other words, or follows directly from it
- asks for something, says how to send it ("a phone picture is fine"), makes an offer, or says a general thank you (a thank you for something GIVEN never says they did is listed)
- says what we will do next with something they sent, or that we need it for their site
- gives a date that GIVEN gives in another form
- says we looked them up or built a demo, when GIVEN has a finding or a demo
- says how Glazed Web works in general: its prices, who owns the site, that we fix problems
- is a blank in [brackets] waiting to be filled in

For each one, "added" is the part GIVEN does not say, in a few words copied from the sentence. If every sentence is fine, give an empty list.`;

export const CLAIMS_SCHEMA = {
  type: "object",
  properties: {
    list: {
      type: "array",
      items: { type: "object", properties: { n: { type: "integer" }, added: { type: "string" } }, required: ["n", "added"], additionalProperties: false },
    },
  },
  required: ["list"],
  additionalProperties: false,
};

/** What Kevin asked for is named as given, in so many words. Labelled only "TASK", the
 *  reader flagged "the order button is fixed" in an email asked for with "tell Derek
 *  the order button is fixed", and the rewrite then took the news out. */
export const claimsUser = (facts, asked, sentences) =>
  `GIVEN, PART 1, what is on file:\n${facts}\n\nGIVEN, PART 2, what Kevin asked for. Everything he says here is true, and a sentence that passes it on is fine:\n${asked}\n\nDRAFT:\n${sentences.map((s, i) => `${i + 1}. ${s}`).join("\n")}`;

/** The model's answer as findings. Null when it could not be read: not checked is
 *  never reported as nothing found. */
export function readClaims(text, sentences) {
  try {
    const out = [];
    for (const { n, added } of JSON.parse(text).list) {
      const sentence = sentences[n - 1];
      if (sentence && !out.some((o) => o.sentence === sentence)) out.push({ sentence, added: String(added).trim() });
    }
    return out;
  } catch {
    return null;
  }
}

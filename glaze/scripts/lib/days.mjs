/**
 * The calendar, worked out by code. Small models are poor at dates: asked on a
 * Wednesday to name the day for "tomorrow", Qwen3.8 wrote "Wednesday" in a text to a
 * client, and said "Today is Tuesday" (2026-12-16). So nothing here asks a model.
 * Each day word Kevin types is turned into the date it means, counted from the day he
 * typed it, and the model is handed the answer.
 *
 *   longDay(date)                  "Wednesday, December 16, 2026"
 *   dayNotes(text, when, now)      the day words in a message, as lines of plain fact
 *   calendar(date, n)              the next n days, for a question about dates
 * Tests: node --test glaze/scripts/lib/days.test.mjs
 */
const NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// As he types them. "sat" and "sun" alone are ordinary words, so they are left out.
const SPELLED = [/\bsundays?\b/i, /\bmon(?:days?)?\b/i, /\btue(?:s|sdays?)?\b/i, /\b(?:wed|weds|wednesdays?|wensdays?|wendsdays?|wedensdays?)\b/i, /\bthu(?:r|rs|rsdays?|rdays?)?\b/i, /\bfri(?:days?)?\b/i, /\bsat(?:urdays?|erdays?)\b/i];
const TOMORROW = /\b(?:tom+or+ow|tmrw|tmr|tmw)\b/i;

// Noon, so a clock change never moves a date.
const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const same = (a, b) => plus(a, 0).getTime() === plus(b, 0).getTime();
export const longDay = (d) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

export function dayNotes(text, when = new Date(), now = new Date()) {
  const out = [];
  if (/\b(?:today|tonight|this (?:morning|afternoon|evening))\b/i.test(text)) out.push(`today is ${longDay(when)}`);
  if (TOMORROW.test(text)) out.push(`tomorrow is ${longDay(plus(when, 1))}`);
  if (/\byesterday\b/i.test(text)) out.push(`yesterday was ${longDay(plus(when, -1))}`);
  if (/\bthis weekend\b/i.test(text)) {
    const sat = plus(when, (6 - when.getDay() + 7) % 7);
    out.push(`this weekend is ${longDay(when.getDay() === 0 ? plus(when, -1) : sat)} and the day after`);
  }
  // "Thanks for lunch Tuesday" and "see you Tuesday" are different Tuesdays, and the
  // word does not say which. Both are given, and his sentence settles it.
  SPELLED.forEach((re, i) => {
    if (!re.test(text)) return;
    const ahead = (i - when.getDay() + 7) % 7;
    out.push(`the ${NAMES[i]} before ${ahead ? "" : "this one "}was ${longDay(plus(when, ahead - 7))}, ${ahead ? "" : `${NAMES[i]} is also the day he wrote this, `}the coming ${NAMES[i]} is ${longDay(plus(when, ahead || 7))}, and the one after that is ${longDay(plus(when, (ahead || 7) + 7))}`);
  });
  if (!out.length) return "";
  return `${same(when, now) ? "" : `When he wrote "${text.replace(/\s+/g, " ").slice(0, 80)}" on ${longDay(when)}: `}${out.join("; ")}.`;
}

export const calendar = (d, n = 15) => Array.from({ length: n }, (_, i) => `${i === 0 ? "today, " : i === 1 ? "tomorrow, " : ""}${longDay(plus(d, i))}`).join("\n");

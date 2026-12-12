/**
 * Motion, checked for the two things that actually break.
 *
 * 1. DOES ANY ANIMATION PUSH THE DOCUMENT SIDEWAYS WHILE IT RUNS? The Pastrami
 *    Joe's hero photograph scaled to 1.055 on load. The audit's overflow check
 *    measures a settled page and would never see a scrollbar that exists for
 *    1.6 seconds. This samples scrollWidth every 100ms through the entrance.
 *
 * 2. DOES prefers-reduced-motion ACTUALLY STOP IT? A reduced-motion block that
 *    is overridden by a later rule is worse than none, because it looks
 *    handled. (The louies hat froze mid-fall at translateY(-55px) exactly this
 *    way.) This loads the page at 1440 and 390 with the media feature forced,
 *    records every animation and transition the page starts, and scrolls it
 *    top to bottom so reveals and anything waiting to be seen start too. An
 *    animation fails if it moves for longer than 1ms or moves with the scroll.
 *    A paused one fails if the frame it holds differs from where its element
 *    rests. A fade of opacity or color that ends is allowed and printed as a
 *    note, because nothing changes position. An element that is not rendered,
 *    such as a phone-only button at 1440 or a closed menu, starts nothing, so
 *    its computed style is read for what it will run once shown. Screenshots
 *    of the first screen over 2s catch motion that no animation reports, such
 *    as a requestAnimationFrame loop or a video. A screen that changes once,
 *    or ticks like a clock, is printed as a note.
 *
 *    It used to assert animation-name: none on every element. A computed name
 *    only shows that an animation is declared. MI Gas's reduced-motion block
 *    keeps the names and cuts every animation to 0.001ms and one iteration, so
 *    nothing moves, and the old check failed 12 sun nodes and 9 diagram nodes
 *    whose pixels did not change at all (2026-11-28). On test pages it also
 *    passed a script-driven loop and a 0.7s load transition, which both move.
 *    The first rewrite looked only at the first screen at 1440, so it passed a
 *    phone-only pulse, a closed menu's slide, a float that starts when seen
 *    and a skipped section's spin, all of which the name check had failed.
 *    Neither version saw glazedweb's own .reveal cards rise 26px under reduced
 *    motion as they scrolled in.
 *
 *   node glaze/scripts/motion-check.mjs --base http://127.0.0.1:4490 --routes /
 *
 * Generalised from pjs/tools/motion-check.mjs: routes come from --routes, and
 * the styled-page wait no longer keys on one site's background hex. It waits
 * for any non-transparent background on html or body, because sampling an
 * unstyled document reports its raw content width at every viewport and fails
 * all three widths identically, which is how the original check first "failed".
 */
import { loadChromium, launchOpts, arg } from "./lib/browser.mjs";

const chromium = await loadChromium();
const BASE = arg("base", "http://127.0.0.1:4490");
const ROUTES = arg("routes", "/").split(",").map((r) => r.trim()).filter(Boolean);
const browser = await chromium.launch(launchOpts());
let bad = 0;

// Reduced motion may keep a change of opacity or color, because it moves
// nothing on screen. WCAG's definition of motion leaves those out, and
// glaze.md asks reduced motion to degrade to something. Keyframe names are
// camelCase.
const STILL = "^(opacity|visibility|color|fill|stroke|(fill|stroke|stop|flood)Opacity|[a-zA-Z]*Color)$";

// Runs in the page, last, because it cancels the paused animations it
// inspects. Goes through everything the page started, and what an element
// that is not rendered would start once shown, and returns what moves and
// what only fades, each with what it animates and why.
function listMotion({ jump, still }) {
  const m = window.__motionCheck;
  // Missing if the recorder never ran in this document. The screenshots
  // still cover the page.
  if (!m) return { moving: [], fading: [] };
  m.stop();
  m.look();
  const fade = new RegExp(still);
  const nameOf = (el, pseudo) => {
    // className is an object on SVG elements, which printed as "line.[object".
    const cls = el.getAttribute("class")?.trim().split(/\s+/)[0];
    return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ""}${pseudo ?? ""}`;
  };
  const label = (a) => {
    const el = a.effect.target;
    return `${el ? nameOf(el, a.effect.pseudoElement) : "no element"} -> ${a.animationName || (a.transitionProperty ? "transition" : "script animation")}`;
  };
  const skip = ["offset", "computedOffset", "easing", "composite"];
  const props = (a) => [...new Set(a.effect.getKeyframes().flatMap((k) => Object.keys(k)))].filter((k) => !skip.includes(k));
  const read = (a, name) => {
    const cs = getComputedStyle(a.effect.target, a.effect.pseudoElement);
    return name.startsWith("--") ? cs.getPropertyValue(name) : cs[name];
  };
  // Transforms compare as matrices: a marquee paused on translateX(0) reads
  // matrix(1, 0, 0, 1, 0, 0), and the same element at rest reads none.
  const same = (name, x, y) => {
    if (["transform", "translate", "rotate", "scale"].includes(name)) {
      try {
        const matrix = (v) =>
          v === "none" ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(name === "transform" ? v : `${name}(${v.trim().split(/\s+/).join(", ")})`);
        const p = matrix(x).toFloat64Array();
        const q = matrix(y).toFloat64Array();
        return p.every((v, i) => Math.abs(v - q[i]) < 1e-3);
      } catch {}
    }
    return x === y;
  };
  const runs = (ms) => (ms === Infinity ? "runs for ever" : ms >= 1000 ? `runs ${+(ms / 1000).toFixed(1)}s` : `runs ${Math.round(ms)}ms`);
  // Shorthands expand into longhands (one glow keyframe listed sixteen), so
  // the properties that move things go first and the rest are counted.
  const moves = (n) => /^(transform|translate|rotate|scale|offset)/.test(n);
  const shown = (names) => {
    const sorted = [...names].sort((x, y) => moves(y) - moves(x));
    return sorted.length > 3 ? [...sorted.slice(0, 2), `${sorted[2]} and ${sorted.length - 3} more`] : sorted;
  };
  // Why an animation counts, or null when it only jumps. A fade that ends is
  // allowed. One that repeats for ever is no resting state, so it fails.
  const judge = (names, total, each, scroll) => {
    const fades = names.length > 0 && names.every((n) => fade.test(n));
    if (scroll) return { why: fades ? "fades with the scroll" : "moves with the scroll", fades };
    if (!(total > jump)) return null;
    // devine's reset cuts each cycle to 0.001ms and leaves the count
    // infinite. Chromium's clock happens to hide that, and at 0.01ms a cycle
    // (mikesplace) the element visibly flickers.
    if (total === Infinity && each <= jump) {
      return { why: `repeats every ${+each.toPrecision(2)}ms for ever, add animation-iteration-count: 1`, fades: false };
    }
    return { why: runs(total), fades: fades && total !== Infinity };
  };
  const found = [];
  for (const a of m.seen) {
    if (!a.effect) continue;
    // One that was seen running still moved, even if it was then removed
    // (a toast taken down) or paused part way.
    const ran = m.ran.has(a);
    if (a.playState === "idle" && !ran) continue;
    const names = props(a);
    if (!names.length) continue;
    const el = a.effect.target;
    let verdict = null;
    if (!ran && (a.playState === "paused" || a.playbackRate === 0)) {
      // Paused is still, but it holds whatever frame it stopped on. Compare
      // that frame with the element's own style once the animation is gone.
      if (!el) continue;
      const held = names.map((n) => read(a, n));
      a.cancel();
      if (names.some((n, i) => !same(n, held[i], read(a, n)))) verdict = { why: "paused away from where it rests", fades: false };
    } else if (a.timeline && !(a.timeline instanceof DocumentTimeline)) {
      verdict = judge(names, 0, 0, true);
    } else if (a.timeline) {
      const t = a.effect.getComputedTiming();
      verdict = judge(names, t.activeDuration, t.duration, false);
    }
    if (verdict) found.push({ el, text: `${label(a)} (${[...shown(names), verdict.why].join(", ")})`, fades: verdict.fades });
  }

  // An element that is not rendered (display: none, a closed menu or details,
  // a section content-visibility skips) has started none of its animations,
  // so the loop above cannot see what it will run once shown. Its computed
  // style still names them, which is what the old check read.
  const keyframes = new Map();
  let unread = false;
  const rules = (sheet) => {
    try {
      return [...sheet.cssRules];
    } catch {
      // A cross-origin stylesheet, whose keyframes cannot be read.
      unread = true;
      return [];
    }
  };
  const walk = (list) => {
    for (const r of list) {
      if (r instanceof CSSKeyframesRule) {
        const set = keyframes.get(r.name) ?? new Set();
        for (const k of r.cssRules) {
          for (const p of k.style) if (!p.startsWith("animation")) set.add(p.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase()));
        }
        keyframes.set(r.name, set);
      } else if (r.styleSheet) walk(rules(r.styleSheet));
      else if (r.cssRules) walk(r.cssRules);
    }
  };
  for (const sheet of [...document.styleSheets, ...(document.adoptedStyleSheets ?? [])]) walk(rules(sheet));
  const started = new Map();
  for (const a of m.seen) {
    const el = a.effect?.target;
    if (el && a.animationName) started.set(el, [...(started.get(el) ?? []), `${a.effect.pseudoElement ?? ""} ${a.animationName}`]);
  }
  const toMs = (v) => (v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000) || 0;
  for (const el of document.querySelectorAll("*")) {
    const rendered = el.checkVisibility?.({ contentVisibilityAuto: true }) ?? el.getClientRects().length > 0;
    for (const pseudo of [null, "::before", "::after"]) {
      const cs = getComputedStyle(el, pseudo);
      if (cs.animationName === "none") continue;
      // A ::before or ::after with no content is never drawn.
      if (pseudo && (cs.content === "none" || cs.content === "normal")) continue;
      // Whatever is drawn has started its animations, and they were judged above.
      if (rendered && cs.display !== "none") continue;
      const [names, durations, iterations, states, timelines] = [
        "animationName",
        "animationDuration",
        "animationIterationCount",
        "animationPlayState",
        "animationTimeline",
      ].map((prop) => (cs[prop] || "").split(",").map((s) => s.trim()));
      names.forEach((n, i) => {
        const at = (values) => values[i % values.length];
        if (n === "none" || started.get(el)?.includes(`${pseudo ?? ""} ${n}`)) return;
        // With no @keyframes by that name, nothing would run.
        if (!keyframes.has(n) && !unread) return;
        // A paused one waits for something to start it, and one with no
        // timeline never runs.
        if (at(states) === "paused" || at(timelines) === "none") return;
        const animated = [...(keyframes.get(n) ?? [])];
        const each = toMs(at(durations));
        const count = at(iterations);
        const total = count === "infinite" ? (each > 0 ? Infinity : 0) : each * parseFloat(count);
        const verdict = judge(animated, total, each, (at(timelines) || "auto") !== "auto");
        if (verdict) found.push({ el, text: `${nameOf(el, pseudo)} -> ${n} (${[...shown(animated), verdict.why, "once shown"].join(", ")})`, fades: verdict.fades });
      });
    }
  }

  // An element that fails needs no note about its fade as well.
  const moved = new Set(found.filter((f) => !f.fades).map((f) => f.el));
  const tally = (list) => {
    const counts = new Map();
    for (const f of list) counts.set(f.text, (counts.get(f.text) ?? 0) + 1);
    return [...counts].map(([f, n]) => (n > 1 ? `${f} x${n}` : f));
  };
  return { moving: tally(found.filter((f) => !f.fades)), fading: tally(found.filter((f) => f.fades && !moved.has(f.el))) };
}

// How much of the screen differs between two screenshots, and where. Decoded
// in a blank page, because the page under test may refuse data: and blob:
// images in its content security policy.
async function pixelChange(context, a, b) {
  if (a.equals(b)) return null;
  const blank = await context.newPage();
  try {
    return await blank.evaluate(
      async ([a64, b64]) => {
        const pixels = async (s) => {
          const bytes = Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
          const bmp = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
          const ctx = new OffscreenCanvas(bmp.width, bmp.height).getContext("2d");
          ctx.drawImage(bmp, 0, 0);
          return ctx.getImageData(0, 0, bmp.width, bmp.height);
        };
        const [x, y] = await Promise.all([pixels(a64), pixels(b64)]);
        let n = 0;
        let [left, top, right, bottom] = [x.width, x.height, -1, -1];
        for (let i = 0; i < x.data.length; i += 4) {
          if (x.data[i] === y.data[i] && x.data[i + 1] === y.data[i + 1] && x.data[i + 2] === y.data[i + 2] && x.data[i + 3] === y.data[i + 3]) continue;
          n += 1;
          const px = (i / 4) % x.width;
          const py = Math.floor(i / 4 / x.width);
          [left, right, top, bottom] = [Math.min(left, px), Math.max(right, px), Math.min(top, py), Math.max(bottom, py)];
        }
        if (n === 0) return null;
        return { share: n / (x.width * x.height), x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
      },
      [a.toString("base64"), b.toString("base64")]
    );
  } finally {
    await blank.close();
  }
}

// ---- 1. transient horizontal overflow, sampled through the entrance
for (const route of ROUTES) {
  for (const width of [1440, 390, 320]) {
    const c = await browser.newContext({ viewport: { width, height: 900 } });
    const p = await c.newPage();
    await p.goto(BASE + route, { waitUntil: "commit" });
    await p
      .waitForFunction(
        () => {
          const clear = "rgba(0, 0, 0, 0)";
          return (
            getComputedStyle(document.body).backgroundColor !== clear ||
            getComputedStyle(document.documentElement).backgroundColor !== clear
          );
        },
        null,
        { timeout: 5000 }
      )
      .catch(() => console.log(`  note  ${route} never painted a background; sampling anyway`));
    let worst = 0;
    for (let i = 0; i < 26; i += 1) {
      const w = await p.evaluate(() => document.documentElement.scrollWidth).catch(() => 0);
      if (w > worst) worst = w;
      await p.waitForTimeout(100);
    }
    const over = worst - width;
    const ok = over <= 1;
    if (!ok) bad += 1;
    console.log(
      `  ${ok ? "ok  " : "FAIL"}  ${route.padEnd(16)} ${String(width).padStart(4)}px  widest document during the entrance ${worst}px (${over > 0 ? "+" : ""}${over})`
    );
    await c.close();
  }
}

// ---- 2. reduced motion really is no motion
//
// A reduced-motion block that keeps an animation and shortens it (MI Gas sets
// 0.001ms, the common reset 0.01ms) leaves it changing once, in one frame.
// That is a jump, and it passes. Anything that runs longer than this moves.
const JUMP_MS = 1;
for (const route of ROUTES) {
  // It runs at 390 as well as 1440, because a phone-only element is only
  // drawn on a phone.
  for (const width of [1440, 390]) {
    const c = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    // An animation that ends without a fill drops out of getAnimations(), so a
    // look after load misses an entrance that ran and finished. This keeps
    // everything the page starts, from its first frame, and which ones ran.
    await c.addInitScript(() => {
      const m = { seen: new Set(), ran: new Set(), busy: -1 };
      m.look = () => {
        for (const a of document.getAnimations()) {
          m.seen.add(a);
          if (a.playState !== "running" || a.playbackRate === 0) continue;
          m.ran.add(a);
          // Keeps when an animation on the clock was last mid-run, because a
          // screen that changes while one runs is left to the rules above.
          const t = a.effect?.getComputedTiming();
          if (a.timeline instanceof DocumentTimeline && t?.localTime != null && t.localTime >= t.delay && t.localTime < t.delay + t.activeDuration) {
            m.busy = performance.now();
          }
        }
      };
      const timer = setInterval(m.look, 50);
      m.stop = () => clearInterval(timer);
      window.__motionCheck = m;
    });
    const p = await c.newPage();
    await p.goto(BASE + route, { waitUntil: "networkidle" });
    await p.waitForTimeout(1000);
    // Let a shortened animation still waiting out its delay make its one
    // jump, and let a fade finish, so the screenshots below compare a page at
    // rest. MI Gas's third feed drop waits 2.9s and then changes in 0.001ms.
    await p.evaluate(
      async ({ jump, still, limit }) => {
        const fade = new RegExp(still);
        const skip = ["offset", "computedOffset", "easing", "composite"];
        const settles = (a) => {
          const t = a.effect.getComputedTiming();
          if (t.activeDuration <= jump) return true;
          const names = a.effect.getKeyframes().flatMap((k) => Object.keys(k)).filter((k) => !skip.includes(k));
          return t.activeDuration !== Infinity && names.length > 0 && names.every((n) => fade.test(n));
        };
        const waiting = document
          .getAnimations()
          .filter((a) => a.playState === "running" && a.playbackRate !== 0 && a.timeline instanceof DocumentTimeline && a.effect && settles(a));
        await Promise.race([Promise.all(waiting.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, limit))]);
      },
      { jump: JUMP_MS, still: STILL, limit: 10_000 }
    );
    // Screenshots come about every 100ms for 2s. Motion changes the screen in
    // every gap, so three changed gaps in a row fail. A clock or a notice that
    // appears once changes it in one gap at a time, and gets a note.
    const from = await p.evaluate(() => performance.now());
    const shots = [await p.screenshot()];
    const t0 = Date.now();
    while (Date.now() - t0 < 2000) {
      await p.waitForTimeout(100);
      shots.push(await p.screenshot());
    }
    const secs = ((Date.now() - t0) / 1000).toFixed(1);
    const busy = await p.evaluate((t) => (window.__motionCheck?.busy ?? -1) >= t, from);
    const changes = shots.slice(1).map((s, i) => !s.equals(shots[i]));
    let run = 0;
    let longest = 0;
    for (const ch of changes) {
      run = ch ? run + 1 : 0;
      longest = Math.max(longest, run);
    }
    let changed = null;
    if (changes.includes(true)) {
      // The first and last shots show the whole area that changed, unless it
      // changed back. Then the first pair that differs shows where.
      const k = changes.indexOf(true);
      changed = (await pixelChange(c, shots[0], shots[shots.length - 1])) ?? (await pixelChange(c, shots[k], shots[k + 1]));
    }
    if (changed) {
      changed.around = await p.evaluate(({ x, y, width: w, height: h }) => {
        const el = document.elementFromPoint(x + w / 2, y + h / 2);
        const cls = el?.getAttribute("class")?.trim().split(/\s+/)[0];
        return el ? `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ""}` : "";
      }, changed);
    }
    const keepsChanging = Boolean(changed) && longest >= 3 && !busy;
    // Reveals, and anything paused until it is seen, start only when scrolled
    // to, so scroll top to bottom with the recorder running. Each step is
    // instant, because a smooth-scroll rule would turn it into an animation.
    await p.evaluate(async () => {
      const pause = (ms) => new Promise((r) => setTimeout(r, ms));
      const step = Math.max(200, Math.floor(innerHeight * 0.8));
      // It stops after 40 steps, so an endless feed cannot keep it scrolling.
      for (let n = 0; n < 40; n += 1) {
        const y = window.scrollY;
        window.scrollTo({ top: y + step, behavior: "instant" });
        await pause(150);
        if (window.scrollY <= y) break;
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      await pause(500);
    });
    const { moving, fading } = await p.evaluate(listMotion, { jump: JUMP_MS, still: STILL });
    const where = `${route.padEnd(16)} ${String(width).padStart(4)}px`;
    const ok = moving.length === 0 && !keepsChanging;
    if (!ok) bad += 1;
    if (ok) console.log(`  ok    ${where}  reduced motion: nothing moves`);
    if (moving.length) console.log(`  FAIL  ${where}  reduced motion: ${moving.join(", ")}`);
    if (changed) {
      const share = changed.share < 0.0001 ? "under 0.01%" : `${(changed.share * 100).toFixed(2)}%`;
      const box = `${share} of it, a ${changed.width}x${changed.height} box at ${changed.x},${changed.y}${changed.around ? `, around ${changed.around}` : ""}`;
      const times = changes.filter(Boolean).length;
      if (keepsChanging) console.log(`  FAIL  ${where}  reduced motion: the first screen keeps changing with no animation running (${box})`);
      else if (busy) console.log(`  note  ${where}  the first screen changed while an animation ran (${box})`);
      else console.log(`  note  ${where}  the first screen changed ${times === 1 ? "once" : `${times} times`} in ${secs}s, never long enough to be motion (${box})`);
    }
    if (fading.length) console.log(`  note  ${where}  reduced motion still fades these, which is allowed: ${fading.join(", ")}`);
    await c.close();
  }
}

await browser.close();
console.log(bad === 0 ? "\nmotion is contained and reduced motion is honoured" : `\n${bad} motion problem(s).`);
process.exit(bad === 0 ? 0 : 1);
